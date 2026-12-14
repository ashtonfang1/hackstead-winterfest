import type { Building, ColdClock, ClockSample, HourPoint, Insulation } from './types';

/** Thermal time constant in hours for a building that loses its heat.
 *  A house at 20 °C inside and 0 °C outside drops about 0.7–1.4 °C in the
 *  first hour with these values, which matches field reports. */
const TAU_BASE: Record<Insulation, number> = { poor: 13, average: 21, good: 33 };
const BUILDING: Record<Building, number> = {
  house: 1,
  townhouse: 1.18,
  apartment: 1.45,
  mobile: 0.78,
};

export function tauFor(insulation: Insulation, building: Building) {
  return Math.round(TAU_BASE[insulation] * BUILDING[building] * 10) / 10;
}

/** Pipes sit in a wall cavity. The cavity temperature is a blend of indoor and
 *  outdoor air, closer to the indoor side until the house really cools. */
export function pipeFactorFor(insulation: Insulation, exposed: boolean) {
  const base = exposed ? 0.34 : 0.24;
  return insulation === 'poor' ? base + 0.04 : base;
}

const STEP_MIN = 15;

function outdoorAt(hours: HourPoint[], t: number) {
  if (hours.length === 0) return -10;
  const first = hours[0].t;
  const idx = (t - first) / 3_600_000;
  const i = Math.floor(idx);
  if (i < 0) return hours[0].temp;
  if (i >= hours.length - 1) return hours[hours.length - 1].temp;
  const frac = idx - i;
  return hours[i].temp + (hours[i + 1].temp - hours[i].temp) * frac;
}

export interface ClockOptions {
  hours: HourPoint[];
  tauHours: number;
  pipeFactor: number;
  startTemp: number;
  holdTemp: number;
  holdHours: number;
  horizonHours?: number;
  now?: number;
}

export function simulateColdClock(opts: ClockOptions): ColdClock {
  const {
    hours,
    tauHours,
    pipeFactor,
    startTemp,
    holdTemp,
    holdHours,
    horizonHours = 72,
    now = Date.now(),
  } = opts;

  const samples: ClockSample[] = [];
  const steps = Math.round((horizonHours * 60) / STEP_MIN);
  const dt = STEP_MIN / 60;
  let indoor = startTemp;
  let pipe = startTemp;

  for (let i = 0; i <= steps; i += 1) {
    const elapsed = i * dt;
    const t = now + elapsed * 3_600_000;
    const outdoor = outdoorAt(hours, t);
    pipe = indoor - pipeFactor * Math.max(0, indoor - outdoor);
    samples.push({ t, indoor: Math.round(indoor * 10) / 10, outdoor, pipe: Math.round(pipe * 10) / 10 });
    // Exponential decay toward outdoor temperature, with heat held until fuel runs out.
    const next = outdoor + (indoor - outdoor) * Math.exp(-dt / tauHours);
    indoor = Math.max(holdTemp, next);
    if (elapsed >= holdHours) indoor = next;
  }

  const find = (value: number) => samples.find((s) => s.indoor <= value);
  const pipeHit = samples.find((s) => s.pipe <= 0);
  const burstHit = samples.find((s) => s.pipe <= -4);
  const toHours = (s: ClockSample | undefined) =>
    s ? (s.t - now) / 3_600_000 : null;

  const at = (h: number) => samples[Math.round((h * 60) / STEP_MIN)]?.indoor ?? samples[samples.length - 1].indoor;

  return {
    samples,
    stayHours: toHours(find(12)),
    pipeHours: toHours(pipeHit),
    burstHours: toHours(burstHit),
    temp6: at(6),
    temp12: at(12),
    temp24: at(24),
    temp48: at(48),
    holdHours,
    tauHours,
    pipeFactor,
  };
}

