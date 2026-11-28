export interface HassEntityRegistryDisplayEntry {
  entity_id: string;
  device_id?: string | null;
  platform?: string;
  name?: string | null;
  hidden?: boolean;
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

export type CameraConfigEntry = string | { entity: string; name?: string };

export interface CardConfig {
  type: string;
  cameras: CameraConfigEntry[];
  view?: 'live' | 'gallery' | 'timeline';
  title?: string;
  aspect_ratio?: string;
  show_carousel?: boolean;
  show_timeline?: boolean;
  timeline_hours?: number;
  recording_window?: number; // minutes per recording segment
  clip_padding?: number; // seconds before/after an event clip
  clip_download_limit?: number; // clips up to this many seconds are downloaded first (seekable)
  max_days?: number; // how far back the gallery may scroll
  refresh_interval?: number; // seconds between polls for new events
  default_filters?: string[];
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

export interface ProtectCamera {
  entity: string;
  name: string;
  nvrId?: string;
  protectId?: string;
  color: string;
}

export interface ProtectEvent {
  id: string;
  nvrId: string;
  camera: string; // HA camera entity id
  start: number; // epoch ms
  end: number; // epoch ms
  kinds: EventKind[];
  primary: EventKind;
  detail: string; // e.g. "Person, Vehicle" or "Black Sedan: AB-123-C"
  thumb?: string | null; // unsigned HA path
}

export interface RecordingState {
  camera: string;
  segStart: number;
  segEnd: number;
  seekTo: number; // ms offset into the segment
}
