// Time zone helpers. The UniFi Protect media source works with day boundaries
// in the Home Assistant *server* time zone, so we need to do calendar math in an
// arbitrary IANA zone without pulling in a date library.

const fmtCache = new Map<string, Intl.DateTimeFormat>();

function partsFormatter(tz: string): Intl.DateTimeFormat {
  let f = fmtCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    fmtCache.set(tz, f);
  }
  return f;
}

export interface ZonedParts {
  y: number;
  m: number;
  d: number;
  h: number;
  mi: number;
  s: number;
}

export function zonedParts(ms: number, tz: string): ZonedParts {
  const out: Record<string, number> = {};
  for (const p of partsFormatter(tz).formatToParts(new Date(ms))) {
    if (p.type !== 'literal') out[p.type] = parseInt(p.value, 10);
  }
  return {
    y: out.year,
    m: out.month,
    d: out.day,
    h: out.hour === 24 ? 0 : out.hour,
    mi: out.minute,
    s: out.second,
  };
}

/** Offset (ms) of `tz` relative to UTC at instant `ms`. */
export function tzOffset(ms: number, tz: string): number {
  const p = zonedParts(ms, tz);
  const asUtc = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s);
  return asUtc - Math.floor(ms / 1000) * 1000;
}

/** Wall-clock time in `tz` -> epoch ms. */
export function zonedToUtc(
  y: number,
  m: number,
  d: number,
  h: number,
  mi: number,
  s: number,
  tz: string,
): number {
  const guess = Date.UTC(y, m - 1, d, h, mi, s);
  let ms = guess - tzOffset(guess, tz);
  // second pass handles DST transitions
  ms = guess - tzOffset(ms, tz);
  return ms;
}

export interface DayKey {
  y: number;
  m: number;
  d: number;
}

export function dayKeyOf(ms: number, tz: string): DayKey {
  const p = zonedParts(ms, tz);
  return { y: p.y, m: p.m, d: p.d };
}

export function dayKeyStr(k: DayKey): string {
  return `${k.y}-${String(k.m).padStart(2, '0')}-${String(k.d).padStart(2, '0')}`;
}

export function dayStart(k: DayKey, tz: string): number {
  return zonedToUtc(k.y, k.m, k.d, 0, 0, 0, tz);
}

export function addDays(k: DayKey, n: number): DayKey {
  const dt = new Date(Date.UTC(k.y, k.m - 1, k.d + n));
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

export function dayEnd(k: DayKey, tz: string): number {
  return dayStart(addDays(k, 1), tz);
}

export function isoZ(ms: number): string {
  return new Date(Math.floor(ms / 1000) * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z');
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}
