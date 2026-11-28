import { LitElement, css, html } from 'lit';
import type { HomeAssistant } from './types';

/**
 * Fallback live view used when the Lovelace card helpers are not available:
 * refreshes the camera's entity_picture every few seconds.
 */
export class UpcSnapshotLive extends LitElement {
  static properties = {
    hass: { attribute: false },
    entity: { attribute: false },
    _tick: { state: true },
  };

  hass?: HomeAssistant;
  entity?: string;
  private _tick = 0;
  private _timer?: number;

  connectedCallback(): void {
    super.connectedCallback();
    this._timer = window.setInterval(() => this._tick++, 5000);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this._timer);
  }

  protected render() {
    const pic = this.entity ? this.hass?.states[this.entity]?.attributes.entity_picture : undefined;
    if (!pic) return html``;
    const src = `${pic}${pic.includes('?') ? '&' : '?'}_t=${this._tick}`;
    return html`<img src=${src} alt="" />`;
  }

  static styles = css`
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
  `;
}

if (!customElements.get('upc-snapshot-live')) customElements.define('upc-snapshot-live', UpcSnapshotLive);

export async function createLiveElement(
  hass: HomeAssistant,
  entity: string,
  aspectRatio: string,
): Promise<HTMLElement & { hass?: HomeAssistant }> {
  const loader = (window as any).loadCardHelpers as undefined | (() => Promise<any>);
  if (loader) {
    try {
      const helpers = await loader();
      const el = await helpers.createCardElement({
        type: 'picture-entity',
        entity,
        camera_view: 'live',
        show_name: false,
        show_state: false,
        aspect_ratio: aspectRatio,
        tap_action: { action: 'none' },
        hold_action: { action: 'none' },
      });
      el.hass = hass;
      return el;
    } catch {
      /* fall through */
    }
  }
  const el = document.createElement('upc-snapshot-live') as UpcSnapshotLive;
  el.entity = entity;
  el.hass = hass;
  return el;
}
