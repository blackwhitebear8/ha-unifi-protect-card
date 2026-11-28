import type {
  BrowseItem,
  CameraConfigEntry,
  CameraOptions,
  EventKind,
  HassEntityRegistryDisplayEntry,
  HomeAssistant,
  ProtectCamera,
  ProtectEvent,
  SensorRef,
} from './types';
import {
  DayKey,
  addDays,
  dayEnd,
  dayKeyOf,
  dayKeyStr,
  dayStart,
  isoZ,
  zonedParts,
  zonedToUtc,
} from './time';

const SOURCE = 'media-source://unifiprotect';
const DAY = 86_400_000;

export const CAMERA_COLORS = [
  '#4f8ff7',
  '#f5a623',
  '#43b581',
  '#b06ee8',
  '#f45b69',
  '#13c2c2',
  '#e07b39',
  '#7a8cff',
];

const KIND_PRIORITY: EventKind[] = [
  'ring',
  'person',
  'vehicle',
  'plate',
  'animal',
  'package',
  'face',
  'audio',
  'motion',
];

const SMART_MAP: Record<string, EventKind> = {
  person: 'person',
  vehicle: 'vehicle',
  animal: 'animal',
  package: 'package',
  face: 'face',
  'license plate': 'plate',
};

export class ProtectError extends Error {}

interface ProtectCamRef {
  nvrId: string;
  camId: string;
  name: string;
  entityId?: string;
}

function identOf(contentId: string): string {
  return contentId.startsWith(SOURCE) ? contentId.slice(SOURCE.length).replace(/^\//, '') : contentId;
}

function norm(s: string | null | undefined): string {
  return (s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Title format produced by HA (homeassistant/components/unifiprotect/media_source.py):
 *   "{%x} {%X} {duration} {Ring Event|Motion Event|Object Detection - X|Audio Detection - X}"
 * %x/%X depend on the server locale, so we only rely on the time-of-day, the
 * duration and the trailing event text. The calendar date comes from the day we
 * requested (and the event id, which is a Mongo ObjectId with a timestamp).
 */
const TITLE_RE =
  /(\d{1,2})[:.](\d{2})[:.](\d{2})(?:\s*([AaPp])\.?\s?[Mm]\.?)?\s+((?:\d+[hms]\s*)+)\s*(Ring Event|Motion Event|Object Detection|Audio Detection)(?:\s*-\s*(.*))?\s*$/;

export function parseDuration(s: string): number {
  let ms = 0;
  for (const m of s.matchAll(/(\d+)([hms])/g)) {
    const n = parseInt(m[1], 10);
    ms += m[2] === 'h' ? n * 3_600_000 : m[2] === 'm' ? n * 60_000 : n * 1000;
  }
  return ms;
}

function objectIdTime(id: string): number | undefined {
  if (!/^[0-9a-f]{24}$/i.test(id)) return undefined;
  const t = parseInt(id.slice(0, 8), 16) * 1000;
  // sanity: between 2015 and tomorrow
  if (t < 1_420_000_000_000 || t > Date.now() + DAY) return undefined;
  return t;
}

export function classify(eventText: string, detail: string): { kinds: EventKind[]; primary: EventKind } {
  const kinds = new Set<EventKind>();
  if (eventText === 'Ring Event') kinds.add('ring');
  else if (eventText === 'Motion Event') kinds.add('motion');
  else if (eventText === 'Audio Detection') kinds.add('audio');
  else if (eventText === 'Object Detection') {
    for (const raw of detail.split(',')) {
      const part = raw.trim();
      if (!part) continue;
      const k = SMART_MAP[part.toLowerCase()];
      if (k) kinds.add(k);
      else {
        // Vehicles are rendered as "{Color} {Type}" optionally with ": {plate}"
        kinds.add('vehicle');
        if (part.includes(':')) kinds.add('plate');
      }
    }
    if (!kinds.size) kinds.add('motion');
  }
  if (!kinds.size) kinds.add('motion');
  const list = KIND_PRIORITY.filter((k) => kinds.has(k));
  return { kinds: list, primary: list[0] };
}

export function parseEventItem(
  item: BrowseItem,
  camera: string,
  day: DayKey,
  tz: string,
  now = Date.now(),
): ProtectEvent | undefined {
  const ident = identOf(item.media_content_id);
  const parts = ident.split(':');
  if (parts.length !== 3 || parts[1] !== 'event') return undefined;
  const [nvrId, , id] = parts;

  const m = TITLE_RE.exec(item.title ?? '');
  const oid = objectIdTime(id);
  let start: number;
  let duration = 0;
  let eventText = 'Motion Event';
  let detail = '';

  if (m) {
    let h = parseInt(m[1], 10);
    const mi = parseInt(m[2], 10);
    const s = parseInt(m[3], 10);
    const ampm = m[4]?.toLowerCase();
    if (ampm === 'p' && h < 12) h += 12;
    if (ampm === 'a' && h === 12) h = 0;
    duration = parseDuration(m[5]);
    eventText = m[6];
    detail = (m[7] ?? '').trim();

    let base: DayKey = day;
    if (oid !== undefined) base = dayKeyOf(oid, tz);
    start = zonedToUtc(base.y, base.m, base.d, h, mi, s, tz);
    const ref = oid ?? dayStart(day, tz) + DAY / 2;
    // pick the calendar day that lands closest to the reference instant
    const candidates = [start - DAY, start, start + DAY];
    if (oid !== undefined) {
      start = candidates.reduce((a, b) => (Math.abs(b - ref) < Math.abs(a - ref) ? b : a));
    } else {
      // no reliable reference: keep inside the requested day and not in the future
      const dEnd = dayEnd(day, tz);
      if (start >= dEnd) start -= DAY;
      if (start > now + 60_000) start -= DAY;
    }
  } else if (oid !== undefined) {
    start = oid;
  } else {
    return undefined;
  }

  const { kinds, primary } = classify(eventText, detail);
  return {
    id,
    nvrId,
    camera,
    start,
    end: start + Math.max(duration, 1000),
    kinds,
    primary,
    detail,
    thumb: item.thumbnail,
  };
}

// ---- detection sensors ------------------------------------------------------

const AUDIO_KEYS = new Set([
  'smoke_alarm_detected',
  'co_alarm_detected',
  'siren_detected',
  'baby_cry_detected',
  'speaking_detected',
  'barking_detected',
  'car_alarm_detected',
  'car_horn_detected',
  'glass_break_detected',
]);

export function classifySensor(
  entry: HassEntityRegistryDisplayEntry,
  hass: HomeAssistant,
): SensorRef | undefined {
  const id = entry.entity_id;
  const tk = entry.translation_key ?? '';
  if (id.startsWith('binary_sensor.')) {
    const suffix = (re: RegExp) => re.test(id);
    if (tk === 'person_detected' || suffix(/_person_detected$/)) return { entity: id, kind: 'person', type: 'binary' };
    if (tk === 'vehicle_detected' || suffix(/_vehicle_detected$/)) return { entity: id, kind: 'vehicle', type: 'binary' };
    if (tk === 'animal_detected' || suffix(/_animal_detected$/)) return { entity: id, kind: 'animal', type: 'binary' };
    if (tk === 'package_detected' || suffix(/_package_detected$/)) return { entity: id, kind: 'package', type: 'binary' };
    if (AUDIO_KEYS.has(tk)) return { entity: id, kind: 'audio', type: 'binary' };
    const dc = hass.states[id]?.attributes.device_class;
    if (!tk && (dc === 'motion' || suffix(/_motion$/))) return { entity: id, kind: 'motion', type: 'binary' };
    return undefined;
  }
  if (id.startsWith('event.')) {
    if (tk === 'doorbell' || /_doorbell$/.test(id)) return { entity: id, kind: 'ring', type: 'event' };
    if (tk === 'package') return { entity: id, kind: 'package', type: 'event' };
    if (tk === 'vehicle') return { entity: id, kind: 'vehicle', type: 'event' };
  }
  return undefined;
}

export interface Period {
  entity: string;
  kind: EventKind;
  start: number;
  end: number | null; // null = still active
  eventId?: string;
}

interface HistEntry {
  s: string;
  lu?: number;
  lc?: number;
}

const EVENT_INSTANT = 6000;

/** Turn the recorder history of one sensor into on-periods. */
export function periodsFromHistory(
  ref: SensorRef,
  entries: HistEntry[],
  rangeStart: number,
  rangeEnd: number,
  stillOn: boolean,
): Period[] {
  const out: Period[] = [];
  if (ref.type === 'event') {
    for (const e of entries) {
      const t = Date.parse(e.s);
      if (Number.isNaN(t) || t < rangeStart - 1000 || t > rangeEnd) continue;
      out.push({ entity: ref.entity, kind: ref.kind, start: t, end: t + EVENT_INSTANT });
    }
    return out;
  }
  let open: number | null = null;
  for (const e of entries) {
    const t = ((e.lc ?? e.lu) ?? 0) * 1000;
    if (e.s === 'on') {
      if (open === null) open = Math.max(t, rangeStart - 6 * 3_600_000);
    } else if (open !== null) {
      out.push({ entity: ref.entity, kind: ref.kind, start: open, end: Math.max(t, open + 1000) });
      open = null;
    }
  }
  if (open !== null) out.push({ entity: ref.entity, kind: ref.kind, start: open, end: stillOn ? null : rangeEnd });
  return out;
}

type QueryType = 'all' | 'smart' | 'ring';
const SMART_KINDS: EventKind[] = ['person', 'vehicle', 'plate', 'animal', 'package', 'face'];

export class ProtectApi {
  hass!: HomeAssistant;
  cameras: ProtectCamera[] = [];
  /** events from the UniFi Protect media source (have ids + real thumbnails) */
  events = new Map<string, ProtectEvent>();
  useHistory = true;
  /** bumps whenever event data changes */
  version = 0;
  oldestDay?: DayKey;
  truncatedDays = new Set<string>();
  /** days where the media source missed events that the sensors did see */
  limitHit = false;

  private settled = new Set<string>();
  private msLoaded = new Set<string>(); // camera|day|type keys loaded at least once
  /** latest media-source event per query type and day (the integration's limit is per query) */
  private cuts = new Map<string, number>();
  private inflight = new Map<string, Promise<void>>();
  private history = new Map<string, Period[]>(); // day -> periods (all cameras)
  private liveOpen = new Map<string, Period>(); // entity -> currently active period
  private liveClosed: Period[] = [];
  private lastSeen = new Map<string, string>();
  private sensorCam = new Map<string, string>(); // sensor entity -> camera entity
  private sensorRef = new Map<string, SensorRef>();
  private signCache = new Map<string, { url: string; exp: number }>();
  private signInflight = new Map<string, Promise<string>>();
  private mergedCache?: { version: number; minute: number; list: ProtectEvent[] };

  get tz(): string {
    return this.hass.config.time_zone;
  }

  private bump(): void {
    this.version++;
  }

  private async browse(contentId: string): Promise<BrowseItem> {
    return this.hass.callWS<BrowseItem>({
      type: 'media_source/browse_media',
      media_content_id: contentId,
    });
  }

  async discover(entries: CameraConfigEntry[]): Promise<ProtectCamera[]> {
    let root: BrowseItem;
    try {
      root = await this.browse(SOURCE);
    } catch (err: any) {
      throw new ProtectError(
        `UniFi Protect media source not available (${err?.message ?? err}). ` +
          'Is the UniFi Protect integration set up with a local user (not API-key only)?',
      );
    }

    const isConsole = (b: BrowseItem) => /^[^:]+:browse$/.test(identOf(b.media_content_id));
    const consoles = isConsole(root) ? [root] : (root.children ?? []).filter(isConsole);

    const refs: ProtectCamRef[] = [];
    for (const c of consoles) {
      const full = c.children?.length ? c : await this.browse(c.media_content_id);
      for (const ch of full.children ?? []) {
        const parts = identOf(ch.media_content_id).split(':');
        if (parts.length !== 3 || parts[1] !== 'browse' || parts[2] === 'all') continue;
        const m = ch.thumbnail?.match(/\/api\/camera_proxy\/([^?/]+)/);
        refs.push({ nvrId: parts[0], camId: parts[2], name: ch.title, entityId: m?.[1] });
      }
    }

    const entities = this.hass.entities ?? {};
    const devices = this.hass.devices ?? {};
    const allEntries = Object.values(entities);
    this.sensorCam.clear();
    this.sensorRef.clear();

    this.cameras = entries.map((entry, i) => {
      const opts: CameraOptions = typeof entry === 'string' ? { entity: entry } : entry;
      const entity = opts.entity;
      const st = this.hass.states[entity];
      const deviceId = entities[entity]?.device_id ?? undefined;
      const device = deviceId ? devices[deviceId] : undefined;

      let ref = refs.find((r) => r.entityId && deviceId && entities[r.entityId]?.device_id === deviceId);
      if (!ref) ref = refs.find((r) => r.entityId === entity);
      if (!ref) {
        const names = [device?.name_by_user, device?.name, st?.attributes.friendly_name].map(norm);
        ref =
          refs.find((r) => names.includes(norm(r.name))) ??
          refs.find((r) => names.some((n) => n && n.startsWith(norm(r.name))));
      }

      const sensors: SensorRef[] = [];
      if (deviceId) {
        for (const e of allEntries) {
          if (e.device_id !== deviceId || (e.platform && e.platform !== 'unifiprotect')) continue;
          const s = classifySensor(e, this.hass);
          if (s) {
            sensors.push(s);
            this.sensorCam.set(s.entity, entity);
            this.sensorRef.set(s.entity, s);
          }
        }
      }

      const name =
        opts.name ?? device?.name_by_user ?? device?.name ?? ref?.name ?? st?.attributes.friendly_name ?? entity;
      return {
        entity,
        name,
        nvrId: ref?.nvrId,
        protectId: ref?.camId,
        color: CAMERA_COLORS[i % CAMERA_COLORS.length],
        sensors,
        opts,
      };
    });
    this.updateLive(true);
    return this.cameras;
  }

  camera(entity: string): ProtectCamera | undefined {
    return this.cameras.find((c) => c.entity === entity);
  }

  todayKey(): DayKey {
    return dayKeyOf(Date.now(), this.tz);
  }

  // ---- live sensor states ---------------------------------------------------

  /**
   * Track detection sensor states for ongoing events. Returns true when
   * something changed; `ended` is set when an event just finished.
   */
  updateLive(initial = false): { changed: boolean; ended: boolean } {
    let changed = false;
    let ended = false;
    for (const [entity, ref] of this.sensorRef) {
      const st = this.hass.states[entity];
      if (!st) continue;
      const sig = `${st.state}|${st.last_changed}`;
      if (this.lastSeen.get(entity) === sig) continue;
      const first = !this.lastSeen.has(entity);
      this.lastSeen.set(entity, sig);
      const t = Date.parse(st.last_changed);
      if (ref.type === 'binary') {
        const open = this.liveOpen.get(entity);
        if (st.state === 'on') {
          if (!open) {
            this.liveOpen.set(entity, { entity, kind: ref.kind, start: t, end: null, eventId: st.attributes.event_id });
            changed = true;
          } else if (!open.eventId && st.attributes.event_id) {
            open.eventId = st.attributes.event_id;
            changed = true;
          }
        } else if (open) {
          this.liveOpen.delete(entity);
          this.liveClosed.push({ ...open, end: Math.max(t, open.start + 1000) });
          changed = true;
          ended = true;
        }
      } else if (!first && !initial) {
        const ts = Date.parse(st.state);
        if (!Number.isNaN(ts)) {
          this.liveClosed.push({ entity, kind: ref.kind, start: ts, end: ts + EVENT_INSTANT });
          changed = true;
          ended = true;
        }
      }
    }
    if (changed) this.bump();
    return { changed, ended };
  }

  hasOngoing(): boolean {
    return this.liveOpen.size > 0;
  }

  // ---- loading ------------------------------------------------------------

  /** Load one day of media-source events for one camera. Today is always re-fetched. */
  async loadDay(cam: ProtectCamera, day: DayKey, force = false): Promise<void> {
    if (!cam.protectId || !cam.nvrId) return;
    const key = `${cam.entity}|${dayKeyStr(day)}`;
    if (!force && this.settled.has(key)) return;
    const running = this.inflight.get(key);
    if (running) return running;

    const p = (async () => {
      // The integration limits every query (default 1000 events, all cameras together,
      // oldest first). Querying smart detections and rings separately gives each its
      // own limit, so the important events keep real Protect thumbnails on busy days.
      const types: QueryType[] = ['all', 'smart'];
      if (cam.sensors.some((s) => s.kind === 'ring')) types.push('ring');
      const now = Date.now();
      const results = await Promise.all(
        types.map((t) =>
          this.browse(`${SOURCE}/${cam.nvrId}:browse:${cam.protectId}:${t}:range:${day.y}:${day.m}:${day.d}`)
            .then((res) => ({ t, res }))
            .catch(() => undefined),
        ),
      );
      const dk = dayKeyStr(day);
      for (const r of results) {
        if (!r) continue;
        let max = 0;
        for (const ch of r.res.children ?? []) {
          const ev = parseEventItem(ch, cam.entity, day, this.tz, now);
          if (!ev) continue;
          this.events.set(ev.id, ev);
          if (ev.start > max) max = ev.start;
        }
        const ck = `${r.t}|${dk}`;
        if (max > (this.cuts.get(ck) ?? 0)) this.cuts.set(ck, max);
        this.msLoaded.add(`${cam.entity}|${dk}|${r.t}`);
        if (/TRUNCATED/.test(r.res.title ?? '')) this.truncatedDays.add(key);
      }
      if (dayEnd(day, this.tz) < now - 5 * 60_000) this.settled.add(key);
      this.bump();
    })().finally(() => this.inflight.delete(key));
    this.inflight.set(key, p);
    return p;
  }

  /** Load the detection sensor history for one day (all cameras, one request). */
  async loadHistory(day: DayKey, force = false): Promise<void> {
    if (!this.useHistory) return;
    const refs = [...this.sensorRef.values()];
    if (!refs.length) return;
    const key = `hist|${dayKeyStr(day)}`;
    if (!force && this.settled.has(key)) return;
    const running = this.inflight.get(key);
    if (running) return running;

    const p = (async () => {
      const now = Date.now();
      const start = dayStart(day, this.tz);
      const end = Math.min(dayEnd(day, this.tz), now);
      if (end <= start) return;
      const res = await this.hass.callWS<Record<string, HistEntry[]>>({
        type: 'history/history_during_period',
        start_time: new Date(start).toISOString(),
        end_time: new Date(end).toISOString(),
        entity_ids: refs.map((r) => r.entity),
        include_start_time_state: true,
        significant_changes_only: false,
        minimal_response: true,
        no_attributes: true,
      });
      const isToday = dayKeyStr(day) === dayKeyStr(this.todayKey());
      const periods: Period[] = [];
      for (const ref of refs) {
        const entries = res?.[ref.entity];
        if (!entries?.length) continue;
        const stillOn = isToday && this.hass.states[ref.entity]?.state === 'on';
        periods.push(...periodsFromHistory(ref, entries, start, end, stillOn));
      }
      this.history.set(dayKeyStr(day), periods);
      if (dayEnd(day, this.tz) < now - 5 * 60_000) this.settled.add(key);
      this.bump();
    })()
      .catch(() => undefined)
      .finally(() => this.inflight.delete(key));
    this.inflight.set(key, p);
    return p;
  }

  async loadDayAll(day: DayKey, force = false): Promise<void> {
    await Promise.all([
      ...this.cameras.map((c) => this.loadDay(c, day, force).catch(() => undefined)),
      this.loadHistory(day, force),
    ]);
    if (!this.oldestDay || dayKeyStr(day) < dayKeyStr(this.oldestDay)) this.oldestDay = day;
  }

  /** Make sure every day overlapping [start, end] is loaded. */
  async ensureRange(start: number, end: number, cams: ProtectCamera[] = this.cameras): Promise<boolean> {
    const tz = this.tz;
    let day = dayKeyOf(start, tz);
    const last = dayKeyOf(Math.min(end, Date.now()), tz);
    const jobs: Promise<void>[] = [];
    let guard = 0;
    while (dayKeyStr(day) <= dayKeyStr(last) && guard++ < 14) {
      for (const c of cams) {
        const key = `${c.entity}|${dayKeyStr(day)}`;
        if (!this.settled.has(key) && !this.inflight.has(key)) jobs.push(this.loadDay(c, day).catch(() => undefined));
      }
      const hk = `hist|${dayKeyStr(day)}`;
      if (!this.settled.has(hk) && !this.inflight.has(hk) && !this.history.has(dayKeyStr(day))) jobs.push(this.loadHistory(day));
      day = addDays(day, 1);
    }
    if (!jobs.length) return false;
    await Promise.all(jobs);
    return true;
  }

  async loadOlder(): Promise<DayKey> {
    const next = this.oldestDay ? addDays(this.oldestDay, -1) : this.todayKey();
    await this.loadDayAll(next);
    return next;
  }

  async refreshToday(): Promise<void> {
    const today = this.todayKey();
    await Promise.all([
      ...this.cameras.map((c) => this.loadDay(c, today, true).catch(() => undefined)),
      this.loadHistory(today, true),
    ]);
    // closed live periods are now part of the history
    const cutoff = Date.now() - 2 * 60_000;
    this.liveClosed = this.liveClosed.filter((p) => (p.end ?? 0) > cutoff);
  }

  // ---- merging ------------------------------------------------------------

  /** Media-source events plus sensor-derived events that the media source misses (limit / ongoing). */
  allEvents(): ProtectEvent[] {
    const minute = Math.floor(Date.now() / 5000);
    const c = this.mergedCache;
    if (c && c.version === this.version && (c.minute === minute || !this.liveOpen.size)) return c.list;

    const now = Date.now();
    const ms = [...this.events.values()];
    const byCam = new Map<string, ProtectEvent[]>();
    for (const e of ms) {
      const l = byCam.get(e.camera) ?? [];
      l.push(e);
      byCam.set(e.camera, l);
    }
    for (const l of byCam.values()) l.sort((a, b) => a.start - b.start);

    // collect + dedupe periods
    const dedupe = new Map<string, Period>();
    const add = (p: Period) => {
      const k = `${p.entity}|${Math.round(p.start / 2000)}`;
      const prev = dedupe.get(k);
      if (!prev) {
        dedupe.set(k, { ...p });
        return;
      }
      const ends = [prev.end, p.end].filter((x): x is number => x !== null);
      if ((prev.end === null || p.end === null) && this.liveOpen.has(p.entity)) prev.end = null;
      else prev.end = ends.length ? Math.max(...ends) : null;
      prev.eventId ??= p.eventId;
    };
    for (const list of this.history.values()) list.forEach(add);
    this.liveClosed.forEach(add);
    this.liveOpen.forEach(add);
    // an open history period whose sensor is now off but no closed period arrived yet
    for (const p of dedupe.values()) {
      if (p.end === null && !this.liveOpen.has(p.entity)) p.end = Math.min(now, p.start + 10 * 60_000);
    }

    const perCam = new Map<string, Period[]>();
    for (const p of dedupe.values()) {
      const cam = this.sensorCam.get(p.entity);
      if (!cam) continue;
      const l = perCam.get(cam) ?? [];
      l.push(p);
      perCam.set(cam, l);
    }

    // Sensor periods only become events *after* the last media-source event of the
    // matching query (= beyond the integration's limit, or too recent), or when ongoing.
    const synth: ProtectEvent[] = [];
    const beyondPerDay = new Map<string, number>();
    for (const [camEntity, periods] of perCam) {
      const cam = this.camera(camEntity);
      if (!cam) continue;
      periods.sort((a, b) => a.start - b.start);
      type Cl = { start: number; end: number; ongoing: boolean; kinds: Set<EventKind>; eventId?: string };
      const clusters: Cl[] = [];
      let cur: Cl | undefined;
      for (const p of periods) {
        const pend = p.end ?? now;
        if (cur && p.start <= cur.end + 1500) {
          cur.end = Math.max(cur.end, pend);
          cur.ongoing ||= p.end === null;
          cur.kinds.add(p.kind);
          if (p.kind !== 'motion' && p.eventId) cur.eventId = p.eventId;
          else cur.eventId ??= p.eventId;
        } else {
          cur = { start: p.start, end: pend, ongoing: p.end === null, kinds: new Set([p.kind]), eventId: p.eventId };
          clusters.push(cur);
        }
      }
      const camMs = byCam.get(camEntity) ?? [];
      for (const cl of clusters) {
        const day = dayKeyStr(dayKeyOf(cl.start, this.tz));
        if (!cl.ongoing) {
          const qt: QueryType = cl.kinds.has('ring') ? 'ring' : SMART_KINDS.some((k) => cl.kinds.has(k)) ? 'smart' : 'all';
          const useT: QueryType = this.msLoaded.has(`${camEntity}|${day}|${qt}`) ? qt : 'all';
          const loaded = this.msLoaded.has(`${camEntity}|${day}|${useT}`);
          const cut = this.cuts.get(`${useT}|${day}`);
          if (loaded && cut !== undefined && cl.start <= cut + 30_000) continue;
          if (this.covered(camMs, cl.start, cl.end)) continue;
          if (loaded && cut !== undefined && cl.start < now - 3 * 60_000) beyondPerDay.set(day, (beyondPerDay.get(day) ?? 0) + 1);
        }
        const kinds = KIND_PRIORITY.filter((k) => cl.kinds.has(k));
        const list = kinds.length > 1 ? kinds.filter((k) => k !== 'motion') : kinds;
        const thumb =
          cl.eventId && cam.nvrId
            ? `/api/unifiprotect/thumbnail/${cam.nvrId}/${cl.eventId}?width=640&height=360`
            : this.snapshotPath(cam, cl.ongoing ? now - 4000 : cl.start + Math.min(2500, (cl.end - cl.start) / 2), 320) ?? null;
        synth.push({
          id: `h:${camEntity}:${Math.round(cl.start / 1000)}`,
          nvrId: cam.nvrId ?? '',
          camera: camEntity,
          start: cl.start,
          end: cl.ongoing ? now : cl.end,
          kinds: list,
          primary: list[0],
          detail: '',
          thumb,
          ongoing: cl.ongoing,
          synthetic: true,
        });
      }
    }
    const limitHit = [...beyondPerDay.values()].some((n) => n >= 5);
    this.limitHit = limitHit;
    const list = [...ms, ...synth];
    this.mergedCache = { version: this.version, minute, list };
    return list;
  }

  private covered(sorted: ProtectEvent[], start: number, end: number): boolean {
    // binary search first event that ends after start - 15s
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (sorted[mid].start < start - 10 * 60_000) lo = mid + 1;
      else hi = mid;
    }
    for (let i = lo; i < sorted.length; i++) {
      const e = sorted[i];
      if (e.start > end + 10_000) break;
      if (Math.abs(e.start - start) < 12_000) return true;
      const ov = Math.min(e.end, end) - Math.max(e.start, start);
      if (ov > 0 && ov >= 0.4 * Math.min(e.end - e.start, end - start)) return true;
    }
    return false;
  }

  sortedEvents(filter?: (e: ProtectEvent) => boolean): ProtectEvent[] {
    const list = this.allEvents();
    return (filter ? list.filter(filter) : [...list]).sort((a, b) => b.start - a.start);
  }

  // ---- URLs -------------------------------------------------------------

  async sign(path: string, expires = 86_400): Promise<string> {
    const cached = this.signCache.get(path);
    if (cached && cached.exp > Date.now() + 60_000) return cached.url;
    const running = this.signInflight.get(path);
    if (running) return running;
    const p = this.hass
      .callWS<{ path: string }>({ type: 'auth/sign_path', path, expires })
      .then((r) => {
        const url = this.hass.hassUrl ? this.hass.hassUrl(r.path) : r.path;
        this.signCache.set(path, { url, exp: Date.now() + expires * 1000 });
        return url;
      })
      .finally(() => this.signInflight.delete(path));
    this.signInflight.set(path, p);
    return p;
  }

  videoPath(cam: ProtectCamera, start: number, end: number): string | undefined {
    if (!cam.nvrId || !cam.protectId) return undefined;
    return `/api/unifiprotect/video/${cam.nvrId}/${cam.protectId}/${isoZ(start)}/${isoZ(end)}`;
  }

  snapshotPath(cam: ProtectCamera, t: number, width = 320): string | undefined {
    if (!cam.nvrId || !cam.protectId) return undefined;
    return `/api/unifiprotect/snapshot/${cam.nvrId}/${cam.protectId}/${isoZ(t)}?width=${width}`;
  }

  dayLabelParts(ms: number) {
    return zonedParts(ms, this.tz);
  }
}
