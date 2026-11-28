import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import type { ProtectEvent } from './types';
import { KIND_COLOR, KIND_ICON, type I18n } from './i18n';
import { formatDuration, tzOffset } from './time';
import './thumb';

export interface TimelineRow {
  id: string;
  name: string;
  color: string;
}

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const STEPS = [
  MIN, 2 * MIN, 5 * MIN, 10 * MIN, 15 * MIN, 30 * MIN,
  HOUR, 2 * HOUR, 3 * HOUR, 6 * HOUR, 12 * HOUR, DAY,
];
const MIN_SPAN = 3 * MIN;
const MAX_SPAN = 7 * DAY;
const GUTTER = 50;

interface Cluster {
  top: number;
  height: number;
  items: ProtectEvent[];
}

/**
 * Vertical timeline: newest at the top, one lane per camera. Events render as
 * cards with thumbnails at their position in time; cards that would overlap
 * collapse into a stack (click to zoom in).
 */
export class UpcTimeline extends LitElement {
  static properties = {
    rows: { attribute: false },
    events: { attribute: false },
    top: { type: Number },
    span: { type: Number },
    now: { type: Number },
    playhead: { attribute: false },
    selected: { attribute: false },
    tz: { attribute: false },
    i18n: { attribute: false },
    previewFn: { attribute: false },
    laneToggle: { attribute: false },
    allLanes: { type: Boolean },
    _h: { state: true },
    _w: { state: true },
    _hover: { state: true },
    _preview: { state: true },
    _follow: { state: true },
  };

  rows: TimelineRow[] = [];
  events: ProtectEvent[] = [];
  top = Date.now();
  span = 3 * HOUR;
  now = Date.now();
  playhead: number | null = null;
  selected: string | null = null;
  tz?: string;
  i18n!: I18n;
  previewFn?: (row: string, t: number) => Promise<string | undefined>;
  laneToggle = false;
  allLanes = false;

  private _h = 400;
  private _w = 300;
  private _hover: { y: number; t: number; row?: string; cluster?: Cluster } | null = null;
  private _preview: string | undefined;
  private _follow = true;
  private _ro?: ResizeObserver;
  private _pointers = new Map<number, { y: number }>();
  private _drag: {
    y: number;
    top: number;
    moved: boolean;
    pinch?: number;
    span?: number;
    row?: string;
    clusterKey?: string;
  } | null = null;
  private _clusters = new Map<string, Cluster>();
  private _rangeTimer?: number;
  private _previewTimer?: number;
  private _previewToken = 0;
  private _fmtCache = new Map<string, Intl.DateTimeFormat>();

  connectedCallback(): void {
    super.connectedCallback();
    this._ro = new ResizeObserver(() => {
      const track = this.renderRoot.querySelector('.track') as HTMLElement | null;
      if (!track) return;
      const r = track.getBoundingClientRect();
      if (Math.abs(r.height - this._h) > 1) this._h = r.height;
      if (Math.abs(r.width - this._w) > 1) this._w = r.width;
    });
    this.updateComplete.then(() => {
      const track = this.renderRoot.querySelector('.track');
      if (track) this._ro?.observe(track);
    });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._ro?.disconnect();
    clearTimeout(this._rangeTimer);
    clearTimeout(this._previewTimer);
  }

  protected willUpdate(changed: PropertyValues): void {
    // keep the top pinned to "now" while following live
    if (changed.has('now') && this._follow && !this._drag) {
      this.top = this.now + this.span * 0.04;
    }
  }

  /** Make `t` visible (scrolls only if it is near/outside the edges). */
  reveal(t: number, center = false): void {
    const margin = this.span * 0.1;
    if (center || t > this.top - margin || t < this.top - this.span + margin) {
      this._setRange(t + this.span / 2, this.span);
    }
  }

  private _fmt(opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    const key = JSON.stringify(opts) + this.tz;
    let f = this._fmtCache.get(key);
    if (!f) {
      f = new Intl.DateTimeFormat(this.i18n?.lang ?? 'en', { ...opts, timeZone: this.tz });
      this._fmtCache.set(key, f);
    }
    return f;
  }

  private _setRange(top: number, span: number, follow?: boolean): void {
    span = Math.min(MAX_SPAN, Math.max(MIN_SPAN, span));
    const maxTop = Date.now() + span * 0.04;
    if (top >= maxTop - span * 0.01) {
      top = maxTop;
      this._follow = follow ?? true;
    } else {
      this._follow = false;
    }
    this.top = top;
    this.span = span;
    clearTimeout(this._rangeTimer);
    this._rangeTimer = window.setTimeout(() => {
      this.dispatchEvent(
        new CustomEvent('range-changed', {
          detail: { start: this.top - this.span, end: this.top, top: this.top, span: this.span },
          bubbles: true,
          composed: true,
        }),
      );
    }, 250);
  }

  private _zoom(factor: number, anchorFrac = 0.5): void {
    const anchorT = this.top - this.span * anchorFrac;
    const span = Math.min(MAX_SPAN, Math.max(MIN_SPAN, this.span * factor));
    const keepFollow = this._follow && anchorFrac < 0.15;
    this._setRange(keepFollow ? Date.now() + span * 0.04 : anchorT + span * anchorFrac, span);
  }

  private _goNow(): void {
    this._setRange(Date.now() + this.span * 0.04, this.span, true);
  }

  private _y(t: number): number {
    return ((this.top - t) / this.span) * this._h;
  }

  private _frac(clientY: number): number {
    const track = this.renderRoot.querySelector('.track') as HTMLElement;
    const r = track.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientY - r.top) / r.height));
  }

  private _hit(e: Event): { row?: string; clusterKey?: string } {
    // walk the composed path: clicks often land inside <upc-thumb>'s shadow DOM
    let row: string | undefined;
    let clusterKey: string | undefined;
    for (const n of e.composedPath()) {
      if (!(n instanceof HTMLElement)) continue;
      if (!clusterKey && n.classList.contains('card')) clusterKey = n.dataset.key;
      if (!row && n.classList.contains('lane')) row = n.dataset.row;
      if (n.classList.contains('track')) break;
    }
    return { row: row ?? (this.rows.length === 1 ? this.rows[0].id : undefined), clusterKey };
  }

  private _onWheel(e: WheelEvent): void {
    e.preventDefault();
    this._hover = null;
    this._preview = undefined;
    if (e.ctrlKey || e.metaKey) {
      this._zoom(Math.exp(e.deltaY * 0.01), this._frac(e.clientY));
      return;
    }
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    this._setRange(this.top - (dy / this._h) * this.span, this.span);
  }

  private _onPointerDown(e: PointerEvent): void {
    if ((e.target as HTMLElement).closest('.ctl')) return;
    const hit = this._hit(e);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    this._pointers.set(e.pointerId, { y: e.clientY });
    if (this._pointers.size === 2) {
      const [a, b] = [...this._pointers.values()];
      this._drag = { y: (a.y + b.y) / 2, top: this.top, moved: true, pinch: Math.abs(a.y - b.y), span: this.span };
    } else {
      this._drag = { y: e.clientY, top: this.top, moved: false, ...hit };
    }
  }

  private _onPointerMove(e: PointerEvent): void {
    if (this._pointers.has(e.pointerId)) this._pointers.set(e.pointerId, { y: e.clientY });
    const d = this._drag;
    if (d && this._pointers.size) {
      if (d.pinch !== undefined && this._pointers.size === 2) {
        const [a, b] = [...this._pointers.values()];
        const dist = Math.max(10, Math.abs(a.y - b.y));
        const span = (d.span ?? this.span) * (d.pinch / dist);
        const anchor = this._frac((a.y + b.y) / 2);
        const anchorT = d.top - (d.span ?? this.span) * anchor;
        this._setRange(anchorT + span * anchor, span);
        return;
      }
      const dy = e.clientY - d.y;
      if (Math.abs(dy) > 5) d.moved = true;
      if (d.moved) {
        this._setRange(d.top + (dy / this._h) * this.span, this.span);
        this._hover = null;
        return;
      }
    }
    if (e.pointerType === 'mouse') this._updateHover(e);
  }

  private _onPointerUp(e: PointerEvent): void {
    const d = this._drag;
    this._pointers.delete(e.pointerId);
    if (this._pointers.size) return;
    this._drag = null;
    if (!d || d.moved) return;
    const t = this.top - this._frac(e.clientY) * this.span;
    if (d.clusterKey) {
      const cl = this._clusters.get(d.clusterKey);
      if (cl) {
        if (cl.items.length === 1 || this.span <= MIN_SPAN * 1.01) {
          this._emit('event-click', { event: cl.items[0] });
        } else {
          const start = Math.min(...cl.items.map((x) => x.start));
          const end = Math.max(...cl.items.map((x) => x.end));
          const span = Math.max(MIN_SPAN, (end - start) * 1.6);
          this._setRange(end + span * 0.2, span);
        }
        return;
      }
    }
    if (t > Date.now() || !d.row) return;
    this._emit('seek', { time: t, camera: d.row });
  }

  private _emit(name: string, detail: unknown): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  private _onLeave(): void {
    this._hover = null;
    this._preview = undefined;
    clearTimeout(this._previewTimer);
  }

  private _updateHover(e: PointerEvent): void {
    const frac = this._frac(e.clientY);
    const t = this.top - frac * this.span;
    const hit = this._hit(e);
    const cluster = hit.clusterKey ? this._clusters.get(hit.clusterKey) : undefined;
    const prev = this._hover;
    this._hover = { y: frac * this._h, t, row: hit.row, cluster };
    if (prev?.row !== hit.row || cluster) this._preview = undefined;
    clearTimeout(this._previewTimer);
    if (this.previewFn && hit.row && !cluster && t < Date.now()) {
      const token = ++this._previewToken;
      const row = hit.row;
      this._previewTimer = window.setTimeout(async () => {
        const url = await this.previewFn!(row, t).catch(() => undefined);
        if (token === this._previewToken) this._preview = url;
      }, 400);
    }
  }

  private _ticks(): { t: number; label: string; major: boolean }[] {
    const pxPerMs = this._h / this.span;
    const step = STEPS.find((s) => s * pxPerMs >= 46) ?? STEPS[STEPS.length - 1];
    const tz = this.tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    const bottom = this.top - this.span;
    const off = tzOffset(bottom, tz);
    const first = Math.ceil((bottom + off) / step) * step - off;
    const out: { t: number; label: string; major: boolean }[] = [];
    const timeFmt = this._fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const dayFmt = this._fmt({ weekday: 'short', day: 'numeric' });
    for (let t = first; t <= this.top; t += step) {
      const midnight = (t + tzOffset(t, tz)) % DAY === 0;
      out.push({ t, label: midnight || step >= DAY ? dayFmt.format(t) : timeFmt.format(t), major: midnight });
    }
    return out;
  }

  private _laneClusters(events: ProtectEvent[], cardH: number): Cluster[] {
    const sorted = [...events].sort((a, b) => b.end - a.end);
    const out: Cluster[] = [];
    let cur: Cluster | undefined;
    for (const ev of sorted) {
      const top = this._y(ev.end);
      const durPx = this._y(ev.start) - top;
      if (cur && top < cur.top + cur.height + 3) {
        cur.items.push(ev);
        continue;
      }
      cur = { top, height: Math.max(cardH, Math.min(durPx, cardH * 3)), items: [ev] };
      out.push(cur);
    }
    for (const c of out) if (c.items.length > 1) c.height = cardH;
    return out;
  }

  protected render() {
    const bottomT = this.top - this.span;
    const ticks = this._ticks();
    const lanesW = Math.max(60, this._w - GUTTER);
    const laneW = lanesW / Math.max(1, this.rows.length);
    const wide = laneW >= 200;
    const cardH = wide ? 62 : Math.round(Math.min(84, Math.max(34, (laneW - 12) * 0.5625)));
    const margin = cardH * 3 * (this.span / this._h);
    const visible = this.events.filter((e) => e.end >= bottomT - margin && e.start <= this.top + margin);
    this._clusters.clear();
    const dayFmt = this._fmt({ weekday: 'long', day: 'numeric', month: 'long' });
    const timeFmt = this._fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const secFmt = this._fmt({ hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    const nowY = this._y(this.now);
    const hover = this._hover;
    const hoverRow = hover?.row ? this.rows.find((r) => r.id === hover.row) : undefined;

    return html`
      <div class="head">
        <span class="day">${dayFmt.format(this._follow ? this.now : this.top - this.span / 2)}</span>
        <span class="sp"></span>
        ${this.laneToggle
          ? html`<button class="ctl ${this.allLanes ? 'on' : ''}" title=${this.i18n.all_cameras}
              @click=${() => this._emit('toggle-lanes', {})}><ha-icon icon="mdi:view-column-outline"></ha-icon></button>`
          : nothing}
        <button class="ctl" title=${this.i18n.zoom_out} @click=${() => this._zoom(2, this._follow ? 0 : 0.5)}><ha-icon icon="mdi:magnify-minus-outline"></ha-icon></button>
        <button class="ctl" title=${this.i18n.zoom_in} @click=${() => this._zoom(0.5, this._follow ? 0 : 0.5)}><ha-icon icon="mdi:magnify-plus-outline"></ha-icon></button>
        <button class="ctl now ${this._follow ? 'on' : ''}" title=${this.i18n.now} @click=${this._goNow}><ha-icon icon="mdi:arrow-collapse-up"></ha-icon>${this.i18n.now}</button>
      </div>
      ${this.rows.length > 1
        ? html`<div class="lane-heads" style="padding-left:${GUTTER}px">
            ${this.rows.map((r) => html`<span title=${r.name}><i style="background:${r.color}"></i>${r.name}</span>`)}
          </div>`
        : nothing}
      <div
        class="track"
        @wheel=${this._onWheel}
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerUp}
        @pointerleave=${this._onLeave}
      >
        ${ticks.map(
          (tk) => html`<div class="tick ${tk.major ? 'major' : ''}" style="top:${this._y(tk.t)}px">
            <span>${tk.label}</span>
          </div>`,
        )}
        ${nowY > 0 ? html`<div class="future" style="height:${Math.min(this._h, nowY)}px"></div>` : nothing}
        <div class="lanes" style="left:${GUTTER}px">
          ${this.rows.map((row, i) => {
            const evs = visible.filter((e) => e.camera === row.id);
            const clusters = this._laneClusters(evs, cardH);
            return html`<div class="lane" data-row=${row.id} style="left:${i * laneW}px;width:${laneW}px">
              ${evs.map((ev) => {
                const y1 = this._y(ev.end);
                const y2 = this._y(ev.start);
                return html`<div class="bar" style="top:${y1}px;height:${Math.max(3, y2 - y1)}px;--c:${KIND_COLOR[ev.primary]}"></div>`;
              })}
              ${clusters.map((cl, ci) => {
                const key = `${row.id}|${ci}`;
                this._clusters.set(key, cl);
                const ev = cl.items[0];
                const sel = cl.items.some((x) => x.id === this.selected);
                const kinds = ev.kinds.filter((k) => k !== 'motion' || ev.kinds.length === 1);
                return html`<div
                  class="card ${wide ? 'wide' : ''} ${sel ? 'sel' : ''} ${ev.ongoing ? 'ongoing' : ''}"
                  data-key=${key}
                  style="top:${cl.top}px;height:${cl.height}px;--c:${KIND_COLOR[ev.primary]}"
                >
                  <upc-thumb .path=${ev.thumb} style=${wide ? `width:${Math.round(cardH * 1.7778)}px` : ''}></upc-thumb>
                  ${wide
                    ? html`<div class="meta">
                        <b>${secFmt.format(ev.start)}</b>
                        <span class="k">${kinds.map((k) => html`<span class="ki" style="color:${KIND_COLOR[k]}"><ha-icon icon=${KIND_ICON[k]}></ha-icon></span>`)}
                          ${kinds.map((k) => this.i18n.kind[k]).join(', ')}</span>
                        <span class="d">${ev.ongoing ? html`<em>${this.i18n.ongoing}</em>` : formatDuration(ev.end - ev.start)}</span>
                      </div>`
                    : html`<span class="ov-k">${kinds.slice(0, 2).map((k) => html`<i style="background:${KIND_COLOR[k]}"><ha-icon icon=${KIND_ICON[k]}></ha-icon></i>`)}</span>
                        <span class="ov-t">${timeFmt.format(ev.start)}</span>`}
                  ${cl.items.length > 1 ? html`<span class="count">+${cl.items.length - 1}</span>` : nothing}
                  ${ev.ongoing ? html`<span class="live">●</span>` : nothing}
                </div>`;
              })}
            </div>`;
          })}
        </div>
        ${this.playhead != null && this.playhead <= this.top && this.playhead >= bottomT
          ? html`<div class="playhead" style="top:${this._y(this.playhead)}px"><span>${secFmt.format(this.playhead)}</span></div>`
          : nothing}
        ${hover
          ? html`<div class="hover-line" style="top:${hover.y}px"><span>${secFmt.format(hover.t)}</span></div>
              ${hover.cluster || (this._preview && hoverRow)
                ? html`<div class="tip" style="top:${Math.min(hover.y + 10, this._h - 150)}px">
                    ${hover.cluster
                      ? html`<upc-thumb .path=${hover.cluster.items[0].thumb}></upc-thumb>
                          <div class="tip-text">
                            <b>${hover.cluster.items[0].kinds.map((k) => this.i18n.kind[k]).join(', ')}</b>
                            ${hover.cluster.items.length > 1 ? html` · +${hover.cluster.items.length - 1}` : nothing}<br />
                            ${dayFmt.format(hover.cluster.items[0].start)} ${secFmt.format(hover.cluster.items[0].start)}
                          </div>`
                      : html`<img src=${this._preview!} alt="" />
                          <div class="tip-text">${hoverRow!.name} · ${secFmt.format(hover.t)}</div>`}
                  </div>`
                : nothing}`
          : nothing}
      </div>
    `;
  }

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 0;
      user-select: none;
      -webkit-user-select: none;
      background: var(--upc-timeline-bg, var(--card-background-color));
    }
    .head {
      display: flex;
      align-items: center;
      gap: 2px;
      padding: 4px 6px 4px 10px;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
      min-height: 36px;
      box-sizing: border-box;
    }
    .day {
      font-weight: 600;
      font-size: 13px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      text-transform: capitalize;
    }
    .sp {
      flex: 1;
    }
    .ctl {
      border: none;
      background: none;
      color: var(--secondary-text-color);
      cursor: pointer;
      height: 28px;
      min-width: 28px;
      border-radius: 14px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
      font: inherit;
      font-size: 12px;
      padding: 0 4px;
    }
    .ctl:hover {
      background: rgba(127, 127, 127, 0.15);
      color: var(--primary-text-color);
    }
    .ctl.on {
      color: var(--primary-color);
    }
    .ctl.now {
      padding: 0 8px 0 6px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .ctl ha-icon {
      --mdc-icon-size: 18px;
    }
    .lane-heads {
      display: flex;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
    }
    .lane-heads span {
      flex: 1;
      min-width: 0;
      font-size: 11px;
      padding: 4px 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .lane-heads i {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .track {
      position: relative;
      flex: 1;
      min-height: 0;
      overflow: hidden;
      cursor: grab;
      touch-action: none;
    }
    .track:active {
      cursor: grabbing;
    }
    .tick {
      position: absolute;
      left: 0;
      right: 0;
      height: 0;
      border-top: 1px dashed rgba(127, 127, 127, 0.18);
      pointer-events: none;
    }
    .tick span {
      position: absolute;
      left: 6px;
      top: -8px;
      font-size: 11px;
      color: var(--secondary-text-color);
      background: var(--upc-timeline-bg, var(--card-background-color));
      padding-right: 3px;
      font-variant-numeric: tabular-nums;
    }
    .tick.major {
      border-top: 1px solid rgba(127, 127, 127, 0.5);
    }
    .tick.major span {
      font-weight: 700;
      color: var(--primary-text-color);
      text-transform: capitalize;
    }
    .future {
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      background: repeating-linear-gradient(
        -45deg,
        rgba(127, 127, 127, 0.08),
        rgba(127, 127, 127, 0.08) 4px,
        transparent 4px,
        transparent 8px
      );
      border-bottom: 2px solid var(--error-color, #db4437);
      pointer-events: none;
    }
    .lanes {
      position: absolute;
      top: 0;
      bottom: 0;
      right: 0;
    }
    .lane {
      position: absolute;
      top: 0;
      bottom: 0;
      border-left: 1px solid rgba(127, 127, 127, 0.12);
    }
    .bar {
      position: absolute;
      left: 2px;
      width: 4px;
      border-radius: 2px;
      background: var(--c);
      pointer-events: none;
    }
    .card {
      position: absolute;
      left: 9px;
      right: 5px;
      border-radius: 6px;
      overflow: hidden;
      background: #111;
      color: #fff;
      cursor: pointer;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
      border-left: 3px solid var(--c);
      box-sizing: border-box;
      transition: transform 0.12s;
      display: flex;
    }
    .card:hover {
      transform: translateX(-2px);
      z-index: 3;
    }
    .card upc-thumb {
      flex: 1;
      height: 100%;
    }
    .card.wide {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: var(--primary-text-color);
      align-items: stretch;
    }
    .card.wide upc-thumb {
      flex: none;
      height: 100%;
      max-height: 62px;
    }
    .card.sel {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 1px;
      z-index: 4;
    }
    .card.ongoing {
      box-shadow: 0 0 0 2px var(--error-color, #db4437);
    }
    .meta {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 1px;
      padding: 0 8px;
      font-size: 12px;
      min-width: 0;
    }
    .meta b {
      font-variant-numeric: tabular-nums;
    }
    .meta .k {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      display: flex;
      align-items: center;
      gap: 2px;
    }
    .meta .k ha-icon {
      --mdc-icon-size: 14px;
    }
    .meta .ki {
      display: inline-flex;
      flex-shrink: 0;
    }
    .meta .d {
      color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums;
    }
    .meta em {
      color: var(--error-color, #db4437);
      font-style: normal;
      font-weight: 600;
    }
    .ov-k {
      position: absolute;
      top: 3px;
      right: 3px;
      display: flex;
      gap: 2px;
    }
    .ov-k i {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .ov-k ha-icon {
      --mdc-icon-size: 11px;
      color: #fff;
    }
    .ov-t {
      position: absolute;
      left: 4px;
      bottom: 2px;
      font-size: 10px;
      font-weight: 600;
      text-shadow: 0 1px 2px #000;
    }
    .count {
      position: absolute;
      right: 4px;
      bottom: 3px;
      font-size: 11px;
      font-weight: 700;
      padding: 0 5px;
      border-radius: 8px;
      background: rgba(0, 0, 0, 0.7);
      color: #fff;
    }
    .live {
      position: absolute;
      left: 6px;
      top: 2px;
      color: var(--error-color, #f44336);
      font-size: 12px;
      animation: pulse 1.4s infinite;
    }
    @keyframes pulse {
      50% {
        opacity: 0.25;
      }
    }
    .playhead,
    .hover-line {
      position: absolute;
      left: 0;
      right: 0;
      height: 0;
      pointer-events: none;
      z-index: 5;
    }
    .playhead {
      border-top: 2px solid var(--primary-color, #03a9f4);
    }
    .hover-line {
      border-top: 1px solid var(--primary-text-color);
      opacity: 0.8;
    }
    .playhead span,
    .hover-line span {
      position: absolute;
      left: 2px;
      top: -9px;
      font-size: 10px;
      padding: 1px 4px;
      border-radius: 4px;
      font-variant-numeric: tabular-nums;
      color: #fff;
      background: var(--primary-color, #03a9f4);
    }
    .hover-line span {
      background: #333;
    }
    .tip {
      position: absolute;
      right: 8px;
      width: 210px;
      z-index: 6;
      pointer-events: none;
      background: var(--card-background-color, #222);
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 3px 12px rgba(0, 0, 0, 0.45);
      font-size: 12px;
    }
    .tip img,
    .tip upc-thumb {
      display: block;
      width: 100%;
      aspect-ratio: 16 / 9;
      object-fit: cover;
    }
    .tip-text {
      padding: 6px 8px;
    }
  `;
}

if (!customElements.get('upc-timeline')) customElements.define('upc-timeline', UpcTimeline);
