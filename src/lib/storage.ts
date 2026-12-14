import type {
  CheckIn,
  Contacts,
  Household,
  LogEntry,
  Neighbor,
  OutageState,
  Place,
  Profile,
} from './types';

export const STORE_KEY = 'frostline.profile.v1';

const number = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

const bool = (value: unknown) => value === true;
const text = (value: unknown) => (typeof value === 'string' ? value : '');

function sanitizeHousehold(value: unknown): Household {
  const base = defaultProfile().household;
  if (!value || typeof value !== 'object') return base;
  const h = value as Partial<Household>;
  const heat = ['electric', 'heatpump', 'gas', 'oil', 'wood'].includes(h.heat ?? '')
    ? (h.heat as Household['heat'])
    : base.heat;
  const building = ['house', 'townhouse', 'apartment', 'mobile'].includes(h.building ?? '')
    ? (h.building as Household['building'])
    : base.building;
  const insulation = ['poor', 'average', 'good'].includes(h.insulation ?? '')
    ? (h.insulation as Household['insulation'])
    : base.insulation;
  return {
    name: text(h.name).slice(0, 80),
    addressLine: text(h.addressLine).slice(0, 160),
    phone: text(h.phone).slice(0, 40),
    medicalNotes: text(h.medicalNotes).slice(0, 500),
    adults: number(h.adults, 0, 12, base.adults),
    children: number(h.children, 0, 12, base.children),
    seniors: number(h.seniors, 0, 12, base.seniors),
    medicalPower: bool(h.medicalPower),
    dailyMeds: bool(h.dailyMeds),
    refrigeratedMeds: bool(h.refrigeratedMeds),
    mobility: bool(h.mobility),
    noVehicle: bool(h.noVehicle),
    hasGenerator: bool(h.hasGenerator),
    pets: number(h.pets, 0, 20, base.pets),
    heat,
    building,
    insulation,
    exposedPlumbing: bool(h.exposedPlumbing),
    supplyDays: number(h.supplyDays, 0, 30, base.supplyDays),
    hasCheckIn: bool(h.hasCheckIn),
    emsMinutes: number(h.emsMinutes, 1, 90, base.emsMinutes),
  };
}

function sanitizeContacts(value: unknown): Contacts {
  const base = defaultProfile().contacts;
  if (!value || typeof value !== 'object') return base;
  const c = value as Partial<Contacts>;
  return {
    warmingCenter: text(c.warmingCenter).slice(0, 160),
    utility: text(c.utility).slice(0, 80),
    hospital: text(c.hospital).slice(0, 160),
    outOfArea: text(c.outOfArea).slice(0, 120),
    pharmacy: text(c.pharmacy).slice(0, 120),
    vet: text(c.vet).slice(0, 120),
    insurance: text(c.insurance).slice(0, 120),
  };
}

function sanitizeOutage(value: unknown): OutageState {
  const base = defaultProfile().outage;
  if (!value || typeof value !== 'object') return base;
  const o = value as Partial<OutageState>;
  const freezer = o.freezer === 'full' || o.freezer === 'half' || o.freezer === 'none' ? o.freezer : base.freezer;
  return {
    startedAt: typeof o.startedAt === 'number' && Number.isFinite(o.startedAt) ? o.startedAt : null,
    endedAt: typeof o.endedAt === 'number' && Number.isFinite(o.endedAt) ? o.endedAt : null,
    freezer,
    indoorC: typeof o.indoorC === 'number' && Number.isFinite(o.indoorC) ? Math.min(40, Math.max(-20, o.indoorC)) : null,
  };
}

function sanitizeLog(value: unknown): LogEntry[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const e = item as Partial<LogEntry>;
      const body = text(e.text).trim();
      if (!body) return null;
      return {
        id: text(e.id) || Math.random().toString(36).slice(2, 9),
        t: typeof e.t === 'number' && Number.isFinite(e.t) ? e.t : Date.now(),
        text: body.slice(0, 400),
        kind: e.kind === 'auto' ? 'auto' : 'note',
      } as LogEntry;
    })
    .filter((entry): entry is LogEntry => entry !== null)
    .slice(0, 200);
}

/** A saved profile from an older build must never be able to crash a view. */
function sanitizeNeighbor(value: unknown): Neighbor | null {
  if (!value || typeof value !== 'object') return null;
  const n = value as Partial<Neighbor>;
  const name = text(n.name).trim();
  if (!name) return null;
  const status: CheckIn = n.status === 'safe' || n.status === 'help' || n.status === 'unknown' ? n.status : 'unknown';
  return {
    id: text(n.id) || Math.random().toString(36).slice(2, 9),
    name: name.slice(0, 80),
    phone: text(n.phone).slice(0, 40),
    distanceM: number(n.distanceM, 5, 5000, 100),
    bearing: number(n.bearing, 0, 359, 0),
    livesAlone: bool(n.livesAlone),
    senior: bool(n.senior),
    medicalPower: bool(n.medicalPower),
    noVehicle: bool(n.noVehicle),
    status,
    note: text(n.note).slice(0, 160),
  };
}

function sanitizePlace(value: unknown): Place | null {
  if (!value || typeof value !== 'object') return null;
  const p = value as Partial<Place>;
  if (typeof p.latitude !== 'number' || typeof p.longitude !== 'number') return null;
  if (!Number.isFinite(p.latitude) || !Number.isFinite(p.longitude)) return null;
  return {
    name: text(p.name) || 'Saved location',
    admin: text(p.admin),
    latitude: Math.min(90, Math.max(-90, p.latitude)),
    longitude: Math.min(180, Math.max(-180, p.longitude)),
  };
}

export const sampleNeighbors: Neighbor[] = [
  {
    id: 'n1',
    name: 'M. Alvarez',
    phone: '612-555-0118',
    distanceM: 90,
    bearing: 18,
    livesAlone: true,
    senior: true,
    medicalPower: true,
    noVehicle: false,
    status: 'unknown',
    note: 'Oxygen concentrator. Needs power.',
  },
  {
    id: 'n2',
    name: 'The Chen family',
    phone: '612-555-0134',
    distanceM: 140,
    bearing: 112,
    livesAlone: false,
    senior: false,
    medicalPower: false,
    noVehicle: false,
    status: 'safe',
    note: 'Two adults, one toddler. Has a truck and a snow blower.',
  },
  {
    id: 'n3',
    name: 'R. Okafor',
    phone: '612-555-0172',
    distanceM: 320,
    bearing: 250,
    livesAlone: true,
    senior: false,
    medicalPower: false,
    noVehicle: true,
    status: 'unknown',
    note: 'Walks to work. No car.',
  },
  {
    id: 'n4',
    name: 'J. & P. Novak',
    phone: '612-555-0149',
    distanceM: 430,
    bearing: 315,
    livesAlone: false,
    senior: true,
    medicalPower: false,
    noVehicle: true,
    status: 'unknown',
    note: 'Both 74. Will not ask for help.',
  },
  {
    id: 'n5',
    name: 'H. Lindqvist',
    phone: '612-555-0161',
    distanceM: 560,
    bearing: 75,
    livesAlone: true,
    senior: false,
    medicalPower: false,
    noVehicle: false,
    status: 'unknown',
    note: 'Night shifts. Hard to reach in the day.',
  },
];

export function defaultProfile(): Profile {
  return {
    place: null,
    household: {
      name: '',
      addressLine: '',
      phone: '',
      medicalNotes: '',
      adults: 2,
      children: 0,
      seniors: 0,
      medicalPower: false,
      dailyMeds: false,
      refrigeratedMeds: false,
      mobility: false,
      noVehicle: false,
      hasGenerator: false,
      pets: 0,
      heat: 'gas',
      building: 'house',
      insulation: 'average',
      exposedPlumbing: false,
      supplyDays: 4,
      hasCheckIn: false,
      emsMinutes: 8,
    },
    neighbors: sampleNeighbors,
    contacts: {
      warmingCenter: '',
      utility: '',
      hospital: '',
      outOfArea: '',
      pharmacy: '',
      vet: '',
      insurance: '',
    },
    unit: 'c',
    drill: null,
    seenIntro: false,
    done: [],
    clock: { holdHours: 0, startTemp: 20 },
    outage: { startedAt: null, endedAt: null, freezer: 'half', indoorC: null },
    log: [],
    accessNote: '',
    meetingPoint: '',
  };
}

/** Read a saved profile, with defaults for every field. Safe for old builds. */
export function decodeProfile(raw: string): Profile {
  const parsed = JSON.parse(raw) as Partial<Profile>;
  const base = defaultProfile();
  return {
    ...base,
    ...parsed,
    household: sanitizeHousehold(parsed.household),
    contacts: sanitizeContacts(parsed.contacts),
    clock: {
      holdHours: number(parsed.clock?.holdHours, 0, 72, base.clock.holdHours),
      startTemp: number(parsed.clock?.startTemp, 5, 30, base.clock.startTemp),
    },
    neighbors: Array.isArray(parsed.neighbors)
      ? parsed.neighbors.map(sanitizeNeighbor).filter((n): n is Neighbor => n !== null)
      : base.neighbors,
    place: parsed.place === null ? null : (sanitizePlace(parsed.place) ?? null),
    done: Array.isArray(parsed.done) ? parsed.done.filter((id): id is string => typeof id === 'string').slice(0, 500) : [],
    outage: sanitizeOutage(parsed.outage),
    log: sanitizeLog(parsed.log),
    accessNote: text(parsed.accessNote).slice(0, 500),
    meetingPoint: text(parsed.meetingPoint).slice(0, 200),
    unit: parsed.unit === 'f' ? 'f' : 'c',
    drill: typeof parsed.drill === 'string' ? parsed.drill : null,
    seenIntro: parsed.seenIntro === true,
  };
}

export function loadProfile(): Profile {
  if (typeof localStorage === 'undefined') return defaultProfile();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultProfile();
    return decodeProfile(raw);
  } catch {
    return defaultProfile();
  }
}

export function saveProfile(profile: Profile) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(profile));
  } catch {
    /* storage full or blocked: the app still works for this session */
  }
}

export function profileToJson(profile: Profile): string {
  return JSON.stringify(profile, null, 2);
}

export function parseProfileFile(raw: string): Profile | null {
  try {
    const parsed = JSON.parse(raw) as Partial<Profile>;
    if (!parsed || typeof parsed !== 'object' || !parsed.household) return null;
    return decodeProfile(raw);
  } catch {
    return null;
  }
}
