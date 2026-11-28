import { LitElement, html, css } from 'lit';
import type { CardConfig, HomeAssistant } from './types';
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
              { value: 'gallery', label: nl ? 'Gebeurtenissen' : 'Events' },
              { value: 'timeline', label: nl ? 'Tijdlijn' : 'Timeline' },
            ],
          },
        },
      },
      { name: 'aspect_ratio', selector: { text: {} } },
      { name: 'show_carousel', selector: { boolean: {} } },
      { name: 'show_timeline', selector: { boolean: {} } },
      { name: 'timeline_hours', selector: { number: { min: 1, max: 72, mode: 'box', unit_of_measurement: 'h' } } },
      { name: 'recording_window', selector: { number: { min: 1, max: 60, mode: 'box', unit_of_measurement: 'min' } } },
      { name: 'clip_padding', selector: { number: { min: 0, max: 30, mode: 'box', unit_of_measurement: 's' } } },
      { name: 'max_days', selector: { number: { min: 1, max: 365, mode: 'box', unit_of_measurement: 'd' } } },
      { name: 'refresh_interval', selector: { number: { min: 0, max: 600, mode: 'box', unit_of_measurement: 's' } } },
      { name: 'title', selector: { text: {} } },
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
        .filter((c): c is { entity: string; name?: string } => typeof c !== 'string')
        .map((c) => [c.entity, c]),
    );
    value.cameras = ((value.cameras ?? []) as string[]).map((e) => prev.get(e) ?? e);
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: value }, bubbles: true, composed: true }));
  }

  protected render() {
    if (!this.hass || !this._config) return html``;
    const data = {
      show_carousel: true,
      show_timeline: true,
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
