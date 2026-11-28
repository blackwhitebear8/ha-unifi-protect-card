import { LitElement, css, html } from 'lit';

type Signer = (path: string) => Promise<string>;

const MAX_PARALLEL = 6;
const SLOT_TIMEOUT = 15_000;

/**
 * Lazily signed thumbnail. Only loads once visible, and all thumbnails share a
 * small queue so we never hammer Home Assistant / Protect with dozens of
 * parallel image requests (snapshot-at-time requests are expensive on Protect).
 * Elements that scroll away before their turn are dropped from the queue.
 */
export class UpcThumb extends LitElement {
  static signer?: Signer;
  private static _io?: IntersectionObserver;
  private static _queue: UpcThumb[] = [];
  private static _active = 0;
  private static _loaded = new Map<string, string>(); // path -> signed url (already in browser cache)

  static properties = {
    path: { attribute: false },
    _src: { state: true },
    _failed: { state: true },
  };

  path?: string | null;
  private _src?: string;
  private _failed = false;
  private _visible = false;
  private _queued = false;
  private _holdingSlot = false;
  private _loadedFor?: string | null;
  private _slotTimer?: number;

  private static io(): IntersectionObserver {
    if (!this._io) {
      this._io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const el = e.target as UpcThumb;
            el._visible = e.isIntersecting;
            if (e.isIntersecting) el._request();
            else el._dequeue();
          }
        },
        { rootMargin: '150px' },
      );
    }
    return this._io;
  }

  private static pump(): void {
    while (this._active < MAX_PARALLEL && this._queue.length) {
      const el = this._queue.shift()!;
      el._queued = false;
      if (!el.isConnected || !el._visible) continue;
      el._start();
    }
  }

  connectedCallback(): void {
    super.connectedCallback();
    UpcThumb.io().observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    UpcThumb.io().unobserve(this);
    this._dequeue();
    this._release();
  }

  protected updated(changed: Map<string, unknown>): void {
    if (changed.has('path') && this.path !== this._loadedFor) {
      this._release();
      this._src = undefined;
      this._failed = false;
      this._loadedFor = undefined;
      if (this._visible) this._request();
    }
  }

  private _request(): void {
    if (!this.path || this._loadedFor === this.path || this._queued || this._holdingSlot) return;
    const cached = UpcThumb._loaded.get(this.path);
    if (cached) {
      this._loadedFor = this.path;
      this._src = cached;
      return;
    }
    this._queued = true;
    UpcThumb._queue.push(this);
    UpcThumb.pump();
  }

  private _dequeue(): void {
    if (!this._queued) return;
    const q = UpcThumb._queue;
    const i = q.indexOf(this);
    if (i >= 0) q.splice(i, 1);
    this._queued = false;
  }

  private async _start(): Promise<void> {
    if (!this.path || !UpcThumb.signer) return;
    const path = this.path;
    this._loadedFor = path;
    this._holdingSlot = true;
    UpcThumb._active++;
    this._slotTimer = window.setTimeout(() => this._release(), SLOT_TIMEOUT);
    try {
      const url = await UpcThumb.signer(path);
      if (this.path === path) this._src = url;
      else this._release();
    } catch {
      this._failed = true;
      this._release();
    }
  }

  private _release(): void {
    clearTimeout(this._slotTimer);
    if (!this._holdingSlot) return;
    this._holdingSlot = false;
    UpcThumb._active = Math.max(0, UpcThumb._active - 1);
    UpcThumb.pump();
  }

  private _onLoad(): void {
    if (this.path && this._src) UpcThumb._loaded.set(this.path, this._src);
    this._release();
  }

  private _onError(): void {
    this._failed = true;
    this._release();
  }

  protected render() {
    if (this._failed || !this.path) return html`<div class="ph"><ha-icon icon="mdi:image-off-outline"></ha-icon></div>`;
    if (!this._src) return html`<div class="ph loading"></div>`;
    return html`<img src=${this._src} alt="" draggable="false" decoding="async" @load=${this._onLoad} @error=${this._onError} />`;
  }

  static styles = css`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      background: rgba(127, 127, 127, 0.15);
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .ph {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--secondary-text-color);
    }
    .ph.loading {
      background: linear-gradient(90deg, rgba(127, 127, 127, 0.08), rgba(127, 127, 127, 0.2), rgba(127, 127, 127, 0.08));
      background-size: 200% 100%;
      animation: sh 1.4s linear infinite;
    }
    @keyframes sh {
      to {
        background-position: -200% 0;
      }
    }
  `;
}

if (!customElements.get('upc-thumb')) customElements.define('upc-thumb', UpcThumb);
