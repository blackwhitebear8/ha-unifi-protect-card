import type { CameraOptions, EventKind, HomeAssistant, SensorRef } from './types';
import { classifySensor } from './api';

export type Quality = 'hd' | 'md' | 'sd';
export const QUALITIES: Quality[] = ['hd', 'md', 'sd'];
export const QUALITY_LABEL: Record<Quality, string> = { hd: 'HD', md: 'MD', sd: 'SD' };

export interface StreamSource {
  quality: Quality;
  /** camera.xxx entity, rtsp(s)://… / http(s)://… url, or a go2rtc stream name */
  value: string;
}

export type SourceKind = 'entity' | 'url' | 'name';

export function sourceKind(v: string): SourceKind {
  if (/^camera\.[a-z0-9_]+$/i.test(v)) return 'entity';
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) return 'url';
  return 'name';
}

function qualityOf(hass: HomeAssistant, entity: string): Quality | 'package' | undefined {
  const fn = String(hass.states[entity]?.attributes.friendly_name ?? '');
  const s = `${entity} ${fn}`.toLowerCase();
  if (/package/.test(s)) return 'package';
  if (/(^|[_\s])high([_\s]|$)/.test(s)) return 'hd';
  if (/(^|[_\s])medium([_\s]|$)/.test(s)) return 'md';
  if (/(^|[_\s])low([_\s]|$)/.test(s)) return 'sd';
  return undefined;
}

/**
 * Available live sources per quality. Explicit `streams` win; the rest is
 * discovered from the sibling UniFi Protect camera entities of the same device
 * (High / Medium / Low resolution channel).
 */
export function cameraStreams(hass: HomeAssistant, cam: CameraOptions): StreamSource[] {
  const found: Partial<Record<Quality, string>> = {};
  const entities = hass.entities ?? {};
  const deviceId = entities[cam.entity]?.device_id;
  if (deviceId) {
    for (const e of Object.values(entities)) {
      if (e.device_id !== deviceId || !e.entity_id.startsWith('camera.') || e.hidden) continue;
      if (e.platform && e.platform !== 'unifiprotect') continue;
      if (/insecure/.test(e.entity_id)) continue;
      const q = qualityOf(hass, e.entity_id);
      if (q && q !== 'package' && !found[q]) found[q] = e.entity_id;
    }
  }
  const own = qualityOf(hass, cam.entity);
  if (own && own !== 'package') found[own] = cam.entity;
  else if (!found.hd) found.hd = cam.entity;

  // legacy options
  if (cam.stream) found.hd = cam.stream;
  if (cam.grid_stream && !cam.streams?.sd) found.sd = cam.grid_stream;
  if (cam.grid_entity && !cam.streams?.sd) found.sd = cam.grid_entity;

  for (const q of QUALITIES) {
    const v = cam.streams?.[q]?.trim();
    if (v) found[q] = v;
  }
  return QUALITIES.filter((q) => found[q]).map((q) => ({ quality: q, value: found[q]! }));
}

// ---- detections ---------------------------------------------------------------

const sensorCache = new WeakMap<object, Map<string, SensorRef[]>>();

export function cameraSensors(hass: HomeAssistant, entity: string): SensorRef[] {
  const reg = hass.entities ?? {};
  let byCam = sensorCache.get(reg);
  if (!byCam) {
    byCam = new Map();
    sensorCache.set(reg, byCam);
  }
  let list = byCam.get(entity);
  if (!list) {
    list = [];
    const deviceId = reg[entity]?.device_id;
    if (deviceId) {
      for (const e of Object.values(reg)) {
        if (e.device_id !== deviceId || (e.platform && e.platform !== 'unifiprotect')) continue;
        const s = classifySensor(e, hass);
        if (s) list.push(s);
      }
    }
    byCam.set(entity, list);
  }
  return list;
}

const PRIORITY: EventKind[] = ['ring', 'person', 'vehicle', 'plate', 'animal', 'package', 'face', 'audio', 'motion'];

export interface DetectionState {
  active: EventKind[];
  last?: { kind: EventKind; time: number };
}

export function detectionState(hass: HomeAssistant, sensors: SensorRef[], now = Date.now()): DetectionState {
  const active = new Set<EventKind>();
  let last: DetectionState['last'];
  const consider = (kind: EventKind, time: number) => {
    if (Number.isNaN(time)) return;
    if (!last || time > last.time + 2000 || (Math.abs(time - last.time) <= 2000 && PRIORITY.indexOf(kind) < PRIORITY.indexOf(last.kind))) {
      last = { kind, time };
    }
  };
  for (const s of sensors) {
    const st = hass.states[s.entity];
    if (!st || st.state === 'unavailable' || st.state === 'unknown') continue;
    if (s.type === 'binary') {
      if (st.state === 'on') active.add(s.kind);
      consider(s.kind, Date.parse(st.last_changed));
    } else {
      const t = Date.parse(st.state);
      if (now - t < 15_000) active.add(s.kind);
      consider(s.kind, t);
    }
  }
  let list = PRIORITY.filter((k) => active.has(k));
  if (list.length > 1) list = list.filter((k) => k !== 'motion');
  return { active: list, last };
}
