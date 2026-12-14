import { useRef } from 'react';
import {
  Check,
  Database,
  Download,
  MapPin,
  ShieldCheck,
  Smartphone,
  Snowflake,
  Trash2,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { Profile } from '../lib/types';
import { SCENARIOS, drillBlurb, type ScenarioId } from '../lib/drill';
import { Link } from '../lib/router';
import { Field, PageHead, Panel, Segmented } from '../components/ui';
import { useSettings } from '../lib/settings';
import { parseProfileFile, profileToJson } from '../lib/storage';
import { countdownProgress, homeProgress, kitProgress } from '../lib/readiness';

export function Settings({
  profile,
  onOpenLocations,
  setDrill,
  onReset,
  onImport,
  online,
  canInstall,
  installed,
  onInstall,
  toast,
}: {
  profile: Profile;
  onOpenLocations: () => void;
  setDrill: (drill: ScenarioId | null) => void;
  onReset: () => void;
  onImport: (profile: Profile) => void;
  online: boolean;
  canInstall: boolean;
  installed: boolean;
  onInstall: () => Promise<boolean>;
  toast: (message: string) => void;
}) {
  const { unit, setUnit } = useSettings();
  const place = profile.place;
  const fileRef = useRef<HTMLInputElement>(null);
  const contactCount = [
    profile.contacts.utility,
    profile.contacts.warmingCenter,
    profile.contacts.hospital,
    profile.contacts.outOfArea,
    profile.contacts.pharmacy,
  ].filter(Boolean).length;
  const kit = kitProgress(profile.done, profile.household);
  const home = homeProgress(profile.done, profile.household);
  const countdown = countdownProgress(profile.done);

  const live = () => {
    if (!place) {
      onOpenLocations();
      return;
    }
    setDrill(null);
    toast('Live weather on');
  };

  const runDrill = (id: ScenarioId, name: string) => {
    setDrill(id);
    toast(`${name} drill loaded`);
  };

  const reset = () => {
    const ok = window.confirm(
      'Clear the household profile, neighbours, contacts, log, checklists and plan from this browser? This cannot be undone. Download a backup first if you want to keep it.',
    );
    if (!ok) return;
    onReset();
    toast('Saved data cleared');
  };

  const exportData = () => {
    const blob = new Blob([profileToJson(profile)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `frostline-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast('Backup downloaded');
  };

  const importData = async (file: File | undefined) => {
    if (!file) return;
    const raw = await file.text();
    const next = parseProfileFile(raw);
    if (!next) {
      toast('That file is not a Frostline backup');
      return;
    }
    onImport(next);
  };

  const install = async () => {
    const ok = await onInstall();
    toast(ok ? 'Frostline installed' : 'Install was dismissed');
  };

  return (
    <>
      <PageHead
        eyebrow="SYSTEM · Settings"
        title="Set it up once"
        sub="Location, units, training drills, offline access and the data saved in this browser. No account, no tracking, no server copy."
        actions={
          <Link to="/" className="btn btn--ghost">
            Back to today
          </Link>
        }
      />

      <div className="grid grid--household">
        <div className="stack">
          <Panel
            title="Location"
            icon={<MapPin size={14} />}
            hint={profile.drill ? 'DRILL' : place ? 'LIVE' : 'NOT SET'}
          >
            {place ? (
              <div className="stack" style={{ gap: 0 }}>
                <div className="kv">
                  <span>Place</span>
                  <span>{place.name}</span>
                </div>
                {place.admin && (
                  <div className="kv">
                    <span>Region</span>
                    <span>{place.admin}</span>
                  </div>
                )}
                <div className="kv">
                  <span>Coordinates</span>
                  <span>
                    {place.latitude.toFixed(3)}, {place.longitude.toFixed(3)}
                  </span>
                </div>
                <div className="kv">
                  <span>Forecast</span>
                  <span>{profile.drill ? 'Training drill' : 'Live, Open-Meteo'}</span>
                </div>
              </div>
            ) : (
              <p className="small muted">No place set. Frostline needs a city or town to read a forecast.</p>
            )}

            <div className="row" style={{ marginTop: 12, gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn" onClick={onOpenLocations}>
                {place ? 'Change location' : 'Set a location'}
              </button>
              {profile.drill && (
                <button type="button" className="btn btn--primary" onClick={live}>
                  Use live weather
                </button>
              )}
            </div>
          </Panel>

          <Panel title="Training drills" icon={<Snowflake size={14} />} hint="SIMULATED STORMS">
            <p className="tiny dim" style={{ marginBottom: 10 }}>
              When the real weather is calm, run a drill. Every drill is marked as a drill in the header and on the
              brief. Live weather is never mixed with drill data.
            </p>
            <div className="drill-list">
              <button type="button" className="drill-btn" aria-pressed={profile.drill === null} onClick={live}>
                <span>
                  <strong>Live weather</strong>
                  <span>The real forecast for {place ? place.name : 'your location'}.</span>
                </span>
                {profile.drill === null && <Check size={15} />}
              </button>
              {SCENARIOS.map((scenario) => (
                <button
                  key={scenario.id}
                  type="button"
                  className="drill-btn"
                  aria-pressed={profile.drill === scenario.id}
                  onClick={() => runDrill(scenario.id, scenario.name)}
                >
                  <span>
                    <strong>{scenario.name}</strong>
                    <span>{drillBlurb(scenario.id)}</span>
                  </span>
                  {profile.drill === scenario.id && <Check size={15} />}
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="Units" hint="DISPLAY ONLY">
            <Field
              label="Temperature"
              hint="Both units show the same model. Wind chill and the cold clock convert together."
            >
              <Segmented
                ariaLabel="Temperature unit"
                value={unit}
                onChange={setUnit}
                options={[
                  { value: 'c', label: 'Celsius · °C' },
                  { value: 'f', label: 'Fahrenheit · °F' },
                ]}
              />
            </Field>
          </Panel>
        </div>

        <div className="stack">
          <Panel
            title="Offline access"
            icon={online ? <Wifi size={14} /> : <WifiOff size={14} />}
            hint={online ? 'ONLINE' : 'OFFLINE'}
          >
            <div className="status-row">
              <span className={`status-light ${online ? 'status-light--on' : 'status-light--off'}`} />
              <div>
                <strong>{online ? 'Connected' : 'No connection'}</strong>
                <p className="tiny dim">
                  {online
                    ? 'Live weather updates while you are online.'
                    : 'Saved pages, guides, timers, contacts and your plan still work.'}
                </p>
              </div>
            </div>
            <p className="small muted" style={{ marginTop: 10 }}>
              Frostline stores the app and the guides on this device, so a lost connection does not take the plan with
              it. Live weather needs a connection; the last forecast stays readable.
            </p>
            <div className="row" style={{ marginTop: 10, gap: 8, flexWrap: 'wrap' }}>
              {installed ? (
                <span className="chip">
                  <ShieldCheck size={11} />
                  Installed on this device
                </span>
              ) : canInstall ? (
                <button type="button" className="btn btn--sm" onClick={install}>
                  <Smartphone size={13} />
                  Install Frostline
                </button>
              ) : (
                <span className="chip">
                  <Smartphone size={11} />
                  Add to home screen from your browser menu
                </span>
              )}
            </div>
          </Panel>

          <Panel title="Your data" icon={<Database size={14} />} hint="LOCAL STORAGE">
            <div className="stack" style={{ gap: 0 }}>
              <div className="kv">
                <span>Household</span>
                <span>{profile.household.name || 'Unnamed'}</span>
              </div>
              <div className="kv">
                <span>Neighbours</span>
                <span>{profile.neighbors.length}</span>
              </div>
              <div className="kv">
                <span>Contacts saved</span>
                <span>{contactCount} of 5</span>
              </div>
              <div className="kv">
                <span>Kit / home / countdown</span>
                <span>
                  {kit.done}/{kit.total} · {home.done}/{home.total} · {countdown.done}/{countdown.total}
                </span>
              </div>
              <div className="kv">
                <span>Log entries</span>
                <span>{profile.log.length}</span>
              </div>
            </div>
            <p className="tiny dim" style={{ marginTop: 10 }}>
              Everything lives in this browser's local storage. Clearing site data removes it. Download a backup before
              you reset or change devices.
            </p>
            <div className="row" style={{ marginTop: 10, gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--sm" onClick={exportData}>
                <Download size={13} />
                Download backup
              </button>
              <button type="button" className="btn btn--sm" onClick={() => fileRef.current?.click()}>
                <Upload size={13} />
                Restore backup
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={(e) => {
                  void importData(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
            <button
              type="button"
              className="btn btn--sm"
              style={{ marginTop: 10, color: 'var(--red)' }}
              onClick={reset}
            >
              <Trash2 size={13} />
              Clear saved data
            </button>
          </Panel>

          <Panel title="About Frostline" hint="V2.0">
            <p className="small muted">
              Frostline is a planning aid built for Hackstead: Winterfest. It reads a forecast, scores the risk to a
              household, models a heat outage and turns a street into a call tree. It also keeps the household kit,
              home check, emergency playbooks and guides offline.
            </p>
            <p className="tiny dim" style={{ marginTop: 8 }}>
              Weather and geocoding by{' '}
              <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
                Open-Meteo
              </a>
              . It does not replace an official weather warning, a utility notice or a call to 911.
            </p>
            <div className="row" style={{ marginTop: 10, gap: 8, flexWrap: 'wrap' }}>
              <Link to="/guides" className="btn btn--ghost btn--sm">
                Safety guides
              </Link>
              <Link to="/clock" className="btn btn--ghost btn--sm">
                How the cold clock works
              </Link>
              <Link to="/brief" className="btn btn--ghost btn--sm">
                See the brief
              </Link>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
