import type {
  Assessment,
  ColdClock,
  Contacts,
  Household,
  HouseholdRisk,
  LogEntry,
  Neighbor,
  Place,
  RankedNeighbor,
} from './types';
import { BAND_LABEL, fmtDayTime, plural } from './format';
import type { Unit } from './settings';
import { temp as t } from './format';

export interface BriefInput {
  place: Place | null;
  feedLabel: string;
  live: boolean;
  assessment: Assessment;
  household: Household;
  risk: HouseholdRisk;
  clock: ColdClock;
  neighbors: Neighbor[];
  ranked: RankedNeighbor[];
  contacts: Contacts;
  unit: Unit;
  tz: string;
  now: number;
  accessNote: string;
  meetingPoint: string;
  log: LogEntry[];
}

export function buildBriefText(input: BriefInput): string {
  const { place, assessment, household, risk, clock, ranked, contacts, unit, tz, now, accessNote, meetingPoint, log } =
    input;
  const lines: string[] = [];
  const add = (line = '') => lines.push(line);

  add('FROSTLINE — WINTER INCIDENT BRIEF');
  add(`Generated ${fmtDayTime(now, tz, now)}`);
  add(`Location: ${place ? `${place.name}${place.admin ? `, ${place.admin}` : ''}` : 'not set'}`);
  add(`Source: ${input.feedLabel}${input.live ? '' : ' (simulated training data)'}`);
  add('');
  add(`STORM SEVERITY ${assessment.ssi}/100 — ${BAND_LABEL[assessment.band].toUpperCase()}`);
  add(
    `Peak ${fmtDayTime(assessment.peakT, tz, now)} · wind chill ${t(assessment.maxWindChill, unit, true)} · gusts ${assessment.maxGust} km/h`,
  );
  add(`Snow ${assessment.totalSnow} cm · ice ${assessment.iceMm} mm · ${assessment.hazardousHours} hazardous hours`);
  add(`Dominant hazard: ${assessment.dominant.label}`);
  add('');
  add(`HOUSEHOLD: ${household.name || 'Unnamed'}`);
  add(
    `Address: ${household.addressLine || (place ? `${place.name}${place.admin ? `, ${place.admin}` : ''}` : 'not set')}`,
  );
  add(`Household phone: ${household.phone || 'not set'}`);
  add(
    `${household.adults} ${plural(household.adults, 'adult')}, ${household.seniors} aged 65+, ${household.children} under 5 · ${household.pets} ${plural(household.pets, 'pet')}`,
  );
  if (household.medicalNotes) add(`Medical notes: ${household.medicalNotes}`);
  add(
    `Heat: ${household.heat} · Building: ${household.building} / ${household.insulation} insulation · EMS ${household.emsMinutes} min`,
  );
  add(
    `Risk ${risk.score}/100 — ${BAND_LABEL[risk.band]} (storm ${risk.exposure} · vulnerability ${risk.vulnerability})`,
  );
  const flags = risk.factors.filter((f) => f.points > 0).slice(0, 5).map((f) => f.label);
  if (flags.length) add(`Top factors: ${flags.join('; ')}`);
  add('');
  add('IF THE POWER FAILS');
  add(
    `Safe-to-stay ${clock.stayHours === null ? 'beyond 72 h' : `${Math.round(clock.stayHours)} h`} before indoor air reaches the 12 °C planning line (${t(clock.temp24, unit, true)} at 24 h).`,
  );
  add(
    '12 °C is a planning threshold for vulnerable adults, not an official limit.',
  );
  add(
    `Pipes reach freezing ${clock.pipeHours === null ? 'beyond 72 h' : `in ${Math.round(clock.pipeHours)} h`}; burst risk ${clock.burstHours === null ? 'beyond 72 h' : `${Math.round(clock.burstHours)} h`}.`,
  );
  add(`Model: ${clock.tauHours} h thermal time constant, pipe exposure factor ${clock.pipeFactor.toFixed(2)}.`);
  add('');
  add('CHECK-IN NETWORK');
  if (ranked.length === 0) {
    add('No neighbours listed.');
  } else {
    ranked.forEach((n, i) => {
      const bits = [
        `${i + 1}. ${n.name}`,
        n.phone || 'no phone',
        `${n.distanceM} m away`,
        n.status === 'help' ? 'NEEDS HELP' : n.status === 'safe' ? 'safe' : 'not checked',
        n.reasons.length ? n.reasons.join(', ') : 'no flags',
      ];
      if (n.note) bits.push(n.note);
      add(bits.join(' · '));
    });
    const help = ranked.filter((n) => n.status === 'help');
    if (help.length) add(`ACTION: reach ${help.map((n) => n.name).join(', ')} first.`);
  }
  add('');
  add('CONTACTS');
  add(`Emergency: 911 (US/Canada)`);
  add(`Utility outage line: ${contacts.utility || 'not set'}`);
  add(`Warming centre: ${contacts.warmingCenter || 'not set'}`);
  add(`Nearest hospital: ${contacts.hospital || 'not set'}`);
  add(`Out-of-area check-in: ${contacts.outOfArea || 'not set'}`);
  add(`Pharmacy: ${contacts.pharmacy || 'not set'}`);
  add('');
  add('ACCESS AND COMMUNICATION');
  add(`Meeting place: ${meetingPoint || 'not set'}`);
  add(`Access notes: ${accessNote || 'not set'}`);
  add('');
  if (log.length > 0) {
    add('RECENT LOG');
    for (const entry of log.slice(0, 6)) {
      add(`- ${fmtDayTime(entry.t, tz, now)} — ${entry.text}`);
    }
    add('');
  }
  add('Frostline is a planning aid. It does not replace an official warning or 911.');
  return lines.join('\n');
}


