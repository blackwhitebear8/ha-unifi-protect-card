export interface HassEntityRegistryDisplayEntry {
  entity_id: string;
  device_id?: string | null;
  platform?: string;
  name?: string | null;
  hidden?: boolean;
  translation_key?: string | null;
}

export interface HassDevice {
  id: string;
  name?: string | null;
  name_by_user?: string | null;
}

export interface HassState {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed: string;
  last_updated?: string;
}

export interface HomeAssistant {
  states: Record<string, HassState>;
  entities?: Record<string, HassEntityRegistryDisplayEntry>;
  devices?: Record<string, HassDevice>;
  config: { time_zone: string };
  locale?: { language?: string; time_zone?: string; time_format?: string };
  language?: string;
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
  hassUrl?(path?: string): string;
}

export interface BrowseItem {
  title: string;
  media_class: string;
  media_content_type: string;
  media_content_id: string;
  can_play: boolean;
  can_expand: boolean;
  thumbnail?: string | null;
  children?: BrowseItem[];
}

export type LiveMode = 'webrtc' | 'mse';

export interface CameraOptions {
  entity: string;
  name?: string;
  /** go2rtc stream name (combined with card-level go2rtc_url) */
  stream?: string;
  /** full websocket url to a go2rtc /api/ws endpoint (ws://, wss://, http(s):// or HA-relative /api/...) */
  live_url?: string;
  /** lighter stream for the overview grid */
  grid_stream?: string;
  grid_live_url?: string;
  /** e.g. camera.x_low for the overview grid when using HA streams */
  grid_entity?: string;
  live_provider?: 'auto' | 'ha' | 'go2rtc' | 'webrtc';
  /** per quality: camera.xxx entity, rtsp(s):// url or go2rtc stream name; empty = auto */
  streams?: { hd?: string; md?: string; sd?: string };
  default_quality?: 'hd' | 'md' | 'sd';
  grid_quality?: 'hd' | 'md' | 'sd';
}

export type CameraConfigEntry = string | CameraOptions;

export interface CardConfig {
  type: string;
  cameras: CameraConfigEntry[];
  view?: 'live' | 'overview' | 'gallery';
  title?: string;
  aspect_ratio?: string;
  height?: string; // fixed CSS height of the card body, e.g. "70vh" or "640px"
  max_height?: string; // cap when height is automatic (default 80vh)
  show_carousel?: boolean;
  show_timeline?: boolean;
  timeline_width?: number; // px, side panel
  timeline_height?: number; // px, when stacked under the video on narrow screens
  timeline_hours?: number;
  thumbnail_size?: number; // px width of carousel thumbnails
  recording_window?: number; // minutes per recording segment
  clip_padding?: number; // seconds before/after an event clip
  clip_download_limit?: number; // clips up to this many seconds are downloaded first (seekable)
  max_days?: number; // how far back the gallery may scroll
  refresh_interval?: number; // seconds between polls for new events
  default_filters?: string[];
  go2rtc_url?: string; // http://host:1984
  live_modes?: LiveMode[];
  live_provider?: 'auto' | 'ha' | 'go2rtc' | 'webrtc';
  use_history?: boolean; // supplement events with detection sensor history (default true)
  grid_live?: boolean; // overview: real streams for HA cameras instead of refreshing snapshots
  snapshot_interval?: number; // seconds between overview snapshots (default 3)
  pause_offscreen?: boolean; // disconnect streams/recordings when out of view (default true)
  offscreen_delay?: number; // seconds out of view before disconnecting (default 3)
  cellular_quality?: 'hd' | 'md' | 'sd' | 'off'; // start quality on 4G/data saver (default sd)
}

export type EventKind =
  | 'ring'
  | 'person'
  | 'vehicle'
  | 'animal'
  | 'package'
  | 'face'
  | 'plate'
  | 'audio'
  | 'motion';

export interface SensorRef {
  entity: string;
  kind: EventKind;
  type: 'binary' | 'event';
}

export interface ProtectCamera {
  entity: string;
  name: string;
  nvrId?: string;
  protectId?: string;
  color: string;
  sensors: SensorRef[];
  opts: CameraOptions;
}

export interface ProtectEvent {
  id: string;
  nvrId: string;
  camera: string; // HA camera entity id
  start: number; // epoch ms
  end: number; // epoch ms (now for ongoing events)
  kinds: EventKind[];
  primary: EventKind;
  detail: string; // e.g. "Person, Vehicle" or "Black Sedan: AB-123-C"
  thumb?: string | null; // unsigned HA path
  ongoing?: boolean;
  synthetic?: boolean; // derived from sensor history (no Protect event id)
}

export interface RecordingState {
  camera: string;
  segStart: number;
  segEnd: number;
  seekTo: number;
}
