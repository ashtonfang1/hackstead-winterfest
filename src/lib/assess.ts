import type { Assessment, Band, Hazard, HourPoint, Milestone } from './types';
import { clamp, bandFor, frostbite } from './format';
import { isFreezing } from './weather';

/** Weights express how often each hazard drives winter deaths and outages.
 *  They are a model, not an official warning scale. */
const W = { cold: 0.4, wind: 0.16, snow: 0.24, ice: 0.3 } as const;

export function hourHazards(hour: HourPoint) {
  const iceMm = isFreezing(hour.code, hour.temp, hour.precip) ? hour.precip : 0;
  const cold = clamp(-hour.feels * 3.2, 0, 100);
  const wind = clamp((hour.gust - 20) * 1.15, 0, 100);
  const snow = clamp(hour.snow * 26, 0, 100);
  const ice = clamp(iceMm * 110, 0, 100);
  const score = cold * W.cold + wind * W.wind + snow * W.snow + ice * W.ice;
  return { cold, wind, snow, ice, iceMm, score };
}

export function outageRisk(hours: HourPoint[]) {
  let peak = 0;
  for (const h of hours) {
    const m = hourHazards(h);
    peak = Math.max(peak, m.ice * 0.9 + m.wind * 0.55 + m.snow * 0.18);
  }
  return Math.round(clamp(peak, 0, 100));
}

export function assessStorm(hours: HourPoint[], now = Date.now()): Assessment {
  const window = hours.slice(0, 48);
  const scored = window.map((hour) => ({ hour, ...hourHazards(hour) }));

  let peak = scored[0];
  let maxWindChill = Number.POSITIVE_INFINITY;
  let maxGust = 0;
  let hazardousHours = 0;
  const totals = { snow: 0, ice: 0 };

  for (const s of scored) {
    if (s.score > peak.score) peak = s;
    maxWindChill = Math.min(maxWindChill, s.hour.feels);
    maxGust = Math.max(maxGust, s.hour.gust);
    if (s.score >= 30) hazardousHours += 1;
    totals.snow += s.hour.snow;
    totals.ice += s.iceMm;
  }

  const durationScore = clamp(hazardousHours * 3.4, 0, 100);
  const ssi = Math.round(clamp(peak.score * 0.74 + durationScore * 0.26, 0, 100));
  const band: Band = bandFor(ssi);

  const hazardList: Hazard[] = (
    [
      {
        key: 'cold' as const,
        label: 'Cold',
        score: peak.cold,
        weight: W.cold,
        detail:
          frostbite(maxWindChill) !== null
            ? `Wind chill bottoms out at ${Math.round(maxWindChill)} °C. Exposed skin can freeze in ${frostbite(maxWindChill)}.`
            : `Wind chill bottoms out at ${Math.round(maxWindChill)} °C. Coldest air is ${Math.round(Math.min(...scored.map((s) => s.hour.temp)))} °C.`,
      },
      {
        key: 'wind' as const,
        label: 'Wind',
        score: Math.max(...scored.map((s) => s.wind)),
        weight: W.wind,
        detail: `Gusts reach ${Math.round(maxGust)} km/h. Drifting, downed limbs and slow utility work.`,
      },
      {
        key: 'snow' as const,
        label: 'Snow',
        score: Math.max(...scored.map((s) => s.snow)),
        weight: W.snow,
        detail:
          totals.snow > 0.5
            ? `${Math.round(totals.snow)} cm over 48 hours. Side roads may wait a day or more for a plow.`
            : 'No meaningful snow in the next 48 hours.',
      },
      {
        key: 'ice' as const,
        label: 'Ice',
        score: Math.max(...scored.map((s) => s.ice)),
        weight: W.ice,
        detail:
          totals.ice > 0.2
            ? `${(Math.round(totals.ice * 10) / 10).toFixed(1)} mm of freezing rain. Ice loads lines, steps and bridges.`
            : 'No freezing rain in the next 48 hours.',
      },
    ] as Hazard[]
  ).sort((a, b) => b.score * b.weight - a.score * a.weight);

  const onset = scored.find((s) => s.score >= 30);
  const clearIndex = scored.findIndex((s, i) => i > scored.indexOf(peak) && s.score < 30);
  const clear = clearIndex > 0 ? scored[clearIndex] : undefined;

  const milestones: Milestone[] = [];
  milestones.push({
    key: 'now',
    label: 'Now',
    t: now,
    note: 'Set your plan before the first hour of hazard.',
  });
  if (onset) {
    const prepT = Math.max(now, onset.hour.t - 18 * 3_600_000);
    milestones.push({
      key: 'prep',
      label: 'Be ready',
      t: prepT,
      note: onset.hour.t - 18 * 3_600_000 < now ? 'Already inside the prep window. Start now.' : 'Supplies bought, car fuelled, devices charged.',
    });
    milestones.push({
      key: 'onset',
      label: 'Arrives',
      t: onset.hour.t,
      note: 'Check in with your neighbours. Do not travel.',
    });
  }
  milestones.push({
    key: 'peak',
    label: 'Worst',
    t: peak.hour.t,
    note: 'Shelter in place. Watch the cold clock.',
  });
  if (clear) {
    milestones.push({
      key: 'clear',
      label: 'Eases',
      t: clear.hour.t,
      note: 'Roads and outages are still dangerous after this.',
    });
  }

  const notes: string[] = [];
  if (totals.ice >= 1.5) {
    notes.push(
      `Freezing rain is the outage maker here. ${(Math.round(totals.ice * 10) / 10).toFixed(1)} mm of ice can bring down limbs and lines, and keep crews busy for days. Plan for the power to fail, not just for a bad drive.`,
    );
  }
  if (maxWindChill <= -25) {
    notes.push(
      `Cold exposure is the fastest way to get hurt. At ${Math.round(maxWindChill)} °C wind chill, exposed skin can freeze in about ${frostbite(maxWindChill) ?? '30 minutes'}. Cover up, and cut outdoor tasks to 15 minutes.`,
    );
  } else if (maxWindChill <= -12) {
    notes.push(
      `No storm, but the cold is real: wind chill reaches ${Math.round(maxWindChill)} °C. A stalled car or a slip on the step is enough to make this dangerous. Keep the tank above half and a blanket in the boot.`,
    );
  }
  if (totals.snow >= 12) {
    notes.push(
      `${Math.round(totals.snow)} cm of snow will bury side streets and driveways. Snow volume, not depth per hour, is what delays plows, EMS and fuel deliveries. Keep a shoveled path and a cleared vent outside.`,
    );
  }
  if (maxGust >= 60) {
    notes.push(
      `Gusts near ${Math.round(maxGust)} km/h turn loose objects into projectiles and make ladders, roofs and trees unsafe. Stay clear of windows in wind-exposed rooms and keep phones charged while the grid holds.`,
    );
  }
  if (notes.length === 0) {
    notes.push(
      'No serious winter hazard in the next 48 hours. That makes this the best time to close the gaps in your plan: back-up heat, a check-in list, and a full tank.',
    );
  }

  return {
    ssi,
    band,
    hazards: hazardList,
    dominant: hazardList[0],
    onsetT: onset ? onset.hour.t : null,
    clearT: clear ? clear.hour.t : null,
    peakT: peak.hour.t,
    peakScore: Math.round(peak.score),
    hazardousHours,
    maxWindChill: Math.round(maxWindChill * 10) / 10,
    totalSnow: Math.round(totals.snow * 10) / 10,
    iceMm: Math.round(totals.ice * 10) / 10,
    minTemp: Math.round(Math.min(...scored.map((s) => s.hour.temp)) * 10) / 10,
    maxGust: Math.round(maxGust),
    milestones,
    notes,
  };
}
