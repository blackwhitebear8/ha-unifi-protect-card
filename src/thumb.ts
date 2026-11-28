import { LitElement, css, html, nothing } from 'lit';

type Signer = (path: string) => Promise<string>;

/** Lazily signed thumbnail: only requests a signed URL once it scrolls into view. */
export class UpcThumb extends LitElement {
  static signer?: Signer;
  private static _io?: IntersectionObserver;

  static properties = {
    path: { attribute: false },
    _src: { state: true },
    _failed: { state: true },
  };

  path?: string | null;
  private _src?: string;
  private _failed = false;
  private _visible = false;
  private _loadedFor?: string | null;

  private static io(): IntersectionObserver {
    if (!this._io) {
      this._io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const el = e.target as UpcThumb;
            if (e.isIntersecting) {
              el._visible = true;
              el._load();
            }
          }
        },
        { rootMargin: '300px' },
      );
    }
    return this._io;
  }

  connectedCallback(): void {
    super.connectedCallback();
    UpcThumb.io().observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    UpcThumb.io().unobserve(this);
  }

  protected updated(changed: Map<string, unknown>): void {
    if (changed.has('path') && this.path !== this._loadedFor) {
      this._src = undefined;
      this._failed = false;
      if (this._visible) this._load();
    }
  }

  private async _load(): Promise<void> {
    if (!this.path || this._loadedFor === this.path || !UpcThumb.signer) return;
    const path = this.path;
    this._loadedFor = path;
    try {
      const url = await UpcThumb.signer(path);
      if (this.path === path) this._src = url;
    } catch {
      this._failed = true;
    }
  }

  protected render() {
    if (this._failed || !this.path) return html`<div class="ph"><ha-icon icon="mdi:image-off-outline"></ha-icon></div>`;
    if (!this._src) return html`<div class="ph"></div>`;
    return html`<img src=${this._src} alt="" draggable="false" @error=${() => (this._failed = true)} />${nothing}`;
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
  `;
}

if (!customElements.get('upc-thumb')) customElements.define('upc-thumb', UpcThumb);
