import { LitElement, css, html } from 'lit';

type Signer = (path: string) => Promise<string>;

// ---- persistent cache (IndexedDB works on plain http too, unlike CacheStorage) --------

const DB_NAME = 'upc-thumbs';
const STORE = 't';
const MAX_ENTRIES = 4000;
let dbPromise: Promise<IDBDatabase | undefined> | undefined;

function db(): Promise<IDBDatabase | undefined> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const s = req.result.createObjectStore(STORE);
          s.createIndex('ts', 'ts');
        };
        req.onsuccess = () => {
          resolve(req.result);
          setTimeout(() => prune(req.result), 5000);
        };
        req.onerror = () => resolve(undefined);
      } catch {
        resolve(undefined);
      }
    });
  }
  return dbPromise;
}

function prune(d: IDBDatabase): void {
  try {
    const tx = d.transaction(STORE, 'readwrite');
    const st = tx.objectStore(STORE);
    const cnt = st.count();
    cnt.onsuccess = () => {
      let excess = cnt.result - MAX_ENTRIES;
      if (excess <= 0) return;
      st.index('ts').openCursor().onsuccess = (e) => {
        const cur = (e.target as IDBRequest<IDBCursorWithValue | null>).result;
        if (!cur || excess-- <= 0) return;
        cur.delete();
        cur.continue();
      };
    };
  } catch {
    /* ignore */
  }
}

async function cacheGet(key: string): Promise<Blob | undefined> {
  const d = await db();
  if (!d) return undefined;
  return new Promise((resolve) => {
    try {
      const r = d.transaction(STORE, 'readonly').objectStore(STORE).get(key);
      r.onsuccess = () => resolve(r.result?.blob);
      r.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

async function cachePut(key: string, blob: Blob): Promise<void> {
  const d = await db();
  if (!d) return;
  try {
    d.transaction(STORE, 'readwrite').objectStore(STORE).put({ blob, ts: Date.now() }, key);
  } catch {
    /* quota etc. */
  }
}

/** Snapshots of the past and event thumbnails never change: safe to cache forever. */
function cacheable(path: string): boolean {
  return path.includes('/api/unifiprotect/thumbnail/') || path.includes('/api/unifiprotect/snapshot/');
}

// ---- in-memory object URLs shared by all thumbnails ---------------------------------

const MEM_MAX = 600;
const mem = new Map<string, string>(); // path -> object URL (insertion order = LRU)

function memGet(path: string): string | undefined {
  const u = mem.get(path);
  if (u) {
    mem.delete(path);
    mem.set(path, u);
  }
  return u;
}

function memSet(path: string, url: string): void {
  mem.set(path, url);
  while (mem.size > MEM_MAX) {
    const [k, v] = mem.entries().next().value as [string, string];
    mem.delete(k);
    // revoke later: an <img> might still be showing it
    setTimeout(() => URL.revokeObjectURL(v), 30_000);
  }
}

// ---- queues: real event thumbnails first, expensive snapshot-at-time requests apart ----

interface Pool {
  max: number;
  active: number;
  queue: UpcThumb[];
}
const POOLS: Record<'fast' | 'slow', Pool> = {
  fast: { max: 8, active: 0, queue: [] },
  slow: { max: 3, active: 0, queue: [] },
};
const poolOf = (path: string) => (path.includes('/snapshot/') ? POOLS.slow : POOLS.fast);

function pump(pool: Pool): void {
  while (pool.active < pool.max && pool.queue.length) {
    const el = pool.queue.shift()!;
    el._queued = false;
    if (!el.isConnected || !el._visible) continue;
    pool.active++;
    el._fetch().finally(() => {
      pool.active--;
      pump(pool);
    });
  }
}

/**
 * Lazily loaded thumbnail: only loads when visible, shares a bounded queue,
 * and keeps everything it loaded in IndexedDB so revisits are instant.
 */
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
  _visible = false;
  _queued = false;
  private _loadedFor?: string | null;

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
        { rootMargin: '200px' },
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
    this._dequeue();
  }

  protected updated(changed: Map<string, unknown>): void {
    if (changed.has('path') && this.path !== this._loadedFor) {
      this._dequeue();
      this._src = undefined;
      this._failed = false;
      this._loadedFor = undefined;
      if (this._visible) this._request();
    }
  }

  private async _request(): Promise<void> {
    const path = this.path;
    if (!path || this._loadedFor === path || this._queued) return;
    const m = memGet(path);
    if (m) {
      this._loadedFor = path;
      this._src = m;
      return;
    }
    this._loadedFor = path;
    if (cacheable(path)) {
      const blob = await cacheGet(path);
      if (blob && this.path === path) {
        const url = URL.createObjectURL(blob);
        memSet(path, url);
        this._src = url;
        return;
      }
    }
    if (this.path !== path || !this._visible) {
      this._loadedFor = undefined;
      return;
    }
    const pool = poolOf(path);
    this._queued = true;
    pool.queue.push(this);
    pump(pool);
  }

  private _dequeue(): void {
    if (!this._queued || !this.path) return;
    const q = poolOf(this.path).queue;
    const i = q.indexOf(this);
    if (i >= 0) q.splice(i, 1);
    this._queued = false;
    if (!this._src) this._loadedFor = undefined;
  }

  /** @internal called by the pool */
  async _fetch(): Promise<void> {
    const path = this.path;
    if (!path || !UpcThumb.signer) return;
    try {
      const url = await UpcThumb.signer(path);
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 20_000);
      const res = await fetch(url, { signal: ctrl.signal, credentials: 'same-origin' });
      clearTimeout(timer);
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      const obj = URL.createObjectURL(blob);
      memSet(path, obj);
      if (cacheable(path)) cachePut(path, blob);
      if (this.path === path) this._src = obj;
    } catch {
      if (this.path === path) this._failed = true;
    }
  }

  protected render() {
    if (this._failed || !this.path) return html`<div class="ph"><ha-icon icon="mdi:image-off-outline"></ha-icon></div>`;
    if (!this._src) return html`<div class="ph loading"></div>`;
    return html`<img src=${this._src} alt="" draggable="false" decoding="async" @error=${() => (this._failed = true)} />`;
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
