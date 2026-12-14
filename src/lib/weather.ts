import type { HourPoint, Place, WeatherFeed } from './types';

/** Wind chill, Environment Canada metric formula (°C, km/h). */
export function windChill(tempC: number, windKmh: number) {
  if (tempC > 10 || windKmh < 4.8) return tempC;
  const v = windKmh ** 0.16;
  return 13.12 + 0.6215 * tempC - 11.37 * v + 0.3965 * tempC * v;
}

const FREEZING_CODES = new Set([56, 57, 66, 67]);
const RAIN_CODES = new Set([51, 53, 55, 61, 63, 65, 80, 81, 82]);

export function isFreezing(code: number, tempC: number, precip: number) {
  if (precip <= 0) return false;
  if (FREEZING_CODES.has(code)) return true;
  return tempC <= -0.5 && (RAIN_CODES.has(code) || code === 45 || code === 48);
}

interface OpenMeteoHourly {
  time: string[];
  temperature_2m: number[];
  precipitation: number[];
  snowfall: number[];
  weather_code: number[];
  wind_speed_10m: number[];
  wind_gusts_10m: number[];
}

interface OpenMeteoResponse {
  utc_offset_seconds: number;
  timezone: string;
  hourly: OpenMeteoHourly;
}

const round = (v: number) => Math.round(v * 10) / 10;

export function toHours(payload: OpenMeteoResponse, now = Date.now()): HourPoint[] {
  const offset = payload.utc_offset_seconds * 1000;
  const h = payload.hourly;
  const points: HourPoint[] = [];

  for (let i = 0; i < h.time.length; i += 1) {
    const t = Date.parse(`${h.time[i]}:00Z`) - offset;
    const temp = round(h.temperature_2m[i] ?? 0);
    const wind = round(h.wind_speed_10m[i] ?? 0);
    const gust = round(Math.max(h.wind_gusts_10m[i] ?? 0, wind));
    const code = Math.round(h.weather_code[i] ?? 0);
    const precip = Math.max(0, h.precipitation[i] ?? 0);
    const snow = Math.max(0, h.snowfall[i] ?? 0);
    points.push({ t, temp, feels: round(windChill(temp, gust)), wind, gust, precip, snow, code });
  }

  const cutoff = now - 60 * 60 * 1000;
  const start = points.findIndex((p) => p.t >= cutoff);
  const trimmed = start > 0 ? points.slice(start) : points;
  return trimmed.slice(0, 96);
}

export async function fetchForecast(place: Pick<Place, 'latitude' | 'longitude'>): Promise<WeatherFeed> {
  const params = new URLSearchParams({
    latitude: place.latitude.toFixed(4),
    longitude: place.longitude.toFixed(4),
    hourly: 'temperature_2m,precipitation,snowfall,weather_code,wind_speed_10m,wind_gusts_10m',
    current: 'temperature_2m,weather_code,wind_speed_10m',
    timezone: 'auto',
    forecast_days: '5',
    wind_speed_unit: 'kmh',
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
  if (!res.ok) throw new Error(`Forecast request failed (${res.status})`);
  const data = (await res.json()) as OpenMeteoResponse;
  const hours = toHours(data);
  if (hours.length < 24) throw new Error('Forecast returned too little data');
  return {
    hours,
    tz: data.timezone,
    fetchedAt: Date.now(),
    source: 'live',
    label: 'Live forecast',
    live: true,
  };
}

interface GeocodeResponse {
  results?: {
    name: string;
    latitude: number;
    longitude: number;
    admin1?: string;
    country_code?: string;
    timezone?: string;
  }[];
}

export async function searchPlaces(query: string): Promise<Place[]> {
  if (query.trim().length < 2) return [];
  const params = new URLSearchParams({
    name: query.trim(),
    count: '6',
    language: 'en',
    format: 'json',
  });
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`);
  if (!res.ok) throw new Error(`Place search failed (${res.status})`);
  const data = (await res.json()) as GeocodeResponse;
  return (data.results ?? []).map((r) => ({
    name: r.name,
    admin: [r.admin1, r.country_code].filter(Boolean).join(', '),
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

export async function locateMe(): Promise<Place> {
  if (!('geolocation' in navigator)) throw new Error('This device has no location service');
  const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      timeout: 10_000,
      maximumAge: 5 * 60_000,
    });
  });
  const { latitude, longitude } = pos.coords;
  let name = `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`;
  let admin: string | undefined;
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
    );
    if (res.ok) {
      const data = (await res.json()) as { city?: string; locality?: string; principalSubdivision?: string };
      name = data.city || data.locality || name;
      admin = data.principalSubdivision;
    }
  } catch {
    /* name stays as coordinates */
  }
  return { name, admin, latitude, longitude };
}
