import { LitElement, html, nothing, type PropertyValues } from 'lit';
import { ProtectApi, ProtectError } from './api';
import { ALL_KINDS, KIND_COLOR, KIND_ICON, getI18n, type I18n } from './i18n';
import { createLiveElement } from './live';
import { cardStyles } from './styles';
import { UpcThumb } from './thumb';
import type { UpcTimeline, TimelineRow } from './timeline';
import { addDays, dayKeyOf, dayKeyStr, formatDuration } from './time';
import type { CardConfig, EventKind, HomeAssistant, ProtectEvent, RecordingState } from './types';
import './timeline';
import './thumb';
import './editor';

const VERSION = '0.1.0';
const HOUR = 3_600_000;

type Media = 'live' | 'clip' | 'recording';
type Layout = 'viewer' | 'gallery' | 'timeline';

console.info(`%c UNIFI-PROTECT-CARD %c v${VERSION} `, 'color:#fff;background:#006fff;font-weight:700', 'color:#006fff');

export class UnifiProtectCard extends LitElement {
  static properties = {
    _config: { state: true },
    _media: { state: true },
    _layout: { state: true },
    _camera: { state: true },
    _event: { state: true },
    _rec: { state: true },
    _videoSrc: { state: true },
    _videoError: { state: true },
    _playhead: { state: true },
    _filters: { state: true },
    _galleryCam: { state: true },
    _ready: { state: true },
    _error: { state: true },
    _ver: { state: true },
    _camMenu: { state: true },
    _loadingOlder: { state: true },
    _endReached: { state: true },
    _width: { state: true },
    _dlProgress: { state: true },
    _recPaused: { state: true },
    _rate: { state: true },
  };

  private _hass?: HomeAssistant;
  private _config!: CardConfig;
  private _api = new ProtectApi();
  private _i18n: I18n = getI18n('en');

  private _media: Media = 'live';
  private _layout: Layout = 'viewer';
  private _camera = '';
  private _event?: ProtectEvent;
  private _navList: ProtectEvent[] = [];
  private _rec?: RecordingState;
  private _clipBase = 0;
  private _videoSrc?: string;
  private _videoError = false;
  private _playhead: number | null = null;
  private _filters = new Set<EventKind>();
  private _galleryCam = 'all';
  private _ready = false;
  private _error?: string;
  private _ver = 0;
  private _camMenu = false;
  private _loadingOlder = false;
  private _endReached = false;
  private _width = 0;
  private _dlProgress: number | null = null;
  private _recPaused = false;
  private _rate = 1;
  private _blobUrl?: string;
  private _abort?: AbortController;

  private _tlStart = Date.now() - 3 * HOUR;
  private _tlSpan = 3 * HOUR;
  private _initStarted = false;
  private _liveEls = new Map<string, HTMLElement & { hass?: HomeAssistant }>();
  private _refreshTimer?: number;
  private _playToken = 0;
  private _sentinelVisible = new Set<string>();
  private _io?: IntersectionObserver;
  private _ro?: ResizeObserver;

  // ---- Lovelace API -------------------------------------------------------

  static getConfigElement() {
    return document.createElement('unifi-protect-card-editor');
  }

  static getStubConfig(hass: HomeAssistant): Partial<CardConfig> {
    const cams = Object.values(hass.entities ?? {})
      .filter((e) => e.platform === 'unifiprotect' && e.entity_id.startsWith('camera.') && !e.hidden)
      .map((e) => e.entity_id)
      .filter((id) => !/package|insecure|_medium|_low/.test(id));
    return { cameras: cams.slice(0, 4) };
  }

  setConfig(config: CardConfig): void {
    if (!config || !Array.isArray(config.cameras)) {
      throw new Error('cameras: list of camera entities is required');
    }
    const prevCams = JSON.stringify(this._config?.cameras);
    this._config = {
      view: 'live',
      show_carousel: true,
      show_timeline: true,
      timeline_hours: 3,
      recording_window: 10,
      clip_padding: 3,
      max_days: 30,
      refresh_interval: 30,
      aspect_ratio: '16:9',
      ...config,
    };
    this._tlSpan = (this._config.timeline_hours ?? 3) * HOUR;
    this._tlStart = Date.now() - this._tlSpan * 0.9;
    this._filters = new Set((config.default_filters ?? []) as EventKind[]);
    const v = this._config.view;
    this._layout = v === 'gallery' ? 'gallery' : v === 'timeline' ? 'timeline' : 'viewer';
    const first = config.cameras[0];
    this._camera = typeof first === 'string' ? first : first?.entity ?? '';
    if (prevCams !== undefined && prevCams !== JSON.stringify(config.cameras)) {
      // cameras changed in the editor: rediscover
      this._initStarted = false;
      this._ready = false;
      this._api = new ProtectApi();
      this._liveEls.clear();
      if (this._hass) this.hass = this._hass;
    }
  }

  getCardSize(): number {
    return 9;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: 'auto' };
  }

  set hass(hass: HomeAssistant) {
    const first = !this._hass;
    this._hass = hass;
    this._api.hass = hass;
    UpcThumb.signer = (p) => this._api.sign(p);
    const lang = hass.locale?.language ?? hass.language;
    if (first || lang !== this._i18n.lang) {
      this._i18n = getI18n(lang);
      this.requestUpdate();
    }
    for (const el of this._liveEls.values()) el.hass = hass;
    if (!this._initStarted && this._config) this._init();
  }

  get hass(): HomeAssistant | undefined {
    return this._hass;
  }

  // ---- lifecycle ----------------------------------------------------------

  connectedCallback(): void {
    super.connectedCallback();
    this._startRefresh();
    this._ro = new ResizeObserver((e) => {
      const w = e[0]?.contentRect.width;
      if (w && Math.abs(w - this._width) > 2) this._width = w;
    });
    this._ro.observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this._refreshTimer);
    this._io?.disconnect();
    this._io = undefined;
    this._ro?.disconnect();
    this._abort?.abort();
  }

  private _startRefresh(): void {
    clearInterval(this._refreshTimer);
    const sec = this._config?.refresh_interval ?? 30;
    if (sec <= 0) return;
    this._refreshTimer = window.setInterval(async () => {
      if (!this._ready || document.hidden) return;
      await this._api.refreshToday();
      this._ver++;
    }, sec * 1000);
  }

  private async _init(): Promise<void> {
    if (!this._hass || !this._config) return;
    this._initStarted = true;
    this._error = undefined;
    if (!this._config.cameras.length) {
      this._error = this._i18n.no_cameras;
      return;
    }
    this._ensureLive(this._camera);
    try {
      await this._api.discover(this._config.cameras);
      this._ready = true;
      await this._api.loadDayAll(this._api.todayKey());
      this._ver++;
      await this._api.loadOlder();
      this._ver++;
    } catch (err: any) {
      this._error = err instanceof ProtectError ? err.message : String(err?.message ?? err);
    }
    this._startRefresh();
  }

  private async _ensureLive(entity: string): Promise<void> {
    if (!entity || !this._hass || this._liveEls.has(entity)) return;
    const el = await createLiveElement(this._hass, entity, this._config.aspect_ratio ?? '16:9');
    this._liveEls.set(entity, el);
    this.requestUpdate();
  }

  protected updated(changed: PropertyValues): void {
    this._observeSentinels();
    if (changed.has('_event') && this._event) {
      const el = this.renderRoot.querySelector(`.carousel [data-id="${this._event.id}"]`) as HTMLElement | null;
      el?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    }
  }

  private _observeSentinels(): void {
    if (!this._io) {
      this._io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const id = (e.target as HTMLElement).dataset.sentinel!;
            if (e.isIntersecting) {
              this._sentinelVisible.add(id);
              this._loadOlder();
            } else this._sentinelVisible.delete(id);
          }
        },
        { rootMargin: '200px' },
      );
    }
    this._io.disconnect();
    this._sentinelVisible.clear();
    this.renderRoot.querySelectorAll('[data-sentinel]').forEach((el) => this._io!.observe(el));
  }

  private async _loadOlder(): Promise<void> {
    if (this._loadingOlder || this._endReached || !this._ready) return;
    this._loadingOlder = true;
    try {
      const day = await this._api.loadOlder();
      const today = this._api.todayKey();
      const limit = addDays(today, -(this._config.max_days ?? 30));
      if (dayKeyStr(day) <= dayKeyStr(limit)) this._endReached = true;
      this._ver++;
    } finally {
      this._loadingOlder = false;
    }
    await this.updateComplete;
    if (this._sentinelVisible.size && !this._endReached) setTimeout(() => this._loadOlder(), 50);
  }

  // ---- data helpers -------------------------------------------------------

  private _passesFilter = (e: ProtectEvent): boolean =>
    this._filters.size === 0 || e.kinds.some((k) => this._filters.has(k));

  private _cameraEvents(entity: string): ProtectEvent[] {
    return this._api.sortedEvents((e) => e.camera === entity && this._passesFilter(e));
  }

  private _galleryEvents(): ProtectEvent[] {
    return this._api.sortedEvents(
      (e) => (this._galleryCam === 'all' || e.camera === this._galleryCam) && this._passesFilter(e),
    );
  }

  private _camName(entity: string): string {
    return this._api.camera(entity)?.name ?? this._hass?.states[entity]?.attributes.friendly_name ?? entity;
  }

  private _fmt(ms: number, opts: Intl.DateTimeFormatOptions): string {
    const tz = this._hass?.locale?.time_zone === 'server' ? this._hass.config.time_zone : undefined;
    return new Intl.DateTimeFormat(this._i18n.lang, { ...opts, timeZone: tz }).format(ms);
  }

  private _time(ms: number, seconds = false): string {
    return this._fmt(ms, { hour: '2-digit', minute: '2-digit', ...(seconds ? { second: '2-digit' } : {}), hourCycle: 'h23' });
  }

  private _dayLabel(ms: number): string {
    const tz = this._api.tz;
    const k = dayKeyStr(dayKeyOf(ms, tz));
    const today = this._api.todayKey();
    if (k === dayKeyStr(today)) return this._i18n.today;
    if (k === dayKeyStr(addDays(today, -1))) return this._i18n.yesterday;
    return this._fmt(ms, { weekday: 'long', day: 'numeric', month: 'long' });
  }

  // ---- actions ------------------------------------------------------------

  private _setCamera(entity: string): void {
    this._camMenu = false;
    if (entity === this._camera && this._media === 'live') return;
    this._camera = entity;
    this._ensureLive(entity);
    this._goLive();
  }

  private _goLive(): void {
    this._playToken++;
    this._releaseBlob();
    this._media = 'live';
    if (this._layout === 'gallery') this._layout = 'viewer';
    this._event = undefined;
    this._rec = undefined;
    this._videoSrc = undefined;
    this._videoError = false;
    this._playhead = null;
    this._ensureLive(this._camera);
    this._timeline()?.reveal(Date.now());
  }

  private _timeline(): UpcTimeline | null {
    return this.renderRoot?.querySelector('upc-timeline') as UpcTimeline | null;
  }

  private _releaseBlob(): void {
    this._abort?.abort();
    this._abort = undefined;
    if (this._blobUrl) URL.revokeObjectURL(this._blobUrl);
    this._blobUrl = undefined;
    this._dlProgress = null;
  }

  /**
   * HA proxies Protect video without HTTP Range support, so browsers cannot seek
   * in a streamed clip. Short clips are therefore downloaded into a Blob first,
   * which makes the native scrubber fully functional (like Frigate).
   */
  private async _loadClip(url: string, token: number): Promise<void> {
    const ctrl = new AbortController();
    this._abort = ctrl;
    this._dlProgress = 0;
    const res = await fetch(url, { signal: ctrl.signal, credentials: 'same-origin' });
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
    const total = parseInt(res.headers.get('Content-Length') ?? '0', 10);
    const reader = res.body.getReader();
    const chunks: BlobPart[] = [];
    let received = 0;
    let lastPaint = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value as Uint8Array<ArrayBuffer>);
      received += value.length;
      if (token !== this._playToken) {
        ctrl.abort();
        return;
      }
      const now = performance.now();
      if (total && now - lastPaint > 100) {
        this._dlProgress = received / total;
        lastPaint = now;
      }
    }
    if (token !== this._playToken) return;
    this._blobUrl = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
    this._dlProgress = null;
    this._videoSrc = this._blobUrl;
  }

  private async _playEvent(ev: ProtectEvent, navList?: ProtectEvent[]): Promise<void> {
    const cam = this._api.camera(ev.camera);
    if (!cam) return;
    const token = ++this._playToken;
    this._releaseBlob();
    this._navList = navList ?? this._cameraEvents(ev.camera);
    this._camera = ev.camera;
    this._event = ev;
    this._rec = undefined;
    this._media = 'clip';
    if (this._layout === 'gallery') this._layout = 'viewer';
    this._videoError = false;
    this._videoSrc = undefined;
    const pad = (this._config.clip_padding ?? 3) * 1000;
    this._clipBase = ev.start - pad;
    this._playhead = ev.start;
    const path = this._api.videoPath(cam, ev.start - pad, ev.end + pad);
    await this.updateComplete;
    this._timeline()?.reveal(ev.start);
    if (!path) return;
    try {
      const url = await this._api.sign(path, 3600);
      if (token !== this._playToken) return;
      const maxBlob = (this._config.clip_download_limit ?? 300) * 1000;
      if (ev.end - ev.start + 2 * pad <= maxBlob) await this._loadClip(url, token);
      else this._videoSrc = url;
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      if (token === this._playToken) {
        this._dlProgress = null;
        this._videoError = true;
      }
    }
  }

  private async _playRecording(entity: string, t: number): Promise<void> {
    const cam = this._api.camera(entity);
    if (!cam) return;
    const now = Date.now();
    const video = this.renderRoot.querySelector('video');
    // only seek locally if the browser can actually seek there (it can't without Range support)
    if (this._media === 'recording' && this._rec?.camera === entity && video && !this._videoError) {
      const pos = (t - this._rec.segStart) / 1000;
      for (let i = 0; i < video.seekable.length; i++) {
        if (pos >= video.seekable.start(i) && pos <= video.seekable.end(i) && video.seekable.end(i) > 0) {
          video.currentTime = pos;
          this._playhead = t;
          return;
        }
      }
    }
    const segEnd = Math.min(t + (this._config.recording_window ?? 10) * 60_000, now - 3000);
    if (segEnd - t < 5000) {
      this._camera = entity;
      this._goLive();
      return;
    }
    const token = ++this._playToken;
    this._releaseBlob();
    this._camera = entity;
    this._event = undefined;
    this._media = 'recording';
    if (this._layout === 'gallery') this._layout = 'viewer';
    this._rec = { camera: entity, segStart: t, segEnd, seekTo: 0 };
    this._clipBase = t;
    this._playhead = t;
    this._videoError = false;
    this._videoSrc = undefined;
    this._recPaused = false;
    const path = this._api.videoPath(cam, t, segEnd);
    if (!path) return;
    try {
      const url = await this._api.sign(path, 3600);
      if (token === this._playToken) this._videoSrc = url;
    } catch {
      if (token === this._playToken) this._videoError = true;
    }
  }

  private _recJump(deltaSec: number): void {
    if (!this._rec) return;
    const t = Math.min(Date.now() - 6000, (this._playhead ?? this._rec.segStart) + deltaSec * 1000);
    this._playRecording(this._rec.camera, t);
  }

  private _recTogglePlay(): void {
    const v = this.renderRoot.querySelector('video');
    if (!v) return;
    if (v.paused) v.play().catch(() => undefined);
    else v.pause();
  }

  private _recCycleRate(): void {
    const rates = [1, 2, 4, 8];
    this._rate = rates[(rates.indexOf(this._rate) + 1) % rates.length];
    const v = this.renderRoot.querySelector('video');
    if (v) v.playbackRate = this._rate;
  }

  private _recScrub(e: Event): void {
    if (!this._rec) return;
    const frac = parseFloat((e.target as HTMLInputElement).value) / 1000;
    this._playRecording(this._rec.camera, this._rec.segStart + frac * (this._rec.segEnd - this._rec.segStart));
  }

  private _onTimeUpdate(e: Event): void {
    const v = e.target as HTMLVideoElement;
    const ph = this._clipBase + v.currentTime * 1000;
    if (this._playhead == null || Math.abs(ph - this._playhead) > 400) {
      this._playhead = ph;
      if (this._media === 'recording') this._timeline()?.reveal(ph);
    }
  }

  private _onEnded(): void {
    if (this._media === 'recording' && this._rec) {
      const next = this._rec.segEnd;
      if (next < Date.now() - 10_000) this._playRecording(this._rec.camera, next);
      else this._goLive();
    }
  }

  private _step(dir: -1 | 1): void {
    if (!this._event) return;
    const list = this._navList.length ? this._navList : this._cameraEvents(this._camera);
    const i = list.findIndex((e) => e.id === this._event!.id);
    const next = list[i + dir];
    if (next) this._playEvent(next, list);
  }

  private _toggleFilter(k: EventKind): void {
    const f = new Set(this._filters);
    if (f.has(k)) f.delete(k);
    else f.add(k);
    this._filters = f;
  }

  private _onRangeChanged(e: CustomEvent): void {
    this._tlStart = e.detail.start;
    this._tlSpan = e.detail.span;
    if (e.detail.span > 3 * 24 * HOUR) return;
    const cams = this._layout === 'timeline' ? this._api.cameras : this._api.cameras.filter((c) => c.entity === this._camera);
    this._api.ensureRange(e.detail.start, e.detail.end, cams).then((loaded) => {
      if (loaded) this._ver++;
    });
  }

  private _previewFn = async (entity: string, t: number): Promise<string | undefined> => {
    const cam = this._api.camera(entity);
    if (!cam) return undefined;
    const path = this._api.snapshotPath(cam, t, 360);
    return path ? this._api.sign(path, 300) : undefined;
  };

  private _toggleFullscreen(): void {
    const doc = document as any;
    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      (doc.exitFullscreen ?? doc.webkitExitFullscreen)?.call(doc);
      return;
    }
    const el = this as any;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => undefined);
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else (this.renderRoot.querySelector('video') as any)?.webkitEnterFullscreen?.();
  }

  private _downloadName(): string {
    const cam = this._camName(this._camera).replace(/[^\w-]+/g, '_');
    const t = this._media === 'clip' ? this._event?.start : this._rec?.segStart;
    const d = t ? new Date(t).toISOString().slice(0, 19).replace(/[:T]/g, '-') : 'clip';
    return `${cam}_${d}.mp4`;
  }

  // ---- render -------------------------------------------------------------

  private _aspect(): string {
    const [w, h] = (this._config.aspect_ratio ?? '16:9').split(/[:/x]/).map((n) => parseFloat(n));
    return w && h ? `${w} / ${h}` : '16 / 9';
  }

  protected render() {
    if (!this._config) return nothing;
    const t = this._i18n;
    if (this._error && !this._ready) {
      return html`<ha-card><div class="error"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${this._error}</div></ha-card>`;
    }
    const layout = this._layout;
    return html`
      <ha-card class="layout-${layout}" style="--upc-aspect:${this._aspect()}">
        ${layout === 'gallery' ? html`${this._renderMenu(true)}${this._renderGallery()}` : html`
          <div class="media">
            ${this._renderMedia()}
            ${this._renderMenu(false)}
          </div>
          ${layout === 'viewer' && this._config.show_carousel ? this._renderCarousel() : nothing}
          ${this._config.show_timeline || layout === 'timeline' ? this._renderTimeline(layout === 'timeline') : nothing}
        `}
        ${this._error && this._ready ? html`<div class="warn">${this._error}</div>` : nothing}
        ${!this._ready && !this._error ? html`<div class="loading-bar"></div>` : nothing}
      </ha-card>
    `;
  }

  private _renderMenu(isStatic: boolean) {
    const t = this._i18n;
    const cams = this._config.cameras.map((c) => (typeof c === 'string' ? c : c.entity));
    const canDownload = (this._media === 'clip' || this._media === 'recording') && this._videoSrc && this._layout !== 'gallery';
    const btn = (icon: string, title: string, active: boolean, onClick: () => void) =>
      html`<button class="mbtn ${active ? 'active' : ''}" title=${title} @click=${onClick}><ha-icon icon=${icon}></ha-icon></button>`;
    return html`
      <div class="menu ${isStatic ? 'static' : 'overlay'}">
        <div class="cam-select">
          <button class="cam-btn" @click=${() => (this._camMenu = !this._camMenu)} ?disabled=${cams.length < 2}>
            <ha-icon icon="mdi:cctv"></ha-icon>
            <span>${this._config.title ?? this._camName(this._camera)}</span>
            ${cams.length > 1 ? html`<ha-icon class="chev" icon="mdi:chevron-down"></ha-icon>` : nothing}
          </button>
          ${this._camMenu
            ? html`<div class="cam-menu">
                ${cams.map(
                  (c) => html`<button class=${c === this._camera ? 'active' : ''} @click=${() => this._setCamera(c)}>
                    <i style="background:${this._api.camera(c)?.color ?? '#888'}"></i>${this._camName(c)}
                  </button>`,
                )}
              </div>`
            : nothing}
        </div>
        <div class="spacer"></div>
        ${this._media !== 'live' || this._layout === 'gallery'
          ? nothing
          : html`<span class="live-badge"><i></i>LIVE</span>`}
        ${btn('mdi:cctv', t.live, this._media === 'live' && this._layout === 'viewer', () => {
          this._layout = 'viewer';
          this._goLive();
        })}
        ${btn('mdi:filmstrip-box-multiple', t.events, this._layout === 'gallery', () => {
          this._layout = this._layout === 'gallery' ? 'viewer' : 'gallery';
          if (this._layout === 'gallery' && this._galleryCam !== 'all') this._galleryCam = this._camera;
        })}
        ${btn('mdi:chart-gantt', t.timeline, this._layout === 'timeline', () => {
          this._layout = this._layout === 'timeline' ? 'viewer' : 'timeline';
        })}
        ${canDownload
          ? html`<a class="mbtn" title=${t.download} href=${this._videoSrc!} download=${this._downloadName()} target="_blank" rel="noopener"
              ><ha-icon icon="mdi:download"></ha-icon
            ></a>`
          : nothing}
        ${btn('mdi:fullscreen', t.fullscreen, false, () => this._toggleFullscreen())}
      </div>
    `;
  }

  private _renderMedia() {
    const t = this._i18n;
    if (this._media === 'live') {
      const el = this._liveEls.get(this._camera);
      const cams = this._config.cameras.map((c) => (typeof c === 'string' ? c : c.entity));
      const idx = cams.indexOf(this._camera);
      return html`<div class="live">${el ?? html`<div class="spinner"></div>`}</div>
        ${cams.length > 1
          ? html`<button class="nav prev" title=${t.previous} @click=${() => this._setCamera(cams[(idx - 1 + cams.length) % cams.length])}>
                <ha-icon icon="mdi:chevron-left"></ha-icon></button
              ><button class="nav next" title=${t.next} @click=${() => this._setCamera(cams[(idx + 1) % cams.length])}>
                <ha-icon icon="mdi:chevron-right"></ha-icon>
              </button>`
          : nothing}`;
    }

    const ev = this._event;
    const list = this._navList;
    const i = ev ? list.findIndex((e) => e.id === ev.id) : -1;
    const startMs = this._media === 'clip' ? ev?.start : this._rec?.segStart;
    return html`
      ${this._videoSrc && !this._videoError
        ? html`<video
            src=${this._videoSrc}
            autoplay
            muted
            playsinline
            ?controls=${this._media === 'clip'}
            @timeupdate=${this._onTimeUpdate}
            @ended=${this._onEnded}
            @play=${() => (this._recPaused = false)}
            @pause=${() => (this._recPaused = true)}
            @loadedmetadata=${(e: Event) => {
              if (this._media === 'recording') (e.target as HTMLVideoElement).playbackRate = this._rate;
            }}
            @click=${() => this._media === 'recording' && this._recTogglePlay()}
            @error=${() => (this._videoError = true)}
          ></video>`
        : this._videoError
          ? html`<div class="msg"><ha-icon icon="mdi:video-off-outline"></ha-icon>${t.no_recording}</div>`
          : html`<div class="spinner"></div>
              ${this._dlProgress != null && this._dlProgress > 0
                ? html`<div class="dl"><div style="width:${Math.round(this._dlProgress * 100)}%"></div></div>`
                : nothing}`}
      ${this._media === 'recording' && this._rec ? this._renderRecControls() : nothing}
      ${this._media === 'clip' && ev
        ? html`
            ${i > 0 ? html`<button class="nav prev" title=${t.previous} @click=${() => this._step(-1)}><ha-icon icon="mdi:chevron-left"></ha-icon></button>` : nothing}
            ${i >= 0 && i < list.length - 1 ? html`<button class="nav next" title=${t.next} @click=${() => this._step(1)}><ha-icon icon="mdi:chevron-right"></ha-icon></button>` : nothing}
          `
        : nothing}
      <div class="info ${this._media}">
        <span class="dot" style="background:${this._api.camera(this._camera)?.color}"></span>
        ${this._camName(this._camera)}
        ${startMs ? html` · ${this._dayLabel(startMs)} ${this._time(this._playhead ?? startMs, true)}` : nothing}
        ${this._media === 'clip' && ev
          ? html`${ev.kinds
              .filter((k) => k !== 'motion' || ev.kinds.length === 1)
              .map((k) => html`<span class="kchip" style="--c:${KIND_COLOR[k]}"><ha-icon icon=${KIND_ICON[k]}></ha-icon>${this._i18n.kind[k]}</span>`)}
              ${ev.detail && (ev.kinds.includes('vehicle') || ev.kinds.includes('audio')) ? html`<span class="detail">${ev.detail}</span>` : nothing}`
          : html`<span class="kchip rec"><ha-icon icon="mdi:record-rec"></ha-icon>${t.recording}</span>`}
      </div>
    `;
  }

  private _renderRecControls() {
    const t = this._i18n;
    const rec = this._rec!;
    const len = rec.segEnd - rec.segStart;
    const pos = this._playhead != null ? Math.min(1, Math.max(0, (this._playhead - rec.segStart) / len)) : 0;
    return html`
      <div class="rec-controls" @pointerdown=${(e: Event) => e.stopPropagation()}>
        <button title=${this._recPaused ? 'Play' : 'Pause'} @click=${this._recTogglePlay}>
          <ha-icon icon=${this._recPaused ? 'mdi:play' : 'mdi:pause'}></ha-icon>
        </button>
        <button title="-30s" @click=${() => this._recJump(-30)}><ha-icon icon="mdi:rewind-30"></ha-icon></button>
        <button title="+30s" @click=${() => this._recJump(30)}><ha-icon icon="mdi:fast-forward-30"></ha-icon></button>
        <span class="rc-time">${this._time(rec.segStart)}</span>
        <input
          type="range"
          min="0"
          max="1000"
          .value=${String(Math.round(pos * 1000))}
          @change=${this._recScrub}
          aria-label=${t.recording}
        />
        <span class="rc-time">${this._time(rec.segEnd)}</span>
        <button class="rate" title="Speed" @click=${this._recCycleRate}>${this._rate}×</button>
      </div>
    `;
  }

  private _renderCarousel() {
    const t = this._i18n;
    const cam = this._api.camera(this._camera);
    const events = this._cameraEvents(this._camera);
    return html`
      <div class="carousel" @wheel=${(e: WheelEvent) => {
        const el = e.currentTarget as HTMLElement;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          el.scrollLeft += e.deltaY;
          e.preventDefault();
        }
      }}>
        ${this._ready && cam && !cam.protectId ? html`<div class="empty">${t.not_mapped}</div>` : nothing}
        ${events.map((ev) => this._renderTile(ev, events, true))}
        ${this._ready && !events.length && !this._loadingOlder && cam?.protectId ? html`<div class="empty">${t.no_events}</div>` : nothing}
        ${!this._endReached ? html`<div class="sentinel h" data-sentinel="carousel">${this._loadingOlder ? html`<div class="spinner small"></div>` : nothing}</div>` : nothing}
      </div>
    `;
  }

  private _renderTile(ev: ProtectEvent, list: ProtectEvent[], compact: boolean, showCam = false) {
    const sel = this._event?.id === ev.id;
    const kinds = ev.kinds.filter((k) => k !== 'motion' || ev.kinds.length === 1);
    return html`
      <div class="tile ${sel ? 'sel' : ''} ${compact ? 'compact' : ''}" data-id=${ev.id} @click=${() => this._playEvent(ev, list)}>
        <upc-thumb .path=${ev.thumb}></upc-thumb>
        <div class="tile-top">
          <span class="kinds">
            ${kinds.map((k) => html`<span class="kicon" style="--c:${KIND_COLOR[k]}" title=${this._i18n.kind[k]}><ha-icon icon=${KIND_ICON[k]}></ha-icon></span>`)}
          </span>
        </div>
        <div class="tile-bottom">
          <span class="time">${compact ? this._time(ev.start) : this._time(ev.start, true)}</span>
          ${showCam ? html`<span class="cam"><i style="background:${this._api.camera(ev.camera)?.color}"></i>${this._camName(ev.camera)}</span>` : nothing}
          <span class="dur">${formatDuration(ev.end - ev.start)}</span>
        </div>
      </div>
    `;
  }

  private _renderFilters() {
    const t = this._i18n;
    const present = new Set<EventKind>();
    for (const e of this._api.events.values()) e.kinds.forEach((k) => present.add(k));
    const kinds = ALL_KINDS.filter((k) => present.has(k) || this._filters.has(k));
    const cams = this._config.cameras.map((c) => (typeof c === 'string' ? c : c.entity));
    return html`
      <div class="filters">
        ${cams.length > 1
          ? html`<div class="chips">
              <button class="chip ${this._galleryCam === 'all' ? 'on' : ''}" @click=${() => (this._galleryCam = 'all')}>
                <ha-icon icon="mdi:cctv"></ha-icon>${t.all_cameras}
              </button>
              ${cams.map(
                (c) => html`<button class="chip ${this._galleryCam === c ? 'on' : ''}" @click=${() => (this._galleryCam = c)}>
                  <i style="background:${this._api.camera(c)?.color}"></i>${this._camName(c)}
                </button>`,
              )}
            </div>`
          : nothing}
        <div class="chips">
          ${kinds.map(
            (k) => html`<button class="chip kind ${this._filters.has(k) ? 'on' : ''}" style="--c:${KIND_COLOR[k]}" @click=${() => this._toggleFilter(k)}>
              <ha-icon icon=${KIND_ICON[k]}></ha-icon>${t.kind[k]}
            </button>`,
          )}
        </div>
      </div>
    `;
  }

  private _renderGallery() {
    const t = this._i18n;
    const events = this._galleryEvents();
    const groups: { label: string; items: ProtectEvent[] }[] = [];
    let lastKey = '';
    for (const ev of events) {
      const key = dayKeyStr(dayKeyOf(ev.start, this._api.tz));
      if (key !== lastKey) {
        groups.push({ label: this._dayLabel(ev.start), items: [] });
        lastKey = key;
      }
      groups[groups.length - 1].items.push(ev);
    }
    const [aw, ah] = this._aspect().split('/').map((n) => parseFloat(n));
    const h = this._width ? Math.max(420, (this._width * ah) / aw + 150) : 520;
    const showCam = this._galleryCam === 'all' && this._config.cameras.length > 1;
    const truncated = this._api.truncatedDays.size > 0;
    return html`
      <div class="gallery" style="height:${h}px">
        ${this._renderFilters()}
        ${truncated ? html`<div class="warn small">${t.truncated}</div>` : nothing}
        ${groups.map(
          (g) => html`
            <div class="day-head">${g.label}<span>${g.items.length}</span></div>
            <div class="grid">${g.items.map((ev) => this._renderTile(ev, events, false, showCam))}</div>
          `,
        )}
        ${this._ready && !events.length && !this._loadingOlder ? html`<div class="empty big">${t.no_events}</div>` : nothing}
        ${this._endReached
          ? html`<div class="end">${t.end_reached}</div>`
          : html`<div class="sentinel" data-sentinel="gallery">
              ${this._loadingOlder || !this._ready ? html`<div class="spinner small"></div>` : html`<button class="more" @click=${() => this._loadOlder()}>${t.load_more}</button>`}
            </div>`}
      </div>
    `;
  }

  private _renderTimeline(full: boolean) {
    const rows: TimelineRow[] = (full ? this._api.cameras : this._api.cameras.filter((c) => c.entity === this._camera)).map((c) => ({
      id: c.entity,
      name: c.name,
      color: c.color,
    }));
    if (!rows.length) {
      rows.push({ id: this._camera, name: this._camName(this._camera), color: '#888' });
    }
    const ids = new Set(rows.map((r) => r.id));
    const events = this._api.sortedEvents((e) => ids.has(e.camera) && this._passesFilter(e));
    return html`
      <upc-timeline
        class=${full ? 'full' : 'mini'}
        .rows=${rows}
        .events=${events}
        .start=${this._tlStart}
        .span=${this._tlSpan}
        .playhead=${this._playhead}
        .selected=${this._event?.id ?? null}
        .tz=${this._hass?.locale?.time_zone === 'server' ? this._hass.config.time_zone : undefined}
        .i18n=${this._i18n}
        .previewFn=${this._previewFn}
        ?compact=${!full}
        @range-changed=${this._onRangeChanged}
        @event-click=${(e: CustomEvent) => this._playEvent(e.detail.event, events)}
        @seek=${(e: CustomEvent) => this._playRecording(e.detail.camera, e.detail.time)}
      ></upc-timeline>
    `;
  }

  static styles = cardStyles;
}

if (!customElements.get('unifi-protect-card')) customElements.define('unifi-protect-card', UnifiProtectCard);

(window as any).customCards = (window as any).customCards || [];
(window as any).customCards.push({
  type: 'unifi-protect-card',
  name: 'UniFi Protect Card',
  description: 'Browse UniFi Protect events, recordings and timeline (Frigate-card style).',
  preview: false,
  documentationURL: 'https://github.com/your-github/unifi-protect-card',
});
