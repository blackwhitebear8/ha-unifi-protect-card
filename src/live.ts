import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import type { HomeAssistant, LiveMode } from './types';

// ---------------------------------------------------------------------------
// Home Assistant native stream (uses HA's own WebRTC / HLS through ha-camera-stream)
// ---------------------------------------------------------------------------

let streamReady: Promise<boolean> | undefined;

/** ha-camera-stream is lazy loaded by HA; force-load it via the picture-entity card. */
function ensureCameraStream(hass: HomeAssistant, entity: string): Promise<boolean> {
  if (customElements.get('ha-camera-stream')) return Promise.resolve(true);
  if (!streamReady) {
    streamReady = (async () => {
      const loader = (window as any).loadCardHelpers as undefined | (() => Promise<any>);
      if (!loader) return false;
      try {
        const helpers = await loader();
        const el = await helpers.createCardElement({ type: 'picture-entity', entity, camera_view: 'live' });
        el.hass = hass;
        await Promise.race([
          customElements.whenDefined('ha-camera-stream'),
          new Promise((r) => setTimeout(r, 6000)),
        ]);
      } catch {
        /* ignore */
      }
      return !!customElements.get('ha-camera-stream');
    })();
  }
  return streamReady;
}

export class UpcHaLive extends LitElement {
  static properties = {
    hass: { attribute: false },
    entity: { attribute: false },
    fit: { attribute: false },
    _ready: { state: true },
  };

  hass?: HomeAssistant;
  entity?: string;
  fit: 'contain' | 'cover' = 'contain';
  private _ready: boolean | undefined;
  private _tick = 0;
  private _timer?: number;

  protected willUpdate(): void {
    if (this._ready === undefined && this.hass && this.entity) {
      this._ready = false;
      ensureCameraStream(this.hass, this.entity).then((ok) => {
        this._ready = ok;
        if (!ok) {
          this._timer = window.setInterval(() => {
            this._tick++;
            this.requestUpdate();
          }, 4000);
        }
      });
    }
  }

  protected shouldUpdate(changed: PropertyValues): boolean {
    // hass changes constantly; only re-render when our own camera state changed
    if (changed.size === 1 && changed.has('hass')) {
      const prev = changed.get('hass') as HomeAssistant | undefined;
      return !prev || !this.entity || prev.states[this.entity] !== this.hass?.states[this.entity];
    }
    return true;
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this._timer);
  }

  protected render() {
    const st = this.entity ? this.hass?.states[this.entity] : undefined;
    if (!st || this._ready === undefined) return nothing;
    if (this._ready) {
      return html`<ha-camera-stream
        class=${this.fit}
        .hass=${this.hass}
        .stateObj=${st}
        .muted=${true}
        .controls=${false}
        .allowExoPlayer=${true}
        fit-mode=${this.fit}
      ></ha-camera-stream>`;
    }
    // fallback: refreshing snapshots
    const pic = st.attributes.entity_picture as string | undefined;
    if (!pic) return nothing;
    return html`<img class=${this.fit} src=${`${pic}${pic.includes('?') ? '&' : '?'}_t=${this._tick}`} alt="" />`;
  }

  static styles = css`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      position: relative;
      overflow: hidden;
      background: #000;
      --video-max-height: 100%;
    }
    ha-camera-stream {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    img {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: contain;
    }
    .cover {
      object-fit: cover;
    }
  `;
}
if (!customElements.get('upc-ha-live')) customElements.define('upc-ha-live', UpcHaLive);

// ---------------------------------------------------------------------------
// go2rtc player: WebRTC first, MSE fallback (same websocket protocol as go2rtc's video-rtc.js)
// ---------------------------------------------------------------------------

const MSE_CODECS = [
  'avc1.640029', // H.264 high 4.1
  'avc1.64002A',
  'avc1.640033',
  'hvc1.1.6.L153.B0', // H.265 main 5.1
  'mp4a.40.2', // AAC LC
  'mp4a.40.5',
  'flac',
  'opus',
];

export type UrlResolver = () => Promise<string | undefined>;

export class UpcGo2rtc extends LitElement {
  static properties = {
    resolve: { attribute: false },
    modes: { attribute: false },
    fit: { attribute: false },
    _status: { state: true },
    _mode: { state: true },
  };

  resolve?: UrlResolver;
  modes: LiveMode[] = ['webrtc', 'mse'];
  fit: 'contain' | 'cover' = 'contain';
  private _status: 'connecting' | 'playing' | 'error' = 'connecting';
  private _mode?: LiveMode;
  private _ws?: WebSocket;
  private _pc?: RTCPeerConnection;
  private _ms?: MediaSource;
  private _retry?: number;
  private _watchdog?: number;
  private _gen = 0;
  private _io?: IntersectionObserver;
  private _visible = true;

  connectedCallback(): void {
    super.connectedCallback();
    this._io = new IntersectionObserver((e) => {
      const vis = e[0]?.isIntersecting ?? true;
      if (vis === this._visible) return;
      this._visible = vis;
      if (vis) this._start();
      else this._stop();
    });
    this._io.observe(this);
    document.addEventListener('visibilitychange', this._onVis);
    this.updateComplete.then(() => this._start());
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._io?.disconnect();
    document.removeEventListener('visibilitychange', this._onVis);
    this._stop();
  }

  private _onVis = () => {
    if (document.hidden) this._stop();
    else if (this._visible) this._start();
  };

  protected updated(changed: PropertyValues): void {
    if (changed.has('resolve') && changed.get('resolve') !== undefined) this._start();
  }

  private get _video(): HTMLVideoElement | null {
    return this.renderRoot.querySelector('video');
  }

  private _stop(): void {
    this._gen++;
    clearTimeout(this._retry);
    clearTimeout(this._watchdog);
    try {
      this._ws?.close();
    } catch {
      /* noop */
    }
    this._ws = undefined;
    this._pc?.close();
    this._pc = undefined;
    const v = this._video;
    if (v) {
      v.pause();
      v.srcObject = null;
      v.removeAttribute('src');
      v.load();
    }
    this._ms = undefined;
  }

  private async _start(modeIndex = 0): Promise<void> {
    this._stop();
    if (!this.isConnected || document.hidden || !this._visible) return;
    const gen = this._gen;
    const mode = this.modes[modeIndex];
    if (!mode) {
      this._status = 'error';
      this._retry = window.setTimeout(() => this._start(0), 10_000);
      return;
    }
    this._status = 'connecting';
    this._mode = mode;
    let url: string | undefined;
    try {
      url = await this.resolve?.();
    } catch {
      url = undefined;
    }
    if (gen !== this._gen) return;
    if (!url) {
      this._status = 'error';
      return;
    }
    await this.updateComplete;
    const ws = new WebSocket(url);
    ws.binaryType = 'arraybuffer';
    this._ws = ws;
    const next = () => {
      if (gen === this._gen) this._start(modeIndex + 1);
    };
    // give each mode a few seconds to start producing frames
    this._watchdog = window.setTimeout(() => {
      if (gen === this._gen && this._status !== 'playing') next();
    }, mode === 'webrtc' ? 7000 : 9000);
    ws.onclose = () => {
      if (gen !== this._gen) return;
      if (this._status === 'playing') this._retry = window.setTimeout(() => this._start(modeIndex), 2000);
      else next();
    };
    ws.onerror = () => undefined;
    ws.onopen = () => {
      if (mode === 'webrtc') this._webrtc(ws, gen, next);
      else this._mse(ws, gen, next);
    };
  }

  private _playing(gen: number): void {
    if (gen !== this._gen) return;
    this._status = 'playing';
    clearTimeout(this._watchdog);
  }

  private async _webrtc(ws: WebSocket, gen: number, fail: () => void): Promise<void> {
    if (!('RTCPeerConnection' in window)) return fail();
    const pc = new RTCPeerConnection({
      bundlePolicy: 'max-bundle',
      iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }],
    });
    this._pc = pc;
    const stream = new MediaStream();
    pc.addTransceiver('video', { direction: 'recvonly' });
    pc.addTransceiver('audio', { direction: 'recvonly' });
    pc.ontrack = (ev) => {
      stream.addTrack(ev.track);
      const v = this._video;
      if (v && v.srcObject !== stream) {
        v.srcObject = stream;
        v.play().catch(() => undefined);
      }
    };
    pc.onconnectionstatechange = () => {
      if (gen !== this._gen) return;
      if (pc.connectionState === 'failed') fail();
      if (pc.connectionState === 'disconnected') this._retry = window.setTimeout(() => this._start(0), 2000);
    };
    pc.onicecandidate = (ev) => {
      if (ev.candidate && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'webrtc/candidate', value: ev.candidate.candidate }));
      }
    };
    ws.onmessage = async (ev) => {
      if (typeof ev.data !== 'string') return;
      const msg = JSON.parse(ev.data);
      try {
        if (msg.type === 'webrtc/answer') await pc.setRemoteDescription({ type: 'answer', sdp: msg.value });
        else if (msg.type === 'webrtc/candidate' && msg.value) await pc.addIceCandidate({ candidate: msg.value, sdpMid: '0' });
        else if (msg.type === 'error') fail();
      } catch {
        /* ignore bad candidates */
      }
    };
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    if (gen !== this._gen) return;
    ws.send(JSON.stringify({ type: 'webrtc/offer', value: pc.localDescription?.sdp ?? offer.sdp }));
  }

  private _mse(ws: WebSocket, gen: number, fail: () => void): void {
    const MS: typeof MediaSource | undefined = (window as any).ManagedMediaSource ?? window.MediaSource;
    const v = this._video;
    if (!MS || !v) return fail();
    const ms = new MS();
    this._ms = ms;
    if ((window as any).ManagedMediaSource && MS === (window as any).ManagedMediaSource) {
      v.disableRemotePlayback = true;
      (v as any).srcObject = ms;
    } else {
      v.src = URL.createObjectURL(ms);
    }
    ms.addEventListener(
      'sourceopen',
      () => {
        if (gen !== this._gen) return;
        const codecs = MSE_CODECS.filter((c) => MS.isTypeSupported(`video/mp4; codecs="${c}"`)).join(',');
        ws.send(JSON.stringify({ type: 'mse', value: codecs }));
      },
      { once: true },
    );
    let sb: SourceBuffer | undefined;
    const queue: ArrayBuffer[] = [];
    const pump = () => {
      if (!sb || sb.updating || !queue.length) return;
      try {
        sb.appendBuffer(queue.shift()!);
      } catch {
        queue.length = 0;
      }
    };
    ws.onmessage = (ev) => {
      if (typeof ev.data === 'string') {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'mse') {
          try {
            sb = ms.addSourceBuffer(msg.value);
            sb.mode = 'segments';
            sb.addEventListener('updateend', () => {
              // stay close to the live edge and trim old data
              if (sb && !sb.updating && sb.buffered.length) {
                const end = sb.buffered.end(sb.buffered.length - 1);
                const start = sb.buffered.start(0);
                if (end - v.currentTime > 2) v.currentTime = end - 0.4;
                if (end - start > 20 && !sb.updating) {
                  try {
                    sb.remove(start, end - 10);
                    return;
                  } catch {
                    /* noop */
                  }
                }
              }
              pump();
            });
            v.play().catch(() => undefined);
          } catch {
            fail();
          }
        } else if (msg.type === 'error') fail();
        return;
      }
      queue.push(ev.data as ArrayBuffer);
      pump();
    };
  }

  protected render() {
    return html`<video
        class=${this.fit}
        autoplay
        muted
        playsinline
        @playing=${() => this._playing(this._gen)}
      ></video>
      ${this._status !== 'playing'
        ? html`<div class="status">
            ${this._status === 'error'
              ? html`<ha-icon icon="mdi:video-off-outline"></ha-icon>`
              : html`<div class="spin"></div>`}
            <span>${this._status === 'error' ? 'go2rtc' : this._mode?.toUpperCase()}</span>
          </div>`
        : html`<span class="badge">${this._mode?.toUpperCase()}</span>`}`;
  }

  static styles = css`
    :host {
      display: block;
      position: relative;
      width: 100%;
      height: 100%;
      background: #000;
      overflow: hidden;
    }
    video {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: contain;
    }
    video.cover {
      object-fit: cover;
    }
    .status {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: rgba(255, 255, 255, 0.7);
      font-size: 11px;
      letter-spacing: 0.05em;
    }
    .spin {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 3px solid rgba(255, 255, 255, 0.2);
      border-top-color: var(--primary-color, #03a9f4);
      animation: s 0.9s linear infinite;
    }
    @keyframes s {
      to {
        transform: rotate(360deg);
      }
    }
    .badge {
      position: absolute;
      right: 6px;
      bottom: 6px;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.06em;
      padding: 1px 5px;
      border-radius: 4px;
      background: rgba(0, 0, 0, 0.5);
      color: rgba(255, 255, 255, 0.75);
      pointer-events: none;
    }
  `;
}
if (!customElements.get('upc-go2rtc')) customElements.define('upc-go2rtc', UpcGo2rtc);
