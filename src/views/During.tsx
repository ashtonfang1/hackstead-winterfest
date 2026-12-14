import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Car,
  Check,
  Droplets,
  MapPin,
  Moon,
  Phone,
  Play,
  Power,
  Send,
  Snowflake,
  Square,
  ThermometerSnowflake,
  Utensils,
} from 'lucide-react';
import type {
  Assessment,
  Contacts,
  Household,
  OutageState,
  RankedNeighbor,
  WeatherFeed,
} from '../lib/types';
import { duration, fmtDayTime, metres, shortName, temp as t } from '../lib/format';
import { Link } from '../lib/router';
import { Notice, PageHead, PageTabs, Panel } from '../components/ui';
import { PathArt } from '../components/illustrations';
import { PLAYBOOKS, findPlaybook, type Playbook } from '../data/playbooks';
import { foodWindows } from '../lib/readiness';
import { useSettings } from '../lib/settings';

const PB_ICON: Record<Playbook['icon'], typeof Power> = {
  power: Power,
  cold: Snowflake,
  co: AlertTriangle,
  pipe: Droplets,
  food: Utensils,
  car: Car,
};

function elapsedLabel(hours: number) {
  if (hours < 1 / 60) return 'just now';
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} min`;
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h} h ${String(m).padStart(2, '0')} min`;
}

function dial(number: string) {
  return number.replace(/[^0-9+]/g, '');
}

export function During({
  feed,
  assessment,
  outage,
  setOutage,
  done,
  toggleDone,
  addLog,
  contacts,
  household,
  ranked,
  now,
  toast,
}: {
  feed: WeatherFeed;
  assessment: Assessment;
  outage: OutageState;
  setOutage: (patch: Partial<OutageState>) => void;
  done: string[];
  toggleDone: (id: string) => void;
  addLog: (text: string, kind?: 'note' | 'auto') => void;
  contacts: Contacts;
  household: Household;
  ranked: RankedNeighbor[];
  now: number;
  toast: (message: string) => void;
}) {
  const { unit, tz } = useSettings();
  const [playbookId, setPlaybookId] = useState('outage');
  const [note, setNote] = useState('');
  const playbook = findPlaybook(playbookId) ?? PLAYBOOKS[0];
  const PlaybookIcon = PB_ICON[playbook.icon];

  const running = outage.startedAt !== null && outage.endedAt === null;
  const elapsed = outage.startedAt !== null ? Math.max(0, (now - outage.startedAt) / 3_600_000) : 0;
  const windows = foodWindows(outage.freezer);
  const fridgeLeft = Math.max(0, windows.fridge - elapsed);
  const freezerLeft = Math.max(0, windows.freezer - elapsed);
  const fridgeOver = running && elapsed >= windows.fridge;
  const freezerOver = running && windows.freezer > 0 && elapsed >= windows.freezer;
  const indoor = outage.indoorC;

  const startOutage = () => {
    setOutage({ startedAt: Date.now(), endedAt: null });
    addLog('Power outage started', 'auto');
    toast('Outage clock started');
  };

  const stopOutage = () => {
    setOutage({ endedAt: Date.now() });
    addLog(`Power restored after ${elapsedLabel(elapsed)}`, 'auto');
    toast('Outage clock stopped');
  };

  const quickLog = () => {
    const text = note.trim();
    if (!text) return;
    addLog(text, 'note');
    setNote('');
    toast('Note added to the log');
  };

  const topPeople = ranked.slice(0, 3);

  return (
    <>
      <PageHead
        eyebrow={`DURING · ${feed.live ? 'LIVE WEATHER' : 'TRAINING DRILL'}`}
        title={running ? 'The power is out' : 'When something goes wrong'}
        sub={running ? 'Fridge shut. Heat safe. Phone alive.' : 'Pick one. Do the first step.'}
        actions={
          <>
            <Link to="/log" className="btn btn--ghost">
              Open the log
            </Link>
            <Link to="/guides" className="btn btn--primary">
              All guides
              <ArrowRight size={14} />
            </Link>
          </>
        }
      />
      <PageTabs
        items={[
          { to: '/during', label: 'Right now', active: true },
          { to: '/log', label: 'Incident log', active: false },
          { to: '/guides', label: 'Guides', active: false },
        ]}
      />

      <div className="emergency-bar">
        <a className="emergency-tile emergency-tile--danger" href="tel:911">
          <span className="emergency-icon">
            <Phone size={17} />
          </span>
          <span>
            <strong>Emergency</strong>
            <small>Call 911</small>
          </span>
        </a>
        {contacts.utility ? (
          <a className="emergency-tile" href={`tel:${dial(contacts.utility)}`}>
            <span className="emergency-icon">
              <Power size={17} />
            </span>
            <span>
              <strong>Utility outage line</strong>
              <small>{contacts.utility}</small>
            </span>
          </a>
        ) : (
          <Link className="emergency-tile" to="/plan/household">
            <span className="emergency-icon">
              <Power size={17} />
            </span>
            <span>
              <strong>Utility number</strong>
              <small>Add it in the household profile</small>
            </span>
          </Link>
        )}
        {contacts.warmingCenter ? (
          <a
            className="emergency-tile"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contacts.warmingCenter)}`}
            target="_blank"
            rel="noreferrer"
          >
            <span className="emergency-icon">
              <MapPin size={17} />
            </span>
            <span>
              <strong>Warming centre</strong>
              <small>{contacts.warmingCenter}</small>
            </span>
          </a>
        ) : (
          <a
            className="emergency-tile"
            href="https://www.google.com/maps/search/?api=1&query=warming+centre+near+me"
            target="_blank"
            rel="noreferrer"
          >
            <span className="emergency-icon">
              <MapPin size={17} />
            </span>
            <span>
              <strong>Find a warm place</strong>
              <small>Search near you</small>
            </span>
          </a>
        )}
        <div className="emergency-tile emergency-tile--plain">
          <span className="emergency-icon">
            <ThermometerSnowflake size={17} />
          </span>
          <span>
            <strong>{household.name || 'Your household'}</strong>
            <small>
              {household.adults + household.seniors + household.children} people · {ranked.length} on the street list
            </small>
          </span>
        </div>
      </div>

      <Link to="/night" className="night-banner">
        <span className="night-banner__art">
          <PathArt id="outage" />
          <span className="night-banner__stamp">2 A.M.</span>
        </span>
        <span className="night-banner__copy">
          <strong>Lights out?</strong>
          <small>One action. Big text. Spoken.</small>
        </span>
        <span className="night-banner__cta">
          <Moon size={15} /> Open 2 A.M. <ArrowRight size={14} />
        </span>
      </Link>

      <div className="grid grid--during">
        <div className="stack">
        <Panel
          title="Outage clock"
          icon={<Power size={14} />}
          hint={running ? 'RUNNING' : outage.startedAt ? 'LAST OUTAGE' : 'READY'}
          reticle
        >
          {!outage.startedAt || outage.endedAt ? (
            <>
              {outage.endedAt && outage.startedAt && (
                <div className="outage-restored">
                  <span className="label">Power restored</span>
                  <strong>The last outage lasted {elapsedLabel((outage.endedAt - outage.startedAt) / 3_600_000)}</strong>
                  <span className="tiny dim">Started {fmtDayTime(outage.startedAt, tz, now)}</span>
                </div>
              )}
              <p className="small muted">
                Start the clock when the power fails. It counts the fridge and freezer.
              </p>
              <div className="freezer-pick">
                <span className="label">Freezer load</span>
                <div className="seg" role="group" aria-label="Freezer load">
                  {[
                    { value: 'full', label: 'Full' },
                    { value: 'half', label: 'Half full' },
                    { value: 'none', label: 'No freezer' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className="seg-btn"
                      aria-pressed={outage.freezer === option.value}
                      onClick={() => setOutage({ freezer: option.value as OutageState['freezer'] })}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <button type="button" className="btn btn--primary" style={{ marginTop: 12 }} onClick={startOutage}>
                <Play size={14} />
                Start the outage clock
              </button>
            </>
          ) : (
            <>
              <div className="outage-readout">
                <div>
                  <span className="label">Power has been out for</span>
                  <div className="outage-big">{elapsedLabel(elapsed)}</div>
                  <span className="tiny dim">Started {fmtDayTime(outage.startedAt, tz, now)}</span>
                </div>
                <button type="button" className="btn btn--sm" onClick={stopOutage}>
                  <Square size={12} />
                  Power is back
                </button>
              </div>

              <div className="food-grid">
                <div className={`food-card ${fridgeOver ? 'food-card--over' : ''}`}>
                  <span className="label">Fridge</span>
                  <strong>{fridgeOver ? 'Time is up' : `${duration(fridgeLeft)} left`}</strong>
                  <span className="tiny dim">
                    {fridgeOver
                      ? 'Throw out meat, eggs, milk and leftovers.'
                      : `Safe until ${fmtDayTime(outage.startedAt + windows.fridge * 3_600_000, tz, now)}`}
                  </span>
                  <span className="food-bar">
                    <span style={{ width: `${Math.min(100, (elapsed / windows.fridge) * 100)}%` }} />
                  </span>
                </div>
                <div className={`food-card ${freezerOver ? 'food-card--over' : ''}`}>
                  <span className="label">Freezer · {outage.freezer}</span>
                  <strong>
                    {windows.freezer === 0 ? 'No freezer' : freezerOver ? 'Time is up' : `${duration(freezerLeft)} left`}
                  </strong>
                  <span className="tiny dim">
                    {windows.freezer === 0
                      ? 'Use a cooler with ice.'
                      : freezerOver
                        ? 'Throw out thawed food that warmed above 4 °C.'
                        : `Full 48 h, half 24 h · until ${fmtDayTime(outage.startedAt + windows.freezer * 3_600_000, tz, now)}`}
                  </span>
                  {windows.freezer > 0 && (
                    <span className="food-bar">
                      <span style={{ width: `${Math.min(100, (elapsed / windows.freezer) * 100)}%` }} />
                    </span>
                  )}
                </div>
              </div>

              {(fridgeOver || freezerOver) && (
                <div style={{ marginTop: 12 }}>
                  <Notice tone="danger">
                    Do not taste the food. Throw out perishables that were above 4 °C (40 °F) for more than two hours.
                    Add a note to the log and photograph what you discard.
                  </Notice>
                </div>
              )}

              <div className="row" style={{ marginTop: 12, gap: 8, flexWrap: 'wrap' }}>
                <Link to="/guides/food-safety-outage" className="btn btn--sm">
                  Food safety guide
                </Link>
                <Link to="/guides/stay-warm-without-heat" className="btn btn--ghost btn--sm">
                  Stay warm guide
                </Link>
              </div>
            </>
          )}
                  </Panel>

          <Panel title="If you leave" icon={<MapPin size={14} />} hint="WARM PLACE">
            <p className="small muted">
              Go before 12 °C, or sooner for anyone frail.
            </p>
            <div className="leave-list">
              <span>Medicine and a written list</span>
              <span>Phone, charger and power bank</span>
              <span>Warm layers, boots and a blanket</span>
              <span>ID, cash and the printed brief</span>
            </div>
            <div className="row" style={{ marginTop: 12, gap: 8, flexWrap: 'wrap' }}>
              <Link to="/brief/card" className="btn btn--sm">
                Print the fridge card
              </Link>
              {contacts.warmingCenter ? (
                <a
                  className="btn btn--ghost btn--sm"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contacts.warmingCenter)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open the route
                </a>
              ) : (
                <Link to="/plan/household" className="btn btn--ghost btn--sm">
                  Add a warming centre
                </Link>
              )}
            </div>
            {contacts.outOfArea && (
              <p className="tiny dim" style={{ marginTop: 10 }}>
                Tell your check-in contact: <strong>{contacts.outOfArea}</strong>. Give them the address and a time.
              </p>
            )}
          </Panel>
        </div>

        <div className="stack">
          <Panel title="Is the room safe?" icon={<ThermometerSnowflake size={14} />} hint="INDOOR AIR">
            <label className="field-label" htmlFor="indoor-temp">
              Room temperature
            </label>
            <div className="temp-input">
              <input
                id="indoor-temp"
                className="input input--num"
                type="number"
                inputMode="decimal"
                step="0.5"
                placeholder={unit === 'f' ? '68' : '20'}
                value={indoor === null ? '' : unit === 'f' ? Math.round(indoor * 1.8 + 32) : indoor}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (raw === '') {
                    setOutage({ indoorC: null });
                    return;
                  }
                  const value = Number(raw);
                  if (!Number.isFinite(value)) return;
                  setOutage({ indoorC: unit === 'f' ? (value - 32) / 1.8 : value });
                }}
              />
              <span className="temp-unit">{unit === 'f' ? '°F' : '°C'}</span>
            </div>
            {indoor === null ? (
              <p className="small muted" style={{ marginTop: 10 }}>
                A thermometer costs little and removes the guesswork. Keep the room above 18 °C (65 °F).
              </p>
            ) : indoor >= 18 ? (
              <p className="small" style={{ marginTop: 10, color: 'var(--green)' }}>
                Above 18 °C. Keep the room closed and check again every few hours.
              </p>
            ) : indoor >= 12 ? (
              <p className="small" style={{ marginTop: 10, color: 'var(--amber)' }}>
                Below 18 °C. Add layers, close off unused rooms, and plan a warmer place. {t(12, unit, true)} is the
                leave line for vulnerable people.
              </p>
            ) : (
              <div style={{ marginTop: 10 }}>
                <Notice tone="danger">
                  Below 12 °C (our planning line). Leave for a warmer place if you can. Older adults, babies and people with heart or lung
                  disease are at risk even in bed.
                </Notice>
              </div>
            )}
            <div className="kv" style={{ marginTop: 10 }}>
              <span>Outdoor now</span>
              <span>{t(feed.hours[0]?.temp ?? 0, unit, true)}</span>
            </div>
            <div className="kv">
              <span>Peak storm</span>
              <span>{fmtDayTime(assessment.peakT, tz, now)}</span>
            </div>
          </Panel>

          <Panel title="Three rules" icon={<AlertTriangle size={14} />} hint="DO NOT SKIP">
            <ol className="small muted ordered">
              <li>Keep the fridge and freezer closed.</li>
              <li>Never run a generator, grill or camp stove indoors.</li>
              <li>If the room drops below 12 °C (our planning line), leave.</li>
            </ol>
            <p className="tiny dim" style={{ marginTop: 8 }}>
              Carbon monoxide kills faster than cold. A generator must stay outside, 6 m from every opening.
            </p>
          </Panel>
        </div>
      </div>

      <div className="playbook-section">
        <div className="section-head">
          <div>
            <span className="label">Step-by-step</span>
            <h2 className="section-title">What happened?</h2>
          </div>
          <p className="small dim">Choose the situation. The steps are short on purpose.</p>
        </div>

        <div className="playbook-pick" role="tablist" aria-label="Emergency playbooks">
          {PLAYBOOKS.map((item) => {
            const Icon = PB_ICON[item.icon];
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={playbook.id === item.id}
                className={`playbook-btn playbook-btn--${item.tone}`}
                onClick={() => setPlaybookId(item.id)}
              >
                <span className="playbook-icon">
                  <Icon size={16} />
                </span>
                <span>
                  <strong>{item.short}</strong>
                  <small>{item.summary}</small>
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid--playbook">
          <Panel
            title={playbook.title}
            icon={<PlaybookIcon size={14} />}
            hint={playbook.id === 'co' ? 'LIFE FIRST' : `${playbook.steps.length} STEPS`}
            reticle
          >
            <div className={`playbook-first playbook-first--${playbook.tone}`}>
              <span className="label">First</span>
              <p>{playbook.first}</p>
            </div>
            <div className="playbook-steps">
              {playbook.steps.map((step, index) => {
                const id = `during-${playbook.id}-${index}`;
                const isDone = done.includes(id);
                return (
                  <div className="playbook-step" key={step.title} data-done={isDone}>
                    <span className="step-num">{String(index + 1).padStart(2, '0')}</span>
                    <div className="step-body">
                      <div className="step-title">{step.title}</div>
                      <p className="step-detail">{step.detail}</p>
                    </div>
                    <button
                      type="button"
                      className="action-check"
                      aria-label={isDone ? `Mark ${step.title} not done` : `Mark ${step.title} done`}
                      aria-pressed={isDone}
                      onClick={() => toggleDone(id)}
                    >
                      <Check size={12} strokeWidth={3} />
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="playbook-emergency">
              <Phone size={14} />
              <span>{playbook.emergency}</span>
            </div>
            <Link to={`/guides/${playbook.guide}`} className="btn btn--ghost btn--sm" style={{ marginTop: 12 }}>
              Read the full guide
              <ArrowRight size={12} />
            </Link>
          </Panel>

          <div className="stack">
            <Panel title="Do not do this" icon={<AlertTriangle size={14} />} hint="COMMON MISTAKES">
              <ul className="small muted avoid-list">
                {playbook.dont.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Panel>

            <Panel title="People to check" icon={<Phone size={14} />} hint={`TOP 3 OF ${ranked.length}`}>
              {topPeople.length === 0 ? (
                <p className="small muted">No neighbours yet. Add the two closest doors and anyone who lives alone.</p>
              ) : (
                <div className="check-list">
                  {topPeople.map((n) => (
                    <div className="check-row" key={n.id}>
                      <span className="check-dot" data-s={n.status} />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="check-name">{shortName(n.name)}</div>
                        <div className="tiny dim">{metres(n.distanceM)} away</div>
                      </div>
                      <span className="status-tag" data-s={n.status}>
                        {n.status === 'help' ? 'Needs help' : n.status === 'safe' ? 'Safe' : 'Not checked'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <Link to="/network" className="btn btn--sm" style={{ marginTop: 10 }}>
                Open the street list
              </Link>
            </Panel>

            <Panel title="Add to the log" icon={<Send size={14} />} hint="TIME-STAMPED">
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <input
                  className="input"
                  style={{ flex: 1, minWidth: 140 }}
                  value={note}
                  placeholder="e.g. Called Novak, no answer"
                  onChange={(e) => setNote(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') quickLog();
                  }}
                />
                <button type="button" className="btn btn--sm" onClick={quickLog} disabled={!note.trim()}>
                  Add
                </button>
              </div>
              <p className="tiny dim" style={{ marginTop: 8 }}>
                Notes help with insurance, hand-off and the next shift. Logs stay in this browser.
              </p>
            </Panel>
          </div>
        </div>
      </div>
    </>
  );
}
