import type { HourPoint, WeatherFeed } from './types';
import { isFreezing, windChill } from './weather';

export type ScenarioId = 'ice' | 'blizzard' | 'freeze' | 'long-outage';

export interface Scenario {
  id: ScenarioId;
  name: string;
  detail: string;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'ice',
    name: 'Ice storm',
    detail: 'Power loss across whole streets. Roads become walk-on-ice. This is the outage drill.',
  },
  {
    id: 'blizzard',
    name: 'Blizzard',
    detail: 'Whiteout, drifting, blocked side roads. EMS response times double.',
  },
  {
    id: 'freeze',
    name: 'Deep freeze',
    detail: 'No snow needed. Pipes and people fail in the cold alone.',
  },
  {
    id: 'long-outage',
    name: '3-day outage',
    detail: 'The cold clock test. Heat off, no repair crew in sight.',
  },
];

export interface DrillSummary {
  snow: number;
  ice: number;
  gust: number;
  chill: number;
  low: number;
}

const summaries = new Map<ScenarioId, DrillSummary>();

/** The card text is read from the generated storm, so a card can never
 *  promise more than the drill delivers. */
export function drillSummary(id: ScenarioId): DrillSummary {
  const cached = summaries.get(id);
  if (cached) return cached;
  const feed = buildDrill(id);
  let snow = 0;
  let ice = 0;
  let gust = 0;
  let chill = Number.POSITIVE_INFINITY;
  let low = Number.POSITIVE_INFINITY;
  for (const hour of feed.hours.slice(0, 48)) {
    snow += hour.snow;
    if (isFreezing(hour.code, hour.temp, hour.precip)) ice += hour.precip;
    gust = Math.max(gust, hour.gust);
    chill = Math.min(chill, hour.feels);
    low = Math.min(low, hour.temp);
  }
  const round1 = (value: number) => Math.round(value * 10) / 10;
  const summary: DrillSummary = {
    snow: round1(snow),
    ice: round1(ice),
    gust: Math.round(gust),
    chill: Math.round(chill),
    low: Math.round(low),
  };
  summaries.set(id, summary);
  return summary;
}

export function drillBlurb(id: ScenarioId): string {
  const s = drillSummary(id);
  if (id === 'ice') return `Freezing rain, ${s.ice} mm of ice, gusts to ${s.gust} km/h`;
  if (id === 'blizzard') return `${s.snow} cm of snow, gusts to ${s.gust} km/h`;
  if (id === 'freeze') return `${s.low} °C, wind chill near ${s.chill} °C`;
  return `${s.low} °C, grid down for 60 hours`;
}

const FRACT = (n: number) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;
const NOISE = (i: number) => FRACT(i * 3.7 + 11.3) - 0.5;

const floorHour = (ms: number) => Math.floor(ms / 3_600_000) * 3_600_000;

function push(
  out: HourPoint[],
  t: number,
  temp: number,
  gust: number,
  precip: number,
  snow: number,
  code: number,
) {
  out.push({
    t,
    temp: Math.round(temp * 10) / 10,
    feels: Math.round(windChill(temp, gust) * 10) / 10,
    wind: Math.round(gust * 0.55),
    gust: Math.round(gust),
    precip,
    snow,
    code,
  });
}

/** Synthetic but physically plausible 96-hour storm. Clearly labelled in the UI. */
export function buildDrill(id: ScenarioId, start = Date.now()): WeatherFeed {
  const out: HourPoint[] = [];
  const t0 = floorHour(start);
  const hours = 96;

  for (let i = 0; i < hours; i += 1) {
    const t = t0 + i * 3_600_000;
    const n = NOISE(i);
    let temp = 0;
    let gust = 0;
    let precip = 0;
    let snow = 0;
    let code = 3;

    if (id === 'ice') {
      temp = -3.4 + n * 1.2 + Math.sin(i / 9) * 0.7;
      gust = 32 + Math.sin(i / 5) * 12 + n * 6;
      if (i >= 7 && i <= 19) {
        const strength = Math.sin(((i - 7) / 12) * Math.PI);
        precip = Math.max(0.15, 0.92 * strength + n * 0.1);
        code = strength > 0.55 ? 67 : 66;
      } else if (i > 19 && i < 26) {
        temp = -1.2 + n;
        precip = 0.4;
        code = 61;
      } else if (i >= 26 && i < 46) {
        temp = -6 + n;
        gust = 40 + Math.sin(i / 4) * 14;
        code = 3;
      } else {
        temp = -9 + n * 2;
        code = 1;
      }
      if (i >= 12 && i <= 28) gust += 34 * Math.sin(((i - 12) / 16) * Math.PI);
    }

    if (id === 'blizzard') {
      temp = -6.5 - Math.min(9, Math.max(0, (i - 4) * 0.45)) + n * 1.4;
      gust = 38 + Math.sin(i / 6) * 10 + n * 8;
      if (i >= 5 && i <= 24) {
        const strength = Math.sin(((i - 5) / 19) * Math.PI);
        snow = Math.max(0.4, 3.6 * strength + n * 0.5);
        precip = snow * 0.09 + 0.2;
        gust += 52 * Math.pow(strength, 0.8);
        code = strength > 0.7 ? 75 : 73;
      } else if (i > 24 && i < 38) {
        snow = 0.3;
        precip = 0.1;
        code = 71;
      } else {
        code = i < 60 ? 3 : 1;
      }
    }

    if (id === 'freeze') {
      temp = -24 - 5 * Math.sin((i / 34) * Math.PI) + n * 2.2;
      gust = 24 + Math.sin(i / 7) * 9 + n * 5;
      if (i > 18 && i < 30) gust += 14;
      precip = 0;
      snow = 0;
      code = i < 20 ? 1 : 0;
    }

    if (id === 'long-outage') {
      temp = -17.5 - 2.5 * Math.sin((i / 40) * Math.PI) + n * 1.6;
      gust = 30 + Math.sin(i / 8) * 13 + n * 5;
      precip = i > 3 && i < 12 ? Math.max(0.2, 0.9 + n * 0.2) : 0;
      snow = precip * 0.75;
      code = precip > 0 ? 71 : 2;
    }

    push(out, t, temp, gust, Math.round(precip * 10) / 10, Math.round(snow * 10) / 10, code);
  }

  const scenario = SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
  return {
    hours: out,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    fetchedAt: Date.now(),
    source: 'drill',
    label: `Drill · ${scenario.name}`,
    live: false,
  };
}
