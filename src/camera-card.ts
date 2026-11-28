import { LitElement, css, html, nothing } from 'lit';
import { getI18n, type I18n } from './i18n';
import type { LiveControl, LiveGlobals } from './liveview';
import type { CameraOptions, HomeAssistant, LiveMode } from './types';
import './liveview';

export interface CameraCardConfig extends CameraOptions {
  type: string;
  aspect_ratio?: string;
  fit?: 'contain' | 'cover';
  show_name?: boolean;
  show_detections?: boolean;
  show_last_event?: boolean;
  controls?: LiveControl[];
  go2rtc_url?: string;
  live_modes?: LiveMode[];
  pause_offscreen?: boolean;
  offscreen_delay?: number;
  cellular_quality?: 'hd' | 'md' | 'sd' | 'off';
  /** alias for `entity` */
  camera?: string;
}

const ALL_CONTROLS: LiveControl[] = ['fullscreen', 'snapshot', 'pip', 'mute', 'quality'];

/** Single camera: live (WebRTC/MSE via go2rtc or HA), detection overlay, HD/MD/SD switch. */
export class UnifiProtectCameraCard extends LitElement {
  static properties = {
    _config: { state: true },
    _hass: { state: true },
  };

  private _config?: CameraCardConfig;
  private _hass?: HomeAssistant;
  private _i18n: I18n = getI18n('en');
  private _sign = new Map<string, { url: string; exp: number }>();

  static getConfigElement() {
    return document.createElement('unifi-protect-camera-card-editor');
  }

  static getStubConfig(hass: HomeAssistant) {
    const cam = Object.values(hass.entities ?? {}).find(
      (e) => e.platform === 'unifiprotect' && e.entity_id.startsWith('camera.') && !/package|insecure|_medium|_low/.test(e.entity_id),
    );
    return { entity: cam?.entity_id ?? '' };
  }

  setConfig(config: CameraCardConfig): void {
    const entity = config.entity ?? config.camera;
    if (!entity) throw new Error('entity: camera entity is required');
    this._config = { show_name: true, show_detections: true, show_last_event: true, aspect_ratio: '16:9', ...config, entity };
  }

  set hass(hass: HomeAssistant) {
    const lang = hass.locale?.language ?? hass.language;
    if (lang !== this._i18n.lang) this._i18n = getI18n(lang);
    this._hass = hass;
  }

  getCardSize(): number {
    return 5;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 4, rows: 'auto' };
  }

  private _signer = async (path: string, expires = 60): Promise<string> => {
    const c = this._sign.get(path);
    if (c && c.exp > Date.now() + 20_000) return c.url;
    const r = await this._hass!.callWS<{ path: string }>({ type: 'auth/sign_path', path, expires });
    const url = this._hass!.hassUrl ? this._hass!.hassUrl(r.path) : r.path;
    this._sign.set(path, { url, exp: Date.now() + expires * 1000 });
    return url;
  };

  protected render() {
    if (!this._config || !this._hass) return nothing;
    const c = this._config;
    const [w, h] = (c.aspect_ratio ?? '16:9').split(/[:/x]/).map((n) => parseFloat(n));
    const st = this._hass.states[c.entity];
    const dev = this._hass.entities?.[c.entity]?.device_id;
    const name = c.name ?? (dev ? this._hass.devices?.[dev]?.name_by_user ?? this._hass.devices?.[dev]?.name : undefined) ?? st?.attributes.friendly_name ?? c.entity;
    const globals: LiveGlobals = {
      live_provider: c.live_provider,
      go2rtc_url: c.go2rtc_url,
      live_modes: c.live_modes,
      pause_offscreen: c.pause_offscreen,
      offscreen_delay: c.offscreen_delay,
      cellular_quality: c.cellular_quality,
    };
    return html`<ha-card>
      <div class="box" style="aspect-ratio:${w && h ? `${w} / ${h}` : '16 / 9'}">
        <upc-live-view
          .hass=${this._hass}
          .camera=${c as CameraOptions}
          .globals=${globals}
          .signer=${this._signer}
          .i18n=${this._i18n}
          .name=${c.show_name !== false ? name : undefined}
          .controls=${c.controls ?? ALL_CONTROLS}
          .fit=${c.fit ?? 'contain'}
          ?showDetections=${c.show_detections !== false}
          ?showLast=${c.show_last_event !== false}
        ></upc-live-view>
      </div>
    </ha-card>`;
  }

  static styles = css`
    :host {
      display: block;
      contain: inline-size;
    }
    ha-card {
      overflow: hidden;
    }
    .box {
      position: relative;
      width: 100%;
      background: #000;
    }
    upc-live-view {
      position: absolute;
      inset: 0;
    }
  `;
}

if (!customElements.get('unifi-protect-camera-card')) customElements.define('unifi-protect-camera-card', UnifiProtectCameraCard);

// ---- editor -------------------------------------------------------------------

const QUALITY_OPTS = [
  { value: 'hd', label: 'HD' },
  { value: 'md', label: 'MD' },
  { value: 'sd', label: 'SD' },
];

export function providerOptions(nl: boolean, inherit = false) {
  return [
    ...(inherit ? [{ value: '', label: nl ? 'Zoals kaart-instelling' : 'Same as card setting' }] : []),
    { value: 'auto', label: nl ? 'Automatisch' : 'Automatic' },
    { value: 'webrtc', label: nl ? 'WebRTC Camera-integratie (go2rtc add-on)' : 'WebRTC Camera integration (go2rtc add-on)' },
    { value: 'go2rtc', label: nl ? 'Losse go2rtc (go2rtc_url)' : 'Standalone go2rtc (go2rtc_url)' },
    { value: 'ha', label: nl ? 'HA-stream' : 'HA stream' },
  ];
}

export function streamFields(nl: boolean) {
  return {
    type: 'expandable',
    name: 'streams',
    title: nl ? 'Streams (HD / MD / SD)' : 'Streams (HD / MD / SD)',
    icon: 'mdi:video-switch-outline',
    schema: [
      { name: 'hd', selector: { text: {} } },
      { name: 'md', selector: { text: {} } },
      { name: 'sd', selector: { text: {} } },
    ],
  };
}

export const STREAM_HELP_NL =
  'Leeg = automatisch (High/Medium/Low-kanaal van de camera). Of vul in: een entiteit (camera.x_low), een rtsp(s)://-URL of een go2rtc-streamnaam.';
export const STREAM_HELP_EN =
  'Empty = automatic (camera High/Medium/Low channel). Or: an entity (camera.x_low), an rtsp(s):// URL or a go2rtc stream name.';

class UnifiProtectCameraCardEditor extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true } };
  hass?: HomeAssistant;
  private _config?: CameraCardConfig;

  setConfig(c: CameraCardConfig) {
    this._config = c;
  }

  private get _nl() {
    return (this.hass?.locale?.language ?? this.hass?.language ?? '').startsWith('nl');
  }

  private _schema() {
    const nl = this._nl;
    return [
      { name: 'entity', required: true, selector: { entity: { filter: { domain: 'camera' } } } },
      { name: 'name', selector: { text: {} } },
      { name: 'live_provider', selector: { select: { mode: 'dropdown', options: providerOptions(nl) } } },
      streamFields(nl),
      {
        type: 'grid',
        name: '',
        flatten: true,
        schema: [
          { name: 'default_quality', selector: { select: { mode: 'dropdown', options: QUALITY_OPTS } } },
          { name: 'aspect_ratio', selector: { text: {} } },
          { name: 'show_name', selector: { boolean: {} } },
          { name: 'show_detections', selector: { boolean: {} } },
          { name: 'show_last_event', selector: { boolean: {} } },
          { name: 'fit', selector: { select: { mode: 'dropdown', options: [{ value: 'contain', label: 'Contain' }, { value: 'cover', label: 'Cover' }] } } },
        ],
      },
      {
        name: 'controls',
        selector: {
          select: {
            multiple: true,
            options: [
              { value: 'fullscreen', label: nl ? 'Volledig scherm' : 'Fullscreen' },
              { value: 'snapshot', label: nl ? 'Opslaan (screenshot)' : 'Save snapshot' },
              { value: 'pip', label: 'Picture-in-picture' },
              { value: 'mute', label: nl ? 'Geluid' : 'Audio' },
              { value: 'quality', label: 'HD / MD / SD' },
            ],
          },
        },
      },
      {
        type: 'grid',
        name: '',
        flatten: true,
        schema: [
          { name: 'pause_offscreen', selector: { boolean: {} } },
          { name: 'cellular_quality', selector: { select: { mode: 'dropdown', options: [...QUALITY_OPTS, { value: 'off', label: nl ? 'Niet aanpassen' : "Don't change" }] } } },
        ],
      },
      { name: 'go2rtc_url', selector: { text: {} } },
    ];
  }

  private _label = (s: { name: string }) => {
    const nl = this._nl;
    const L: Record<string, [string, string]> = {
      entity: ['Camera', 'Camera'],
      name: ['Name', 'Naam'],
      live_provider: ['Live video', 'Live beeld'],
      hd: ['HD (high)', 'HD (hoog)'],
      md: ['MD (medium)', 'MD (midden)'],
      sd: ['SD (low)', 'SD (laag)'],
      default_quality: ['Default quality', 'Standaardkwaliteit'],
      aspect_ratio: ['Aspect ratio', 'Beeldverhouding'],
      show_name: ['Show name', 'Naam tonen'],
      show_detections: ['Show detections (red border + icons)', 'Detecties tonen (rode rand + iconen)'],
      show_last_event: ['Show last detection', 'Laatste detectie tonen'],
      fit: ['Fit', 'Schalen'],
      controls: ['Buttons', 'Knoppen'],
      go2rtc_url: ['go2rtc URL (standalone only)', 'go2rtc-URL (alleen losse go2rtc)'],
      pause_offscreen: ['Disconnect when out of view (saves data)', 'Loskoppelen buiten beeld (bespaart data)'],
      cellular_quality: ['Quality on 4G / data saver', 'Kwaliteit op 4G / databesparing'],
    };
    return L[s.name]?.[nl ? 1 : 0] ?? s.name;
  };

  private _helper = (s: { name: string }) => {
    if (['hd', 'md', 'sd'].includes(s.name)) return this._nl ? STREAM_HELP_NL : STREAM_HELP_EN;
    return undefined;
  };

  private _changed(ev: CustomEvent) {
    const v = { ...ev.detail.value };
    if (v.streams && !Object.values(v.streams).some((x) => x)) delete v.streams;
    if (!v.live_provider) delete v.live_provider;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: v }, bubbles: true, composed: true }));
  }

  protected render() {
    if (!this.hass || !this._config) return nothing;
    const data = {
      show_name: true,
      show_detections: true,
      show_last_event: true,
      pause_offscreen: true,
      cellular_quality: 'sd',
      controls: ALL_CONTROLS,
      ...this._config,
      entity: this._config.entity ?? this._config.camera,
    };
    return html`<ha-form
      .hass=${this.hass}
      .data=${data}
      .schema=${this._schema()}
      .computeLabel=${this._label}
      .computeHelper=${this._helper}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
}
if (!customElements.get('unifi-protect-camera-card-editor')) customElements.define('unifi-protect-camera-card-editor', UnifiProtectCameraCardEditor);

(window as any).customCards = (window as any).customCards || [];
(window as any).customCards.push({
  type: 'unifi-protect-camera-card',
  name: 'UniFi Protect Camera',
  description: 'Single camera: WebRTC/MSE live, detection overlay, HD/MD/SD switch.',
  preview: true,
});
