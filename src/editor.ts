import { LitElement, html, css } from 'lit';
import type { CameraOptions, CardConfig, HomeAssistant } from './types';
import { getI18n } from './i18n';
import { STREAM_HELP_EN, STREAM_HELP_NL, providerOptions, streamFields } from './camera-card';

const QUALITY_OPTS = [
  { value: 'hd', label: 'HD' },
  { value: 'md', label: 'MD' },
  { value: 'sd', label: 'SD' },
];

const CAM_KEYS = ['name', 'live_provider', 'streams', 'default_quality', 'grid_quality'] as const;

function camOpts(c: string | CameraOptions): CameraOptions {
  return typeof c === 'string' ? { entity: c } : { ...c };
}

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
  go2rtc_url: ['go2rtc URL (standalone only)', 'go2rtc-URL (alleen losse go2rtc)'],
  live_provider: ['Live video', 'Live beeld'],
  use_history: ['Use sensor history (ongoing + over-limit events)', 'Sensorhistorie gebruiken (lopende + extra events)'],
  grid_live: ['Overview: real streams instead of snapshots', 'Overzicht: echte streams i.p.v. snapshots'],
  name: ['Name', 'Naam'],
  pause_offscreen: ['Disconnect when out of view (saves data)', 'Loskoppelen buiten beeld (bespaart data)'],
  cellular_quality: ['Quality on 4G / data saver', 'Kwaliteit op 4G / databesparing'],
  hd: ['HD (high)', 'HD (hoog)'],
  md: ['MD (medium)', 'MD (midden)'],
  sd: ['SD (low)', 'SD (laag)'],
  default_quality: ['Default quality (live)', 'Standaardkwaliteit (live)'],
  grid_quality: ['Quality in overview', 'Kwaliteit in overzicht'],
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

  private _schema(cams: CameraOptions[]) {
    const nl = this._nl;
    const camSections = cams.map((c, i) => {
      const nm = c.name ?? this.hass?.states[c.entity]?.attributes.friendly_name ?? c.entity;
      return {
        type: 'expandable',
        name: `cam_${i}`,
        title: `${nm}`,
        icon: 'mdi:cctv',
        schema: [
          { name: 'name', selector: { text: {} } },
          { name: 'live_provider', selector: { select: { mode: 'dropdown', options: providerOptions(nl, true) } } },
          streamFields(nl),
          {
            type: 'grid',
            name: '',
        flatten: true,
            schema: [
              { name: 'default_quality', selector: { select: { mode: 'dropdown', options: QUALITY_OPTS } } },
              { name: 'grid_quality', selector: { select: { mode: 'dropdown', options: QUALITY_OPTS } } },
            ],
          },
        ],
      };
    });
    return [
      { name: 'cameras', selector: { entity: { multiple: true, filter: { domain: 'camera' } } } },
      ...camSections,
      {
        type: 'expandable',
        name: '',
        flatten: true,
        title: nl ? 'Live beeld' : 'Live video',
        icon: 'mdi:video-wireless-outline',
        schema: [
          { name: 'live_provider', selector: { select: { mode: 'dropdown', options: providerOptions(nl) } } },
          { name: 'go2rtc_url', selector: { text: {} } },
          { name: 'grid_live', selector: { boolean: {} } },
          { name: 'pause_offscreen', selector: { boolean: {} } },
          {
            name: 'cellular_quality',
            selector: {
              select: { mode: 'dropdown', options: [...QUALITY_OPTS, { value: 'off', label: nl ? 'Niet aanpassen' : "Don't change" }] },
            },
          },
        ],
      },
      {
        type: 'expandable',
        name: '',
        flatten: true,
        title: nl ? 'Weergave' : 'Layout',
        icon: 'mdi:page-layout-sidebar-right',
        schema: [
          {
            type: 'grid',
            name: '',
        flatten: true,
            schema: [
              {
                name: 'view',
                selector: {
                  select: {
                    mode: 'dropdown',
                    options: [
                      { value: 'live', label: 'Live' },
                      { value: 'overview', label: nl ? "Overzicht (alle camera's)" : 'Overview (all cameras)' },
                      { value: 'gallery', label: nl ? 'Gebeurtenissen' : 'Events' },
                    ],
                  },
                },
              },
              { name: 'title', selector: { text: {} } },
              { name: 'aspect_ratio', selector: { text: {} } },
              { name: 'height', selector: { text: {} } },
              { name: 'max_height', selector: { text: {} } },
              { name: 'thumbnail_size', selector: { number: { min: 100, max: 480, mode: 'box', unit_of_measurement: 'px' } } },
              { name: 'show_carousel', selector: { boolean: {} } },
              { name: 'show_timeline', selector: { boolean: {} } },
              { name: 'timeline_width', selector: { number: { min: 200, max: 800, mode: 'box', unit_of_measurement: 'px' } } },
              { name: 'timeline_hours', selector: { number: { min: 1, max: 72, mode: 'box', unit_of_measurement: 'h' } } },
            ],
          },
        ],
      },
      {
        type: 'expandable',
        name: '',
        flatten: true,
        title: nl ? 'Gebeurtenissen & opnames' : 'Events & recordings',
        icon: 'mdi:filmstrip-box-multiple',
        schema: [
          {
            type: 'grid',
            name: '',
        flatten: true,
            schema: [
              { name: 'recording_window', selector: { number: { min: 1, max: 60, mode: 'box', unit_of_measurement: 'min' } } },
              { name: 'clip_padding', selector: { number: { min: 0, max: 30, mode: 'box', unit_of_measurement: 's' } } },
              { name: 'max_days', selector: { number: { min: 1, max: 365, mode: 'box', unit_of_measurement: 'd' } } },
              { name: 'refresh_interval', selector: { number: { min: 0, max: 600, mode: 'box', unit_of_measurement: 's' } } },
              { name: 'use_history', selector: { boolean: {} } },
            ],
          },
        ],
      },
    ];
  }

  private _computeLabel = (s: { name: string }) => {
    const l = LABELS[s.name];
    return l ? l[this._nl ? 1 : 0] : s.name;
  };

  private _computeHelper = (s: { name: string }) => {
    if (['hd', 'md', 'sd'].includes(s.name)) return this._nl ? STREAM_HELP_NL : STREAM_HELP_EN;
    if (s.name === 'live_provider') {
      return this._nl
        ? 'Heb je de go2rtc add-on + WebRTC Camera-integratie? Kies "WebRTC Camera-integratie" — geen URL nodig.'
        : 'Using the go2rtc add-on + WebRTC Camera integration? Pick that option — no URL needed.';
    }
    return undefined;
  };

  private _changed(ev: CustomEvent): void {
    const v = { ...ev.detail.value } as Record<string, any>;
    const prev = (this._config?.cameras ?? []).map(camOpts);
    const prevByEntity = new Map(prev.map((c) => [c.entity, c]));
    const entities: string[] = (v.cameras ?? []).map((c: string | CameraOptions) => (typeof c === 'string' ? c : c.entity));

    // per-camera sections are bound by index of the *previous* list
    const edited = new Map<string, Record<string, any>>();
    prev.forEach((c, i) => {
      if (v[`cam_${i}`]) edited.set(c.entity, v[`cam_${i}`]);
    });
    Object.keys(v)
      .filter((k) => k.startsWith('cam_'))
      .forEach((k) => delete v[k]);

    v.cameras = entities.map((entity) => {
      const base: Record<string, any> = { ...(prevByEntity.get(entity) ?? { entity }), ...(edited.get(entity) ?? {}), entity };
      for (const k of CAM_KEYS) {
        const val = base[k];
        if (val === '' || val === undefined || val === null) delete base[k];
      }
      if (base.streams) {
        const st = Object.fromEntries(Object.entries(base.streams).filter(([, x]) => x));
        if (Object.keys(st).length) base.streams = st;
        else delete base.streams;
      }
      return Object.keys(base).length === 1 ? entity : base;
    });
    for (const k of Object.keys(v)) if (v[k] === '' || v[k] === undefined) delete v[k];
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: v }, bubbles: true, composed: true }));
  }

  protected render() {
    if (!this.hass || !this._config) return html``;
    const cams = (this._config.cameras ?? []).map(camOpts);
    const data: Record<string, any> = {
      show_carousel: true,
      show_timeline: true,
      use_history: true,
      pause_offscreen: true,
      cellular_quality: 'sd',
      view: 'live',
      ...this._config,
      cameras: cams.map((c) => c.entity),
    };
    cams.forEach((c, i) => {
      const { entity, ...rest } = c;
      void entity;
      data[`cam_${i}`] = { live_provider: '', ...rest, streams: { ...(c.streams ?? {}) } };
    });
    return html`<ha-form
      .hass=${this.hass}
      .data=${data}
      .schema=${this._schema(cams)}
      .computeLabel=${this._computeLabel}
      .computeHelper=${this._computeHelper}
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
