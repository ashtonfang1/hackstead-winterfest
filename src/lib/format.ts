import type { ActionWhen, Band } from './types';
import type { Unit } from './settings';

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const round = (value: number, digits = 0) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

export function temp(celsius: number, unit: Unit, withUnit = false) {
  const value = unit === 'f' ? celsius * 1.8 + 32 : celsius;
  const rounded = Math.abs(value) >= 100 ? Math.round(value) : round(value, 1);
  const body = `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}°`;
  return withUnit ? body + (unit === 'f' ? 'F' : 'C') : body;
}

export function tempUnit(unit: Unit) {
  return unit === 'f' ? '°F' : '°C';
}

export function metres(value: number) {
  return value >= 1000 ? `${round(value / 1000, 2)} km` : `${Math.round(value)} m`;
}

export function duration(hours: number | null) {
  if (hours === null || !Number.isFinite(hours)) return '—';
  if (hours <= 0) return 'now';
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h >= 48) return `${Math.floor(h / 24)}d ${h % 24}h`;
  if (h === 0) return `${m}m`;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function relative(target: number, now: number) {
  const delta = target - now;
  const abs = Math.abs(delta);
  if (abs < 45 * 60 * 1000) return 'now';
  const h = Math.floor(abs / 3_600_000);
  const m = Math.round((abs % 3_600_000) / 60_000);
  const body = h >= 48 ? `${Math.floor(h / 24)}d` : h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
  return delta >= 0 ? `in ${body}` : `${body} ago`;
}

export function fmtTime(t: number, tz: string) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: tz,
    }).format(t);
  } catch {
    return new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
}

export function fmtDay(t: number, tz: string, now = Date.now()) {
  try {
    const day = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: tz }).format(t);
    const today = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: tz }).format(now);
    return day === today ? 'Today' : day;
  } catch {
    return new Date(t).toLocaleDateString([], { weekday: 'short' });
  }
}

export function fmtDayTime(t: number, tz: string, now = Date.now()) {
  return `${fmtDay(t, tz, now)} ${fmtTime(t, tz)}`;
}

export function dayKey(t: number, tz: string) {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(t);
  } catch {
    return new Date(t).toDateString();
  }
}

/* "M. Alvarez" becomes "Alvarez" so a call script can say "Hi Alvarez". */
export function shortName(name: unknown) {
  const clean = typeof name === 'string' ? name.trim() : '';
  if (!clean) return 'neighbour';
  const parts = clean.split(/\s+/);
  const first = parts[0];
  if (first.toLowerCase() === 'the' && parts[1]) return parts[1];
  if (/^[A-Za-z]\.$/.test(first) && parts.length > 1) return parts[parts.length - 1];
  return first;
}

export function actionWindow(
  when: ActionWhen,
  prepT: number | null,
  onsetT: number | null,
  now: number,
  tz: string,
) {
  switch (when) {
    case 'now':
      return 'Do today';
    case 'prep':
      return prepT && prepT - now > 20 * 60_000 ? `Before ${fmtDayTime(prepT, tz, now)}` : 'Do now';
    case 'onset':
      return onsetT ? 'When it arrives' : 'At the start';
    default:
      return 'During the outage';
  }
}

/* "Start calls 18 hours ago before the storm" is nonsense. Say "now" once
   the 18-hour call window is already open. */
export function callStartLine(onsetT: number | null, now: number, tz: string) {
  if (onsetT === null) return 'Start calls today, and again after the peak.';
  const prep = onsetT - 18 * 3_600_000;
  if (prep <= now) return 'The call window is open. Start calls now, and again after the peak.';
  return `Start calls ${relative(prep, now)} (${fmtDayTime(prep, tz, now)}), and again after the peak.`;
}

export const BAND_LABEL: Record<Band, string> = {
  low: 'Low',
  elevated: 'Elevated',
  high: 'High',
  severe: 'Severe',
};

export function bandFor(score: number): Band {
  if (score >= 75) return 'severe';
  if (score >= 50) return 'high';
  if (score >= 25) return 'elevated';
  return 'low';
}

export function plural(count: number, one: string, many = `${one}s`) {
  return count === 1 ? one : many;
}

export function frostbite(feels: number): string | null {
  if (feels <= -48) return '2 min';
  if (feels <= -40) return '5 min';
  if (feels <= -28) return '10 min';
  if (feels <= -18) return '30 min';
  return null;
}

export function uid() {
  return Math.random().toString(36).slice(2, 9);
}
