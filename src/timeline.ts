import { LitElement, css, html, nothing } from 'lit';
import type { ProtectEvent } from './types';
import { KIND_COLOR, KIND_ICON, type I18n } from './i18n';
import { tzOffset } from './time';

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
  HOUR, 2 * HOUR, 3 * HOUR, 6 * HOUR, 12 * HOUR, DAY, 2 * DAY,
];
const MIN_SPAN = 2 * MIN;
const MAX_SPAN = 14 * DAY;

export class UpcTimeline extends LitElement {
  static properties = {
    rows: { attribute: false },
    events: { attribute: false },
    start: { type: Number },
    span: { type: Number },
    playhead: { attribute: false },
    selected: { attribute: false },
    tz: { attribute: false },
    i18n: { attribute: false },
    previewFn: { attribute: false },
    compact: { type: Boolean, reflect: true },
    _width: { state: true },
    _hover: { state: true },
    _preview: { state: true },
  };

  rows: TimelineRow[] = [];
  events: ProtectEvent[] = [];
  start = Date.now() - 3 * HOUR;
  span = 3 * HOUR;
  playhead: number | null = null;
  selected: string | null = null;
  tz?: string;
  i18n!: I18n;
  previewFn?: (row: string, t: number) => Promise<string | undefined>;
  compact = false;

  private _width = 600;
  private _hover: { x: number; t: number; row?: string; ev?: ProtectEvent } | null = null;
  private _preview: string | undefined;
  private _ro?: ResizeObserver;
  private _pointers = new Map<number, { x: number }>();
  private _drag: {
    x: number;
    start: number;
    moved: boolean;
    pinch?: number;
    span?: number;
    row?: string;
    evId?: string;
  } | null = null;
  private _rangeTimer?: number;
  private _previewTimer?: number;
  private _previewToken = 0;
  private _fmtCache = new Map<string, Intl.DateTimeFormat>();

  connectedCallback(): void {
    super.connectedCallback();
    this._ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && Math.abs(w - this._width) > 1) this._width = w;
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

  /** Move the window so that `t` is visible (centered if it was outside). */
  reveal(t: number, center = false): void {
    const margin = this.span * 0.08;
    if (center || t < this.start + margin || t > this.start + this.span - margin) {
      this._setRange(t - this.span / 2, this.span);
    }
  }

  private _fmt(opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    const key = JSON.stringify(opts);
    let f = this._fmtCache.get(key);
    if (!f) {
      f = new Intl.DateTimeFormat(this.i18n?.lang ?? 'en', { ...opts, timeZone: this.tz });
      this._fmtCache.set(key, f);
    }
    return f;
  }

  private _setRange(start: number, span: number): void {
    span = Math.min(MAX_SPAN, Math.max(MIN_SPAN, span));
    const maxStart = Date.now() + span * 0.15 - span;
    start = Math.min(start, maxStart);
    this.start = start;
    this.span = span;
    clearTimeout(this._rangeTimer);
    this._rangeTimer = window.setTimeout(() => {
      this.dispatchEvent(
        new CustomEvent('range-changed', {
          detail: { start: this.start, end: this.start + this.span, span: this.span },
          bubbles: true,
          composed: true,
        }),
      );
    }, 250);
  }

  private _zoom(factor: number, anchorFrac = 0.5): void {
    const anchorT = this.start + this.span * anchorFrac;
    const span = Math.min(MAX_SPAN, Math.max(MIN_SPAN, this.span * factor));
    this._setRange(anchorT - span * anchorFrac, span);
  }

  private _now(): void {
    this._setRange(Date.now() - this.span * 0.85, this.span);
  }

  private _frac(clientX: number): number {
    const track = this.renderRoot.querySelector('.track') as HTMLElement;
    const r = track.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
  }

  private _onWheel(e: WheelEvent): void {
    e.preventDefault();
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      this._setRange(this.start + (e.deltaX / this._width) * this.span, this.span);
      return;
    }
    this._zoom(Math.exp(e.deltaY * 0.0015), this._frac(e.clientX));
  }

  private _onPointerDown(e: PointerEvent): void {
    if ((e.target as HTMLElement).closest('.controls')) return;
    // resolve what is under the pointer *before* capturing (capture retargets later events)
    const target = e.composedPath()[0] as HTMLElement;
    const row = (target.closest?.('.row') as HTMLElement | null)?.dataset.row;
    const evId = (target.closest?.('.ev') as HTMLElement | null)?.dataset.id;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    this._pointers.set(e.pointerId, { x: e.clientX });
    if (this._pointers.size === 2) {
      const [a, b] = [...this._pointers.values()];
      this._drag = { x: (a.x + b.x) / 2, start: this.start, moved: true, pinch: Math.abs(a.x - b.x), span: this.span };
    } else {
      this._drag = { x: e.clientX, start: this.start, moved: false, row, evId };
    }
  }

  private _onPointerMove(e: PointerEvent): void {
    if (this._pointers.has(e.pointerId)) this._pointers.set(e.pointerId, { x: e.clientX });
    const d = this._drag;
    if (d && this._pointers.size) {
      if (d.pinch !== undefined && this._pointers.size === 2) {
        const [a, b] = [...this._pointers.values()];
        const dist = Math.max(10, Math.abs(a.x - b.x));
        const span = (d.span ?? this.span) * (d.pinch / dist);
        const anchor = this._frac((a.x + b.x) / 2);
        const anchorT = d.start + (d.span ?? this.span) * anchor;
        this._setRange(anchorT - span * anchor, span);
        return;
      }
      const dx = e.clientX - d.x;
      if (Math.abs(dx) > 4) d.moved = true;
      if (d.moved) {
        this._setRange(d.start - (dx / this._width) * this.span, this.span);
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
    const t = this.start + this._frac(e.clientX) * this.span;
    if (d.evId) {
      const ev = this.events.find((x) => x.id === d.evId);
      if (ev) {
        this.dispatchEvent(new CustomEvent('event-click', { detail: { event: ev }, bubbles: true, composed: true }));
        return;
      }
    }
    if (t > Date.now()) return;
    const row = d.row ?? (this.rows.length === 1 ? this.rows[0].id : undefined);
    if (!row) return;
    this.dispatchEvent(new CustomEvent('seek', { detail: { time: t, camera: row }, bubbles: true, composed: true }));
  }

  private _onLeave(): void {
    this._hover = null;
    this._preview = undefined;
    clearTimeout(this._previewTimer);
  }

  private _updateHover(e: PointerEvent): void {
    const frac = this._frac(e.clientX);
    const t = this.start + frac * this.span;
    const target = e.composedPath()[0] as HTMLElement;
    const rowEl = target.closest?.('.row') as HTMLElement | null;
    const evEl = target.closest?.('.ev') as HTMLElement | null;
    const row = rowEl?.dataset.row ?? (this.rows.length === 1 ? this.rows[0].id : undefined);
    const ev = evEl?.dataset.id ? this.events.find((x) => x.id === evEl.dataset.id) : undefined;
    const prevRow = this._hover?.row;
    this._hover = { x: frac * this._width, t, row, ev };
    if (prevRow !== row) this._preview = undefined;
    clearTimeout(this._previewTimer);
    if (this.previewFn && row && t < Date.now()) {
      const token = ++this._previewToken;
      this._previewTimer = window.setTimeout(async () => {
        const url = await this.previewFn!(row, t).catch(() => undefined);
        if (token === this._previewToken) this._preview = url;
      }, 350);
    }
  }

  private _ticks(): { t: number; label: string; major: boolean }[] {
    const pxPerMs = this._width / this.span;
    const minGap = this.compact ? 70 : 85;
    const step = STEPS.find((s) => s * pxPerMs >= minGap) ?? STEPS[STEPS.length - 1];
    const off = tzOffset(this.start, this.tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone);
    const first = Math.ceil((this.start + off) / step) * step - off;
    const out: { t: number; label: string; major: boolean }[] = [];
    const timeFmt = this._fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const dayFmt = this._fmt({ weekday: 'short', day: 'numeric', month: 'short' });
    for (let t = first; t <= this.start + this.span; t += step) {
      const localMidnight = (t + tzOffset(t, this.tz ?? 'UTC')) % DAY === 0;
      out.push({ t, label: step >= DAY || localMidnight ? dayFmt.format(t) : timeFmt.format(t), major: localMidnight });
    }
    return out;
  }

  private _pct(t: number): number {
    return ((t - this.start) / this.span) * 100;
  }

  protected render() {
    const end = this.start + this.span;
    const now = Date.now();
    const ticks = this._ticks();
    const visible = this.events.filter((e) => e.end >= this.start && e.start <= end);
    const byRow = new Map<string, ProtectEvent[]>();
    for (const ev of visible) {
      const l = byRow.get(ev.camera) ?? [];
      l.push(ev);
      byRow.set(ev.camera, l);
    }
    const nowPct = this._pct(now);
    const hoverFmt = this._fmt({ hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    const hoverDay = this._fmt({ weekday: 'short', day: 'numeric', month: 'short' });
    const hover = this._hover;
    const hoverName = hover?.row ? this.rows.find((r) => r.id === hover.row)?.name : undefined;

    return html`
      <div
        class="track"
        @wheel=${this._onWheel}
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerUp}
        @pointerleave=${this._onLeave}
      >
        <div class="ruler">
          ${ticks.map(
            (tk) => html`<div class="tick ${tk.major ? 'major' : ''}" style="left:${this._pct(tk.t)}%">
              <span>${tk.label}</span>
            </div>`,
          )}
        </div>
        <div class="rows">
          ${ticks.map((tk) => html`<div class="grid ${tk.major ? 'major' : ''}" style="left:${this._pct(tk.t)}%"></div>`)}
          ${this.rows.map(
            (row) => html`<div class="row" data-row=${row.id}>
              ${this.compact ? nothing : html`<span class="row-label"><i style="background:${row.color}"></i>${row.name}</span>`}
              ${(byRow.get(row.id) ?? []).map((ev) => {
                const l = Math.max(-1, this._pct(ev.start));
                const r = Math.min(101, this._pct(ev.end));
                const w = Math.max(0, r - l);
                const wide = (w / 100) * this._width > 26;
                return html`<div
                  class="ev ${ev.id === this.selected ? 'sel' : ''}"
                  data-id=${ev.id}
                  style="left:${l}%;width:${w}%;--c:${KIND_COLOR[ev.primary]}"
                >
                  ${wide ? html`<ha-icon icon=${KIND_ICON[ev.primary]}></ha-icon>` : nothing}
                </div>`;
              })}
            </div>`,
          )}
        </div>
        ${nowPct < 100 ? html`<div class="future" style="left:${Math.max(0, nowPct)}%"></div>` : nothing}
        ${this.playhead != null && this.playhead >= this.start && this.playhead <= end
          ? html`<div class="playhead" style="left:${this._pct(this.playhead)}%"></div>`
          : nothing}
        ${hover
          ? html`<div class="hover-line" style="left:${hover.x}px"></div>
              <div
                class="tip ${hover.x > this._width / 2 ? 'left' : ''}"
                style="left:${hover.x}px"
              >
                ${this._preview && !hover.ev ? html`<img src=${this._preview} alt="" />` : nothing}
                ${hover.ev && hover.ev.thumb ? html`<upc-thumb .path=${hover.ev.thumb}></upc-thumb>` : nothing}
                <div class="tip-text">
                  ${hover.ev
                    ? html`<b>${this.i18n.kind[hover.ev.primary]}</b>${hover.ev.detail && hover.ev.primary !== 'motion' ? html` · ${hover.ev.detail}` : nothing}<br />`
                    : nothing}
                  ${hoverName ? html`${hoverName} · ` : nothing}${hoverDay.format(hover.t)} ${hoverFmt.format(hover.t)}
                </div>
              </div>`
          : nothing}
        <div class="controls">
          <button title=${this.i18n.zoom_out} @click=${() => this._zoom(2)}><ha-icon icon="mdi:magnify-minus-outline"></ha-icon></button>
          <button title=${this.i18n.zoom_in} @click=${() => this._zoom(0.5)}><ha-icon icon="mdi:magnify-plus-outline"></ha-icon></button>
          <button title=${this.i18n.now} @click=${() => this._now()}><ha-icon icon="mdi:page-last"></ha-icon></button>
        </div>
      </div>
    `;
  }

  static styles = css`
    :host {
      display: block;
      user-select: none;
      -webkit-user-select: none;
      touch-action: pan-y;
      --row-h: 30px;
    }
    :host([compact]) {
      --row-h: 26px;
    }
    .track {
      position: relative;
      cursor: grab;
      background: var(--upc-timeline-bg, rgba(127, 127, 127, 0.06));
    }
    .track:active {
      cursor: grabbing;
    }
    .ruler {
      position: relative;
      height: 22px;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
    }
    .tick {
      position: absolute;
      top: 0;
      bottom: 0;
      border-left: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .tick span {
      position: absolute;
      left: 4px;
      top: 3px;
      font-size: 11px;
      white-space: nowrap;
      color: var(--secondary-text-color);
    }
    .tick.major span {
      font-weight: 600;
      color: var(--primary-text-color);
    }
    .rows {
      position: relative;
      padding: 2px 0;
    }
    .grid {
      position: absolute;
      top: 0;
      bottom: 0;
      border-left: 1px dashed rgba(127, 127, 127, 0.15);
      pointer-events: none;
    }
    .grid.major {
      border-left: 1px solid rgba(127, 127, 127, 0.35);
    }
    .row {
      position: relative;
      height: calc(var(--row-h) + 4px);
    }
    .row-label {
      position: absolute;
      left: 6px;
      top: 50%;
      transform: translateY(-50%);
      z-index: 2;
      font-size: 11px;
      padding: 1px 6px 1px 4px;
      border-radius: 9px;
      background: var(--card-background-color, #fff);
      opacity: 0.85;
      pointer-events: none;
      white-space: nowrap;
      display: flex;
      align-items: center;
      gap: 4px;
      color: var(--primary-text-color);
    }
    .row-label i {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;
    }
    .ev {
      position: absolute;
      top: 5px;
      bottom: 5px;
      min-width: 4px;
      border-radius: 4px;
      background: var(--c);
      opacity: 0.85;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      box-sizing: border-box;
      transition: opacity 0.15s;
    }
    .ev:hover {
      opacity: 1;
      z-index: 3;
    }
    .ev.sel {
      opacity: 1;
      outline: 2px solid var(--primary-text-color);
      outline-offset: 1px;
      z-index: 3;
    }
    .ev ha-icon {
      --mdc-icon-size: 15px;
      color: #fff;
    }
    .future {
      position: absolute;
      top: 0;
      bottom: 0;
      right: 0;
      background: repeating-linear-gradient(
        -45deg,
        rgba(127, 127, 127, 0.08),
        rgba(127, 127, 127, 0.08) 4px,
        transparent 4px,
        transparent 8px
      );
      border-left: 2px solid var(--error-color, #db4437);
      pointer-events: none;
    }
    .playhead {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      margin-left: -1px;
      background: var(--primary-color, #03a9f4);
      box-shadow: 0 0 4px var(--primary-color, #03a9f4);
      pointer-events: none;
      z-index: 4;
    }
    .hover-line {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 1px;
      background: var(--primary-text-color);
      opacity: 0.5;
      pointer-events: none;
      z-index: 4;
    }
    .tip {
      position: absolute;
      bottom: calc(100% - 22px);
      transform: translate(8px, 0);
      pointer-events: none;
      z-index: 6;
      background: var(--card-background-color, #222);
      color: var(--primary-text-color);
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
      font-size: 12px;
      overflow: hidden;
      max-width: 220px;
    }
    .rows,
    .ruler {
      overflow: hidden;
    }
    .tip.left {
      transform: translate(calc(-100% - 8px), 0);
    }
    .tip img,
    .tip upc-thumb {
      display: block;
      width: 200px;
      aspect-ratio: 16 / 9;
      object-fit: cover;
    }
    .tip-text {
      padding: 6px 8px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .controls {
      position: absolute;
      right: 4px;
      top: 0;
      height: 22px;
      display: flex;
      gap: 2px;
      z-index: 5;
    }
    .controls button {
      border: none;
      background: var(--card-background-color, transparent);
      color: var(--secondary-text-color);
      cursor: pointer;
      padding: 0 3px;
      border-radius: 4px;
      display: flex;
      align-items: center;
    }
    .controls button:hover {
      color: var(--primary-text-color);
    }
    .controls ha-icon {
      --mdc-icon-size: 18px;
    }
  `;
}

if (!customElements.get('upc-timeline')) customElements.define('upc-timeline', UpcTimeline);
