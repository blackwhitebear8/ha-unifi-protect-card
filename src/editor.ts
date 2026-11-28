import { LitElement, html, css } from 'lit';
import type { CameraOptions, CardConfig, HomeAssistant } from './types';
import { getI18n } from './i18n';

const SCHEMA = (nl: boolean) => [
  {
    name: 'cameras',
    selector: { entity: { multiple: true, filter: { domain: 'camera', integration: 'unifiprotect' } } },
  },
  {
    type: 'grid',
    name: '',
    schema: [
      {
        name: 'view',
        selector: {
          select: {
            mode: 'dropdown',
            options: [
              { value: 'live', label: 'Live' },
              { value: 'overview', label: nl ? 'Overzicht (alle camera\'s)' : 'Overview (all cameras)' },
              { value: 'gallery', label: nl ? 'Gebeurtenissen' : 'Events' },
            ],
          },
        },
      },
      { name: 'aspect_ratio', selector: { text: {} } },
      { name: 'show_carousel', selector: { boolean: {} } },
      { name: 'show_timeline', selector: { boolean: {} } },
      { name: 'height', selector: { text: {} } },
      { name: 'max_height', selector: { text: {} } },
      { name: 'timeline_width', selector: { number: { min: 200, max: 800, mode: 'box', unit_of_measurement: 'px' } } },
      { name: 'thumbnail_size', selector: { number: { min: 100, max: 480, mode: 'box', unit_of_measurement: 'px' } } },
      { name: 'timeline_hours', selector: { number: { min: 1, max: 72, mode: 'box', unit_of_measurement: 'h' } } },
      { name: 'recording_window', selector: { number: { min: 1, max: 60, mode: 'box', unit_of_measurement: 'min' } } },
      { name: 'clip_padding', selector: { number: { min: 0, max: 30, mode: 'box', unit_of_measurement: 's' } } },
      { name: 'max_days', selector: { number: { min: 1, max: 365, mode: 'box', unit_of_measurement: 'd' } } },
      { name: 'refresh_interval', selector: { number: { min: 0, max: 600, mode: 'box', unit_of_measurement: 's' } } },
      { name: 'title', selector: { text: {} } },
      {
        name: 'live_provider',
        selector: {
          select: {
            mode: 'dropdown',
            options: [
              { value: 'auto', label: nl ? 'Automatisch (HA-stream, of go2rtc als stream is ingesteld)' : 'Auto' },
              { value: 'webrtc', label: nl ? 'WebRTC Camera-integratie (go2rtc add-on)' : 'WebRTC Camera integration (go2rtc add-on)' },
              { value: 'ha', label: nl ? 'Altijd HA-stream' : 'Always HA stream' },
            ],
          },
        },
      },
      { name: 'go2rtc_url', selector: { text: {} } },
      { name: 'use_history', selector: { boolean: {} } },
    ],
  },
];

const LABELS: Record<string, [string, string]> = {
  cameras: ['Cameras', "Camera's"],
  view: ['Default view', 'Standaardweergave'],
  aspect_ratio: ['Aspect ratio', 'Beeldverhouding'],
  show_carousel: ['Show event thumbnails', 'Toon miniaturen'],
  show_timeline: ['Show timeline', 'Toon tijdlijn'],
  timeline_hours: ['Timeline span', 'Tijdlijn bereik'],
  recording_window: ['Recording segment length', 'Lengte opnamesegment'],
  clip_padding: ['Clip padding', 'Marge rond clip'],
  max_days: ['Max days back', 'Max dagen terug'],
  refresh_interval: ['Refresh interval (0 = off)', 'Verversen (0 = uit)'],
  title: ['Title (optional)', 'Titel (optioneel)'],
  height: ['Fixed height (e.g. 70vh, 640px)', 'Vaste hoogte (bijv. 70vh, 640px)'],
  max_height: ['Max height (default 80vh)', 'Max hoogte (standaard 80vh)'],
  timeline_width: ['Timeline width', 'Breedte tijdlijn'],
  thumbnail_size: ['Thumbnail size', 'Grootte miniaturen'],
  go2rtc_url: ['go2rtc URL (only for a standalone go2rtc)', 'go2rtc-URL (alleen voor losse go2rtc)'],
  live_provider: ['Live video', 'Live beeld'],
  use_history: ['Use sensor history (ongoing + over-limit events)', 'Sensorhistorie gebruiken (lopende + extra events)'],
};

export class UnifiProtectCardEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
  };

  hass?: HomeAssistant;
  private _config?: CardConfig;

  setConfig(config: CardConfig): void {
    this._config = config;
  }

  private get _nl(): boolean {
    return getI18n(this.hass?.locale?.language ?? this.hass?.language).lang.startsWith('nl');
  }

  private _computeLabel = (s: { name: string }) => {
    const l = LABELS[s.name];
    return l ? l[this._nl ? 1 : 0] : s.name;
  };

  private _changed(ev: CustomEvent): void {
    const value = { ...ev.detail.value } as CardConfig;
    // keep custom names of camera objects if they still exist
    const prev = new Map(
      (this._config?.cameras ?? [])
        .filter((c): c is CameraOptions => typeof c !== 'string')
        .map((c) => [c.entity, c]),
    );
    value.cameras = ((value.cameras ?? []) as string[]).map((e) => {
      const p = prev.get(e);
      return p ?? e;
    });
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: value }, bubbles: true, composed: true }));
  }

  protected render() {
    if (!this.hass || !this._config) return html``;
    const data = {
      show_carousel: true,
      show_timeline: true,
      use_history: true,
      view: 'live',
      ...this._config,
      cameras: (this._config.cameras ?? []).map((c) => (typeof c === 'string' ? c : c.entity)),
    };
    return html`<ha-form
      .hass=${this.hass}
      .data=${data}
      .schema=${SCHEMA(this._nl)}
      .computeLabel=${this._computeLabel}
      @value-changed=${this._changed}
    ></ha-form>`;
  }

  static styles = css`
    :host {
      display: block;
    }
  `;
}

if (!customElements.get('unifi-protect-card-editor')) customElements.define('unifi-protect-card-editor', UnifiProtectCardEditor);
