export type EventStatus = 'confirmed' | 'tentative' | 'cancelled';
export type EventTimezoneMode = 'date' | 'datetime';

export type ReleaseEvent = {
  date: string;
  artist: string;
  title: string;
  type: string;
  genre: string;
  agency?: string;
  tone: string;
  status?: EventStatus;
  sourceUrl?: string;
  sourceTimezone?: string;
  timezoneMode?: EventTimezoneMode;
  startsAtUtc?: string;
};

export type ArtistProfile = {
  name: string;
  genre: string;
  color: string;
  events: Array<Pick<ReleaseEvent, 'date' | 'title' | 'type'>>;
};
