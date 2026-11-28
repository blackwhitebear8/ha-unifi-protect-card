import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { KIND_COLOR, KIND_ICON, type I18n } from './i18n';
import { UpcGo2rtc, UpcHaLive } from './live';
import { QUALITY_LABEL, cameraSensors, cameraStreams, detectionState, sourceKind, type Quality, type StreamSource } from './streams';
import type { CameraOptions, HomeAssistant, LiveMode } from './types';
import './live';

export interface LiveGlobals {
  live_provider?: 'auto' | 'ha' | 'go2rtc' | 'webrtc';
  go2rtc_url?: string;
  live_modes?: LiveMode[];
  grid_live?: boolean;
  snapshot_interval?: number;
  /** disconnect streams when scrolled out of view / tab hidden (default true) */
  pause_offscreen?: boolean;
  /** seconds out of view before disconnecting (default 3) */
  offscreen_delay?: number;
  /** quality to start with on a cellular / data-saver connection (default sd, 'off' to disable) */
  cellular_quality?: 'hd' | 'md' | 'sd' | 'off';
}

function onCellular(): boolean {
  const c = (navigator as any).connection;
  return !!c && (c.saveData === true || c.type === 'cellular');
}

export type LiveControl = 'fullscreen' | 'snapshot' | 'pip' | 'mute' | 'quality';

type Player = (UpcGo2rtc | UpcHaLive) & HTMLElement;

/**
 * Live camera view: picks a player per quality (go2rtc WebRTC/MSE via the
 * WebRTC Camera integration or a standalone go2rtc, or HA's own stream),
 * shows a detection overlay and WebRTC-card-like controls.
 */
export class UpcLiveView extends LitElement {
  static properties = {
    hass: { attribute: false },
    camera: { attribute: false },
    globals: { attribute: false },
    signer: { attribute: false },
    i18n: { attribute: false },
    name: { attribute: false },
    controls: { attribute: false },
    grid: { type: Boolean, reflect: true },
    showDetections: { type: Boolean },
    showLast: { type: Boolean },
    showLiveBadge: { type: Boolean },
    fit: { attribute: false },
    _quality: { state: true },
    _muted: { state: true },
    _mode: { state: true },
    _qMenu: { state: true },
    _active: { state: true },
  };

  hass?: HomeAssistant;
  camera?: CameraOptions;
  globals: LiveGlobals = {};
  signer?: (path: string, expires?: number) => Promise<string>;
  i18n?: I18n;
  name?: string;
  controls: LiveControl[] = ['fullscreen', 'snapshot', 'pip', 'mute', 'quality'];
  grid = false;
  showDetections = true;
  showLast = false;
  showLiveBadge = false;
  fit: 'contain' | 'cover' = 'contain';

  private _quality?: Quality;
  private _muted = true;
  private _mode = '';
  private _qMenu = false;
  private _players = new Map<string, Player>();
  private _modeTimer?: number;
  private _streams: StreamSource[] = [];
  private _streamsKey = '';
  private _active = true;
  private _inView = true;
  private _poster?: string;
  private _io?: IntersectionObserver;
  private _hideTimer?: number;

  connectedCallback(): void {
    super.connectedCallback();
    this._modeTimer = window.setInterval(() => {
      const m = this._current()?.modeLabel ?? '';
      if (m !== this._mode) this._mode = m;
    }, 1000);
    this._io = new IntersectionObserver((e) => {
      this._inView = e[0]?.isIntersecting ?? true;
      this._evalVisibility();
    });
    this._io.observe(this);
    document.addEventListener('visibilitychange', this._evalVisibility);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this._modeTimer);
    clearTimeout(this._hideTimer);
    this._io?.disconnect();
    document.removeEventListener('visibilitychange', this._evalVisibility);
  }

  private _evalVisibility = (): void => {
    if (this.globals.pause_offscreen === false) return;
    const visible = this._inView && !document.hidden;
    clearTimeout(this._hideTimer);
    if (visible) {
      if (!this._active) this._active = true; // re-render creates a fresh player
      return;
    }
    if (!this._active) return;
    const delay = document.hidden ? 0 : (this.globals.offscreen_delay ?? 3) * 1000;
    this._hideTimer = window.setTimeout(() => this._unload(), delay);
  };

  /** Disconnect the stream (saves data); keep the last frame as a still. */
  private _unload(): void {
    try {
      const m = this._media();
      const w = m instanceof HTMLVideoElement ? m.videoWidth : m?.naturalWidth ?? 0;
      const h = m instanceof HTMLVideoElement ? m.videoHeight : m?.naturalHeight ?? 0;
      if (m && w && h) {
        const scale = Math.min(1, 640 / w);
        const c = document.createElement('canvas');
        c.width = Math.round(w * scale);
        c.height = Math.round(h * scale);
        c.getContext('2d')!.drawImage(m, 0, 0, c.width, c.height);
        this._poster = c.toDataURL('image/jpeg', 0.6);
      }
    } catch {
      /* tainted canvas etc. — no poster */
    }
    this._players.clear();
    this._mode = '';
    this._active = false;
  }

  protected shouldUpdate(changed: PropertyValues): boolean {
    // avoid re-rendering on every hass update unless something we show changed
    if (changed.size === 1 && changed.has('hass')) {
      const prev = changed.get('hass') as HomeAssistant | undefined;
      if (!prev || !this.camera) return true;
      if (prev.entities !== this.hass?.entities) return true;
      const ids = [this.camera.entity, ...cameraSensors(this.hass!, this.camera.entity).map((s) => s.entity)];
      for (const p of this._players.values()) if (p instanceof UpcHaLive) p.hass = this.hass;
      return ids.some((id) => prev.states[id] !== this.hass?.states[id]);
    }
    return true;
  }

  protected willUpdate(): void {
    if (!this.hass || !this.camera) return;
    const key = JSON.stringify(this.camera) + (this.hass.entities ? Object.keys(this.hass.entities).length : 0);
    if (key !== this._streamsKey) {
      this._streamsKey = key;
      this._streams = cameraStreams(this.hass, this.camera);
      this._players.clear();
      const cell = this.globals.cellular_quality ?? 'sd';
      const want =
        !this.grid && cell !== 'off' && onCellular()
          ? cell
          : this.grid
            ? this.camera.grid_quality ?? 'sd'
            : this.camera.default_quality ?? 'hd';
      const avail = this._streams.map((s) => s.quality);
      this._quality = avail.includes(want) ? want : this.grid ? avail[avail.length - 1] : avail[0];
    }
  }

  private _wsUrl(src: StreamSource): string | undefined {
    const cam = this.camera!;
    const g = this.globals;
    const provider = cam.live_provider ?? g.live_provider ?? 'auto';
    if (cam.live_url && src.quality === 'hd' && !cam.streams?.hd) return cam.live_url;
    const kind = sourceKind(src.value);
    if (kind === 'entity') {
      if (provider === 'webrtc') return `/api/webrtc/ws?entity=${encodeURIComponent(src.value)}`;
      return undefined; // HA's own stream
    }
    if (provider === 'go2rtc' || (provider === 'auto' && g.go2rtc_url)) {
      if (g.go2rtc_url) return `${g.go2rtc_url.replace(/\/$/, '')}/api/ws?src=${encodeURIComponent(src.value)}`;
    }
    // rtsp url / stream name without standalone go2rtc: go through the WebRTC Camera integration
    return `/api/webrtc/ws?url=${encodeURIComponent(src.value)}`;
  }

  private async _resolveWs(url: string): Promise<string> {
    if (/^wss?:\/\//i.test(url)) return url;
    if (/^https?:\/\//i.test(url)) return url.replace(/^http/i, 'ws');
    const signed = this.signer ? await this.signer(url, 60) : url;
    const u = new URL(signed, window.location.href);
    u.protocol = u.protocol === 'https:' ? 'wss:' : 'ws:';
    return u.toString();
  }

  private _current(): Player | undefined {
    return this._quality ? this._players.get(this._quality) : undefined;
  }

  private _player(): Player | undefined {
    const src = this._streams.find((s) => s.quality === this._quality) ?? this._streams[0];
    if (!src || !this.hass) return undefined;
    let p = this._players.get(src.quality);
    if (p) return p;
    const ws = this._wsUrl(src);
    if (ws) {
      const g = document.createElement('upc-go2rtc') as UpcGo2rtc;
      g.resolve = () => this._resolveWs(ws);
      g.modes = this.globals.live_modes?.length ? this.globals.live_modes : ['webrtc', 'mse'];
      g.fit = this.fit;
      g.muted = this._muted;
      p = g;
    } else {
      const h = document.createElement('upc-ha-live') as UpcHaLive;
      h.entity = src.value;
      h.fit = this.fit;
      h.mode = this.grid && !this.globals.grid_live ? 'snapshot' : 'stream';
      h.interval = this.globals.snapshot_interval ?? 3;
      h.hass = this.hass;
      p = h;
    }
    // only keep the active quality alive
    this._players.clear();
    this._players.set(src.quality, p);
    return p;
  }

  private _setQuality(q: Quality): void {
    this._qMenu = false;
    if (q === this._quality) return;
    this._quality = q;
    this._mode = '';
  }

  private _toggleMute(): void {
    this._muted = !this._muted;
    const p = this._current();
    if (p instanceof UpcGo2rtc) p.muted = this._muted;
    else if (p instanceof UpcHaLive) p.setMuted(this._muted);
  }

  private _media(): HTMLVideoElement | HTMLImageElement | null {
    return this._current()?.getMedia() ?? null;
  }

  private async _snapshot(): Promise<void> {
    const m = this._media();
    if (!m) return;
    const w = m instanceof HTMLVideoElement ? m.videoWidth : m.naturalWidth;
    const h = m instanceof HTMLVideoElement ? m.videoHeight : m.naturalHeight;
    if (!w || !h) return;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d')!.drawImage(m, 0, 0, w, h);
    c.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      const nm = (this.name ?? this.camera?.entity ?? 'camera').replace(/[^\w-]+/g, '_');
      a.download = `${nm}_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.jpg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }, 'image/jpeg', 0.92);
  }

  private async _pip(): Promise<void> {
    const m = this._media();
    if (!(m instanceof HTMLVideoElement)) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await m.requestPictureInPicture();
    } catch {
      (m as any).webkitSetPresentationMode?.('picture-in-picture');
    }
  }

  private _fullscreen(): void {
    const doc = document as any;
    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      (doc.exitFullscreen ?? doc.webkitExitFullscreen)?.call(doc);
      return;
    }
    const el = this as any;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => undefined);
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else (this._media() as any)?.webkitEnterFullscreen?.();
  }

  private _ago(t: number): string {
    const s = Math.max(0, Math.round((Date.now() - t) / 1000));
    const nl = (this.i18n?.lang ?? '').startsWith('nl');
    if (s < 60) return nl ? 'zojuist' : 'just now';
    const m = Math.round(s / 60);
    if (m < 60) return `${m} min`;
    const h = Math.round(m / 60);
    if (h < 24) return nl ? `${h} uur` : `${h} h`;
    const d = Math.round(h / 24);
    return nl ? `${d} d` : `${d} d`;
  }

  protected render() {
    if (!this.hass || !this.camera) return nothing;
    const player = this._active ? this._player() : undefined;
    const det = this.showDetections ? detectionState(this.hass, cameraSensors(this.hass, this.camera.entity)) : { active: [] };
    const activeNow = det.active.length > 0;
    const kindLabel = (k: string) => this.i18n?.kind[k as keyof I18n['kind']] ?? k;
    const ctl = new Set(this.grid ? [] : this.controls);
    const multiQ = this._streams.length > 1;
    const isVideo = !(player instanceof UpcHaLive && player.mode === 'snapshot');
    return html`
      <div class="wrap ${activeNow ? 'active' : ''}" @dblclick=${() => ctl.has('fullscreen') && this._fullscreen()}>
        ${player ?? nothing}
        ${!this._active
          ? html`${this._poster ? html`<img class="poster ${this.fit}" src=${this._poster} alt="" />` : nothing}
              <span class="paused"><ha-icon icon="mdi:pause-circle-outline"></ha-icon></span>`
          : nothing}
        <div class="top">
          ${this.showLiveBadge ? html`<span class="live"><i></i>LIVE</span>` : nothing}
          ${this.name ? html`<span class="name">${this.name}</span>` : nothing}
          ${det.active.map(
            (k) => html`<span class="det" style="--c:${KIND_COLOR[k]}"><ha-icon icon=${KIND_ICON[k]}></ha-icon>${this.grid ? nothing : kindLabel(k)}</span>`,
          )}
        </div>
        ${this._mode ? html`<span class="mode ${this._mode === 'SNAPSHOT' ? 'warn' : ''}">${this._mode}</span>` : nothing}
        ${!this.grid && this.showLast && !activeNow && det.last
          ? html`<span class="last"><ha-icon icon=${KIND_ICON[det.last.kind]}></ha-icon>${kindLabel(det.last.kind)} · ${this._ago(det.last.time)}</span>`
          : nothing}
        ${ctl.size
          ? html`<div class="controls" @click=${(e: Event) => e.stopPropagation()} @dblclick=${(e: Event) => e.stopPropagation()}>
              ${ctl.has('fullscreen') ? html`<button title="Fullscreen" @click=${this._fullscreen}><ha-icon icon="mdi:fullscreen"></ha-icon></button>` : nothing}
              ${ctl.has('snapshot') ? html`<button title="Snapshot" @click=${this._snapshot}><ha-icon icon="mdi:content-save-outline"></ha-icon></button>` : nothing}
              ${ctl.has('pip') && isVideo && 'pictureInPictureEnabled' in document
                ? html`<button title="Picture-in-picture" @click=${this._pip}><ha-icon icon="mdi:picture-in-picture-bottom-right"></ha-icon></button>`
                : nothing}
              ${ctl.has('mute') && isVideo
                ? html`<button title=${this._muted ? 'Unmute' : 'Mute'} @click=${this._toggleMute}>
                    <ha-icon icon=${this._muted ? 'mdi:volume-off' : 'mdi:volume-high'}></ha-icon>
                  </button>`
                : nothing}
              ${ctl.has('quality') && this._quality
                ? html`<div class="q">
                    <button class="qbtn" ?disabled=${!multiQ} title=${multiQ ? 'HD / MD / SD' : ''} @click=${() => (this._qMenu = !this._qMenu)}>
                      ${QUALITY_LABEL[this._quality]}
                    </button>
                    ${this._qMenu
                      ? html`<div class="qmenu">
                          ${this._streams.map(
                            (s) => html`<button class=${s.quality === this._quality ? 'on' : ''} @click=${() => this._setQuality(s.quality)}>
                              ${QUALITY_LABEL[s.quality]}
                            </button>`,
                          )}
                        </div>`
                      : nothing}
                  </div>`
                : nothing}
            </div>`
          : nothing}
      </div>
    `;
  }

  static styles = css`
    :host {
      display: block;
      position: relative;
      width: 100%;
      height: 100%;
      background: #000;
      color: #fff;
      overflow: hidden;
    }
    .wrap {
      position: absolute;
      inset: 0;
    }
    .wrap > upc-go2rtc,
    .wrap > upc-ha-live {
      position: absolute;
      inset: 0;
    }
    .poster {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      filter: grayscale(0.4) brightness(0.8);
    }
    .poster.cover {
      object-fit: cover;
    }
    .paused {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      opacity: 0.7;
      pointer-events: none;
    }
    .paused ha-icon {
      --mdc-icon-size: 40px;
    }
    .wrap.active::after {
      content: '';
      position: absolute;
      inset: 0;
      pointer-events: none;
      box-shadow: inset 0 0 0 3px var(--error-color, #f44336);
      animation: glow 1.6s ease-in-out infinite;
    }
    @keyframes glow {
      50% {
        box-shadow: inset 0 0 0 3px rgba(244, 67, 54, 0.35);
      }
    }
    .top {
      position: absolute;
      top: 8px;
      left: 8px;
      right: 60px;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
      pointer-events: none;
    }
    .name {
      font-size: 15px;
      font-weight: 500;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
      margin-right: 2px;
    }
    .live {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      padding: 2px 8px;
      border-radius: 10px;
      background: rgba(211, 47, 47, 0.92);
    }
    .live i {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #fff;
      animation: pulse 1.6s infinite;
    }
    @keyframes pulse {
      50% {
        opacity: 0.3;
      }
    }
    .det {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 9px 2px 5px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      background: var(--error-color, #f44336);
      box-shadow: 0 0 0 2px var(--c);
    }
    .det ha-icon {
      --mdc-icon-size: 15px;
    }
    :host([grid]) .det {
      padding: 2px;
    }
    .mode {
      position: absolute;
      top: 8px;
      right: 8px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.06em;
      opacity: 0.75;
      text-shadow: 0 1px 2px #000;
      pointer-events: none;
    }
    .mode.warn {
      opacity: 1;
      padding: 1px 5px;
      border-radius: 4px;
      background: rgba(255, 152, 0, 0.9);
      color: #000;
      text-shadow: none;
    }
    .last {
      position: absolute;
      right: 8px;
      bottom: 8px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      padding: 2px 8px;
      border-radius: 10px;
      background: rgba(0, 0, 0, 0.5);
      pointer-events: none;
    }
    .last ha-icon {
      --mdc-icon-size: 14px;
    }
    .controls {
      position: absolute;
      left: 6px;
      bottom: 6px;
      display: flex;
      align-items: center;
      gap: 2px;
      opacity: 0.85;
      transition: opacity 0.2s;
    }
    .wrap:hover .controls {
      opacity: 1;
    }
    .controls button {
      border: none;
      background: none;
      color: #fff;
      cursor: pointer;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.9));
      font: inherit;
    }
    .controls button:hover {
      background: rgba(255, 255, 255, 0.15);
    }
    .controls ha-icon {
      --mdc-icon-size: 24px;
    }
    .q {
      position: relative;
    }
    .qbtn {
      width: auto !important;
      padding: 0 6px;
      font-size: 17px !important;
      font-weight: 600;
    }
    .qbtn:disabled {
      cursor: default;
      opacity: 0.8;
    }
    .qmenu {
      position: absolute;
      bottom: 38px;
      left: 0;
      display: flex;
      flex-direction: column;
      background: rgba(20, 20, 20, 0.92);
      border-radius: 8px;
      padding: 4px;
      gap: 2px;
    }
    .qmenu button {
      width: 48px;
      height: 30px;
      border-radius: 6px;
      font-weight: 600;
      filter: none;
    }
    .qmenu button.on {
      background: var(--primary-color, #03a9f4);
    }
  `;
}

if (!customElements.get('upc-live-view')) customElements.define('upc-live-view', UpcLiveView);
