import type { EventKind } from './types';

const en = {
  live: 'Live',
  events: 'Events',
  recordings: 'Recordings',
  timeline: 'Timeline',
  download: 'Download',
  fullscreen: 'Fullscreen',
  all_cameras: 'All cameras',
  today: 'Today',
  yesterday: 'Yesterday',
  no_events: 'No events found',
  loading: 'Loading…',
  load_more: 'Load older events',
  end_reached: 'No older events loaded (limit reached)',
  no_recording: 'No recording available at this time',
  not_mapped: 'Could not link this camera to UniFi Protect',
  now: 'Now',
  zoom_in: 'Zoom in',
  zoom_out: 'Zoom out',
  previous: 'Previous',
  next: 'Next',
  camera: 'Camera',
  filter: 'Filter',
  truncated: 'Some days hit the event limit of the integration (option "max_media").',
  no_cameras: 'Add at least one UniFi Protect camera entity under "cameras".',
  recording: 'Recording',
  overview: 'Overview',
  ongoing: 'Ongoing',
  toggle_timeline: 'Timeline',
  limit_hint:
    'Busy day: the UniFi Protect integration loads max. 1000 events per query, so some motion events only have a (slow) snapshot as thumbnail. Raise "Maximum number of events to load" to 10000 for real thumbnails everywhere.',
  open_settings: 'Integration settings',
} as const;

type Strings = { [K in keyof typeof en]: string };

const nl: Strings = {
  live: 'Live',
  events: 'Gebeurtenissen',
  recordings: 'Opnames',
  timeline: 'Tijdlijn',
  download: 'Downloaden',
  fullscreen: 'Volledig scherm',
  all_cameras: "Alle camera's",
  today: 'Vandaag',
  yesterday: 'Gisteren',
  no_events: 'Geen gebeurtenissen gevonden',
  loading: 'Laden…',
  load_more: 'Oudere gebeurtenissen laden',
  end_reached: 'Geen oudere gebeurtenissen geladen (limiet bereikt)',
  no_recording: 'Geen opname beschikbaar op dit tijdstip',
  not_mapped: 'Deze camera kon niet aan UniFi Protect gekoppeld worden',
  now: 'Nu',
  zoom_in: 'Inzoomen',
  zoom_out: 'Uitzoomen',
  previous: 'Vorige',
  next: 'Volgende',
  camera: 'Camera',
  filter: 'Filter',
  truncated: 'Sommige dagen bereikten de limiet van de integratie (optie "max_media").',
  no_cameras: 'Voeg minstens één UniFi Protect camera-entiteit toe onder "cameras".',
  recording: 'Opname',
  overview: 'Overzicht',
  ongoing: 'Bezig',
  toggle_timeline: 'Tijdlijn',
  limit_hint:
    'Drukke dag: de UniFi Protect-integratie laadt max. 1000 gebeurtenissen per zoekopdracht, dus sommige bewegingen hebben alleen een (trage) snapshot als miniatuur. Zet "Maximum number of events to load" op 10000 voor overal echte miniaturen.',
  open_settings: 'Integratie-instellingen',
};

const kindsEn: Record<EventKind, string> = {
  ring: 'Doorbell',
  person: 'Person',
  vehicle: 'Vehicle',
  plate: 'License plate',
  animal: 'Animal',
  package: 'Package',
  face: 'Face',
  audio: 'Audio',
  motion: 'Motion',
};

const kindsNl: Record<EventKind, string> = {
  ring: 'Deurbel',
  person: 'Persoon',
  vehicle: 'Voertuig',
  plate: 'Kenteken',
  animal: 'Dier',
  package: 'Pakket',
  face: 'Gezicht',
  audio: 'Geluid',
  motion: 'Beweging',
};

export type I18n = Strings & { kind: Record<EventKind, string>; lang: string };

export function getI18n(lang: string | undefined): I18n {
  const isNl = (lang ?? '').toLowerCase().startsWith('nl');
  return { ...(isNl ? nl : en), kind: isNl ? kindsNl : kindsEn, lang: lang || 'en' };
}

export const KIND_ICON: Record<EventKind, string> = {
  ring: 'mdi:doorbell',
  person: 'mdi:account',
  vehicle: 'mdi:car',
  plate: 'mdi:card-text-outline',
  animal: 'mdi:paw',
  package: 'mdi:package-variant-closed',
  face: 'mdi:face-recognition',
  audio: 'mdi:volume-high',
  motion: 'mdi:motion-sensor',
};

export const KIND_COLOR: Record<EventKind, string> = {
  ring: '#f45b69',
  person: '#4f8ff7',
  vehicle: '#f5a623',
  plate: '#e8b923',
  animal: '#43b581',
  package: '#b06ee8',
  face: '#ff7ab6',
  audio: '#13c2c2',
  motion: '#8a8f98',
};

export const ALL_KINDS: EventKind[] = [
  'person',
  'vehicle',
  'plate',
  'animal',
  'package',
  'face',
  'ring',
  'audio',
  'motion',
];
