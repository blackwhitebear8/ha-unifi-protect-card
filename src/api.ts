import type {
  BrowseItem,
  CameraConfigEntry,
  EventKind,
  HomeAssistant,
  ProtectCamera,
  ProtectEvent,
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

export class ProtectApi {
  hass!: HomeAssistant;
  cameras: ProtectCamera[] = [];
  events = new Map<string, ProtectEvent>();
  /** day keys (per camera) that are fully loaded and won't change anymore */
  private settled = new Set<string>();
  private inflight = new Map<string, Promise<void>>();
  /** oldest day loaded for every camera */
  oldestDay?: DayKey;
  truncatedDays = new Set<string>();
  private signCache = new Map<string, { url: string; exp: number }>();
  private signInflight = new Map<string, Promise<string>>();

  get tz(): string {
    return this.hass.config.time_zone;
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

    this.cameras = entries.map((entry, i) => {
      const entity = typeof entry === 'string' ? entry : entry.entity;
      const customName = typeof entry === 'string' ? undefined : entry.name;
      const st = this.hass.states[entity];
      const deviceId = entities[entity]?.device_id ?? undefined;
      const device = deviceId ? devices[deviceId] : undefined;

      let ref = refs.find(
        (r) => r.entityId && deviceId && entities[r.entityId]?.device_id === deviceId,
      );
      if (!ref) ref = refs.find((r) => r.entityId === entity);
      if (!ref) {
        const names = [device?.name_by_user, device?.name, st?.attributes.friendly_name].map(norm);
        ref =
          refs.find((r) => names.includes(norm(r.name))) ??
          refs.find((r) => names.some((n) => n && n.startsWith(norm(r.name))));
      }

      const name =
        customName ??
        device?.name_by_user ??
        device?.name ??
        ref?.name ??
        st?.attributes.friendly_name ??
        entity;
      return {
        entity,
        name,
        nvrId: ref?.nvrId,
        protectId: ref?.camId,
        color: CAMERA_COLORS[i % CAMERA_COLORS.length],
      };
    });
    return this.cameras;
  }

  camera(entity: string): ProtectCamera | undefined {
    return this.cameras.find((c) => c.entity === entity);
  }

  todayKey(): DayKey {
    return dayKeyOf(Date.now(), this.tz);
  }

  /** Load one day of events for one camera. Today is always re-fetched. */
  async loadDay(cam: ProtectCamera, day: DayKey, force = false): Promise<void> {
    if (!cam.protectId || !cam.nvrId) return;
    const key = `${cam.entity}|${dayKeyStr(day)}`;
    if (!force && this.settled.has(key)) return;
    const running = this.inflight.get(key);
    if (running) return running;

    const p = (async () => {
      const ident = `${cam.nvrId}:browse:${cam.protectId}:all:range:${day.y}:${day.m}:${day.d}`;
      const res = await this.browse(`${SOURCE}/${ident}`);
      const now = Date.now();
      for (const ch of res.children ?? []) {
        const ev = parseEventItem(ch, cam.entity, day, this.tz, now);
        if (ev) this.events.set(ev.id, ev);
      }
      if (/TRUNCATED/.test(res.title ?? '')) this.truncatedDays.add(key);
      // past days are final once loaded
      if (dayEnd(day, this.tz) < now - 5 * 60_000) this.settled.add(key);
    })().finally(() => this.inflight.delete(key));
    this.inflight.set(key, p);
    return p;
  }

  async loadDayAll(day: DayKey, force = false): Promise<void> {
    await Promise.all(this.cameras.map((c) => this.loadDay(c, day, force).catch(() => undefined)));
    if (!this.oldestDay || dayKeyStr(day) < dayKeyStr(this.oldestDay)) this.oldestDay = day;
  }

  /** Make sure every day overlapping [start, end] is loaded for the given cameras. */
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
    await Promise.all(this.cameras.map((c) => this.loadDay(c, this.todayKey(), true).catch(() => undefined)));
  }

  sortedEvents(filter?: (e: ProtectEvent) => boolean): ProtectEvent[] {
    const list = [...this.events.values()];
    return (filter ? list.filter(filter) : list).sort((a, b) => b.start - a.start);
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
