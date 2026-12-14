/* Shared domain types for Frostline. All temperatures are Celsius, all
   distances are metres, all times are epoch milliseconds. */

export type Band = 'low' | 'elevated' | 'high' | 'severe';

export interface HourPoint {
  t: number;
  temp: number;
  feels: number;
  wind: number;
  gust: number;
  precip: number;
  snow: number;
  code: number;
}

export interface WeatherFeed {
  hours: HourPoint[];
  tz: string;
  fetchedAt: number;
  source: 'live' | 'drill';
  label: string;
  live: boolean;
}

export interface Place {
  name: string;
  admin?: string;
  latitude: number;
  longitude: number;
}

export type HeatSource = 'electric' | 'heatpump' | 'gas' | 'oil' | 'wood';
export type Building = 'house' | 'townhouse' | 'apartment' | 'mobile';
export type Insulation = 'poor' | 'average' | 'good';

export interface Household {
  name: string;
  addressLine: string;
  phone: string;
  medicalNotes: string;
  adults: number;
  children: number;
  seniors: number;
  medicalPower: boolean;
  dailyMeds: boolean;
  refrigeratedMeds: boolean;
  mobility: boolean;
  noVehicle: boolean;
  hasGenerator: boolean;
  pets: number;
  heat: HeatSource;
  building: Building;
  insulation: Insulation;
  exposedPlumbing: boolean;
  supplyDays: number;
  hasCheckIn: boolean;
  emsMinutes: number;
}

export type CheckIn = 'unknown' | 'safe' | 'help';

export interface Neighbor {
  id: string;
  name: string;
  phone: string;
  distanceM: number;
  bearing: number;
  livesAlone: boolean;
  senior: boolean;
  medicalPower: boolean;
  noVehicle: boolean;
  status: CheckIn;
  note: string;
}

export interface Contacts {
  warmingCenter: string;
  utility: string;
  hospital: string;
  outOfArea: string;
  pharmacy: string;
  vet: string;
  insurance: string;
}

export interface OutageState {
  startedAt: number | null;
  endedAt: number | null;
  freezer: 'full' | 'half' | 'none';
  indoorC: number | null;
}

export interface LogEntry {
  id: string;
  t: number;
  text: string;
  kind: 'note' | 'auto';
}

export interface Profile {
  place: Place | null;
  household: Household;
  neighbors: Neighbor[];
  contacts: Contacts;
  unit: 'c' | 'f';
  drill: string | null;
  seenIntro: boolean;
  done: string[];
  clock: { holdHours: number; startTemp: number };
  outage: OutageState;
  log: LogEntry[];
  accessNote: string;
  meetingPoint: string;
}

export interface Hazard {
  key: 'cold' | 'wind' | 'snow' | 'ice';
  label: string;
  score: number;
  weight: number;
  detail: string;
}

export interface Milestone {
  key: string;
  label: string;
  t: number;
  note: string;
}

export interface Assessment {
  ssi: number;
  band: Band;
  hazards: Hazard[];
  dominant: Hazard;
  onsetT: number | null;
  clearT: number | null;
  peakT: number;
  peakScore: number;
  hazardousHours: number;
  maxWindChill: number;
  totalSnow: number;
  iceMm: number;
  minTemp: number;
  maxGust: number;
  milestones: Milestone[];
  notes: string[];
}

export interface Factor {
  label: string;
  points: number;
  why: string;
}

export type ActionWhen = 'now' | 'prep' | 'onset' | 'during';

export interface Action {
  id: string;
  title: string;
  detail: string;
  when: ActionWhen;
  priority: number;
  why: string;
}

export interface HouseholdRisk {
  score: number;
  band: Band;
  exposure: number;
  vulnerability: number;
  factors: Factor[];
  actions: Action[];
}

export interface ClockSample {
  t: number;
  indoor: number;
  outdoor: number;
  pipe: number;
}

export interface ColdClock {
  samples: ClockSample[];
  stayHours: number | null;
  pipeHours: number | null;
  burstHours: number | null;
  temp6: number;
  temp12: number;
  temp24: number;
  temp48: number;
  holdHours: number;
  tauHours: number;
  pipeFactor: number;
}

export interface RankedNeighbor extends Neighbor {
  priority: number;
  reasons: string[];
  x: number;
  y: number;
}

export interface PhoneNode {
  neighbor: RankedNeighbor;
  children: PhoneNode[];
}

export interface RoutePlan {
  order: RankedNeighbor[];
  distanceM: number;
  minutes: number;
}
