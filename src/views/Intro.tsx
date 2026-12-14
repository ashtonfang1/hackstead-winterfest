import { useEffect, useState } from 'react';
import { ArrowRight, LocateFixed, Search, Snowflake, X } from 'lucide-react';
import type { Place, Profile } from '../lib/types';
import { locateMe, searchPlaces } from '../lib/weather';
import { SCENARIOS, drillBlurb, type ScenarioId } from '../lib/drill';

export function Intro({
  mode,
  profile,
  onStart,
  onClose,
}: {
  mode: 'first' | 'change';
  profile: Profile;
  onStart: (place: Place | null, drill: ScenarioId | null) => void;
  onClose?: () => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    let alive = true;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const places = await searchPlaces(query);
        if (alive) setResults(places);
      } catch {
        if (alive) setResults([]);
      } finally {
        if (alive) setSearching(false);
      }
    }, 320);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [query]);

  const locate = async () => {
    setBusy(true);
    setError(null);
    try {
      const place = await locateMe();
      onStart(place, null);
    } catch {
      setError('Location was blocked or timed out. Search for your city instead.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="intro" role="dialog" aria-modal="true" aria-label="Start Frostline">
      <div className="intro-inner">
        {mode === 'change' && onClose && (
          <button
            type="button"
            className="btn btn--icon"
            style={{ position: 'absolute', top: 22, right: 22 }}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        )}

        <div className="intro-left">
          <div className="intro-brand">
            <Snowflake size={26} />
            <strong>Frostline</strong>
          </div>

          <h1 className="intro-title">
            Winter does not
            <br />
            have to be an <em>emergency.</em>
          </h1>
          <p className="intro-lead">
            Frostline reads the next 48 hours of real forecast, scores the risk to your household, checks the kit and
            the home, and shows how long your house stays safe without heat. It also keeps the plan, the guides and the
            timers on your phone when the signal is gone.
          </p>

          <div className="intro-steps">
            <div className="intro-step">
              <span>01 / TODAY</span>
              <h3>See the storm</h3>
              <p>Wind chill, ice, snow and outage risk, scored hour by hour from live data.</p>
            </div>
            <div className="intro-step">
              <span>02 / PREPARE</span>
              <h3>Get ready</h3>
              <p>A kit with real quantities, a room-by-room check and a 72-hour countdown for your people.</p>
            </div>
            <div className="intro-step">
              <span>03 / DURING</span>
              <h3>Act in the outage</h3>
              <p>An outage clock, food windows and short playbooks for cold, carbon monoxide and frozen pipes.</p>
            </div>
            <div className="intro-step">
              <span>04 / STREET</span>
              <h3>Cover the street</h3>
              <p>A phone tree, a walking route and a one-page brief a responder can use.</p>
            </div>
          </div>
        </div>

        <div className="intro-panel">
          <div className="row row--between" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
            <h2>{mode === 'change' ? 'Change location or drill' : 'Pick a real place or a drill'}</h2>
            {profile.place && (
              <span className="chip">
                <Snowflake size={11} />
                {profile.place.name}
              </span>
            )}
          </div>

          <div className="row" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <div className="city-search">
              <div style={{ position: 'relative' }}>
                <Search
                  size={14}
                  style={{ position: 'absolute', left: 11, top: 12, color: 'var(--ink-3)' }}
                  aria-hidden="true"
                />
                <input
                  className="input"
                  style={{ paddingLeft: 32 }}
                  value={query}
                  placeholder="City or town, e.g. Minneapolis"
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search for a city"
                />
              </div>
              {query.trim().length >= 2 && (
                <ul className="city-results">
                  {searching && <li className="small dim" style={{ padding: '8px 10px' }}>Searching…</li>}
                  {!searching && results.length === 0 && (
                    <li className="small dim" style={{ padding: '8px 10px' }}>No place found. Try a bigger town.</li>
                  )}
                  {results.map((place) => (
                    <li key={`${place.latitude}-${place.longitude}`}>
                      <button type="button" onClick={() => onStart(place, null)}>
                        {place.name}
                        <small>{place.admin}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <button type="button" className="btn" onClick={locate} disabled={busy}>
              <LocateFixed size={14} />
              {busy ? 'Locating…' : 'Use my location'}
            </button>
            {profile.place && (
              <button type="button" className="btn btn--ghost" onClick={() => onStart(profile.place, null)}>
                Keep {profile.place.name}
                <ArrowRight size={14} />
              </button>
            )}
          </div>

          {error && (
            <p className="small" style={{ color: 'var(--amber)', marginTop: 10 }}>
              {error}
            </p>
          )}

          <div
            className="row"
            style={{ marginTop: 20, marginBottom: 10, gap: 12 }}
          >
            <span className="label">Or run a training drill</span>
            <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
          </div>

          <div className="scenarios">
            {SCENARIOS.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                className="scenario"
                onClick={() => onStart(profile.place, scenario.id)}
                title={scenario.detail}
              >
                <strong>{scenario.name}</strong>
                <span>{drillBlurb(scenario.id)}</span>
              </button>
            ))}
          </div>

          <div className="intro-foot">
            <span>
              No account. No tracking. Your household and neighbours stay in this browser. The app and the guides work
              offline after the first visit.
              <br />
              Weather by Open-Meteo. Drills are clearly labelled simulations.
            </span>
            {mode === 'change' && onClose && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
