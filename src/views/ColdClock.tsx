import { ArrowRight, Clock, Flame, Snowflake, TimerReset } from 'lucide-react';
import type { Assessment, ColdClock as ClockModel, Household, WeatherFeed } from '../lib/types';
import { duration, fmtDayTime, temp as t, tempUnit } from '../lib/format';
import { Link } from '../lib/router';
import { Field, Notice, PageHead, Panel, Segmented, Stat } from '../components/ui';
import { TempCurve } from '../components/charts';
import { useSettings } from '../lib/settings';

export function ColdClockView({
  clock,
  assessment,
  feed,
  household,
  clockOpts,
  setClockOpts,
  updateHousehold,
  now,
}: {
  clock: ClockModel;
  assessment: Assessment;
  feed: WeatherFeed;
  household: Household;
  clockOpts: { holdHours: number; startTemp: number };
  setClockOpts: (next: { holdHours: number; startTemp: number }) => void;
  updateHousehold: (patch: Partial<Household>) => void;
  now: number;
}) {
  const { unit, tz } = useSettings();
  const stay = clock.stayHours;
  const verdict =
    stay === null || stay > 48
      ? 'You can probably stay'
      : stay <= 6
        ? 'Leave before the cold sets in'
        : stay <= 24
          ? 'You have less than a day'
          : 'Stay put and keep watch';
  const verdictTone = stay !== null && stay <= 24 ? 'danger' : stay !== null && stay <= 48 ? 'warn' : 'info';
  const leaveAt = stay !== null ? now + stay * 3_600_000 : null;

  const coldest = Math.min(...feed.hours.slice(0, 72).map((h) => h.temp));

  return (
    <>
      <PageHead
        eyebrow="COLD CLOCK · Outage simulator"
        title="The cold clock"
        sub="Heat fails, the house starts to cool, and a room below our 12 °C planning line becomes a medical problem. This model runs your actual building against the actual forecast, hour by hour, until the pipes or the people are at risk."
        actions={
          <Link to="/brief" className="btn btn--primary">
            Add to brief
            <ArrowRight size={14} />
          </Link>
        }
      />

      <div className="grid grid--4" style={{ marginBottom: 16 }}>
        <Stat
          label="Safe to stay"
          value={duration(stay)}
          tone={stay !== null && stay <= 24 ? 'bad' : 'ice'}
          note={leaveAt ? `Indoor air hits the 12 °C line at ${fmtDayTime(leaveAt, tz, now)}` : 'Beyond the 72-hour run'}
        />
        <Stat
          label="Pipes freeze"
          value={duration(clock.pipeHours)}
          tone="warm"
          note={clock.burstHours !== null ? `Burst risk at ${duration(clock.burstHours)}` : 'Burst risk beyond 72 h'}
        />
        <Stat
          label="Indoor at 24 h"
          value={t(clock.temp24, unit).replace('°', '')}
          unit={tempUnit(unit)}
          note={`Start ${t(clockOpts.startTemp, unit, true)} · outdoors ${t(coldest, unit, true)}`}
        />
        <Stat
          label="Building model"
          value={clock.tauHours}
          unit="h"
          note={`${household.insulation} insulation · ${household.building} · τ`}
        />
      </div>

      <div className="grid grid--situation">
        <div className="stack">
          <Panel
            title="Indoor temperature, no heat"
            icon={<TimerReset size={14} />}
            hint={`${feed.source === 'live' ? 'LIVE FORECAST' : 'DRILL'} · 72 H`}
            reticle
          >
            <TempCurve
              samples={clock.samples}
              clock={clock}
              unit={unit}
              tz={tz}
              now={now}
              holdHours={clockOpts.holdHours}
            />
          </Panel>

          <Panel title="Milestones" icon={<Clock size={14} />}>
            <div className="stack" style={{ gap: 0 }}>
              <div className="kv">
                <span>Comfortable (18 °C)</span>
                <span>{clock.samples.find((s) => s.indoor <= 18) ? `+${duration((clock.samples.find((s) => s.indoor <= 18)!.t - now) / 3_600_000)}` : 'holds'}</span>
              </div>
              <div className="kv">
                <span>Planning line for vulnerable adults (12 °C)</span>
                <span>{duration(clock.stayHours)}</span>
              </div>
              <div className="kv">
                <span>Pipe cavity below freezing</span>
                <span>{duration(clock.pipeHours)}</span>
              </div>
              <div className="kv">
                <span>Burst risk (pipe −4 °C)</span>
                <span>{duration(clock.burstHours)}</span>
              </div>
              <div className="kv">
                <span>Indoor at 48 h</span>
                <span>{t(clock.temp48, unit, true)}</span>
              </div>
            </div>
          </Panel>

          <Panel title="When the heat stops" icon={<Clock size={14} />} hint="DO THESE AT ONSET">
            <ul className="small muted" style={{ margin: 0, paddingLeft: 16, lineHeight: 1.65 }}>
              <li>Close every window, close interior doors, and hang blankets over the coldest glass.</li>
              <li>Open the cabinet doors on exterior walls so warm room air reaches the pipes.</li>
              <li>Run a pencil-thin trickle from the faucet farthest from the main. Moving water freezes slower.</li>
              <li>Know where the main water shut-off is. If the house drops below 5 °C, shut it off and drain the lines.</li>
              <li>Never burn a grill, camp stove or generator indoors. Carbon monoxide kills faster than cold.</li>
            </ul>
            <p className="tiny dim" style={{ marginTop: 10 }}>
              Storm severity {assessment.ssi}/100 · outdoor low {t(coldest, unit, true)} ·{' '}
              {assessment.hazardousHours} hazardous hours in the next 48.
            </p>
          </Panel>
        </div>

        <div className="stack">
          <Panel title="Verdict" icon={<Snowflake size={14} />} hint="IF THE GRID FAILS">
            <div className="num" style={{ fontSize: 30, lineHeight: 1.05, textTransform: 'uppercase' }}>
              {verdict}
            </div>
            <p className="small muted" style={{ marginTop: 8 }}>
              {stay === null
                ? 'With this building and forecast, the indoor temperature stays above the safe limit for the whole 72-hour window.'
                : `Indoor air reaches our 12 °C planning line after about ${duration(stay)}. At that point an older adult or a person with a heart condition is at real risk, even in bed. This threshold is a planning aid, not an official limit.`}
            </p>
            {verdictTone === 'danger' ? (
              <div style={{ marginTop: 12 }}>
                <Notice tone="danger">
                  Plan to leave before {leaveAt ? fmtDayTime(leaveAt, tz, now) : 'the safe window closes'}. Pack medicine,
                  phone charger and warm layers now. Do not wait for the room to feel cold.
                </Notice>
              </div>
            ) : (
              <div style={{ marginTop: 12 }}>
                <Notice tone="info">
                  Line up one warm place you can reach on foot or by car, and one person who will call you. A plan is
                  cheaper than a rescue.
                </Notice>
              </div>
            )}
          </Panel>

          <Panel title="Assumptions" icon={<Flame size={14} />} hint="EDITABLE">
            <div className="stack">
              <Field label={`Starting indoor temperature · ${t(clockOpts.startTemp, unit, true)}`} htmlFor="start-temp">
                <input
                  id="start-temp"
                  className="range"
                  type="range"
                  min={12}
                  max={24}
                  step={1}
                  value={clockOpts.startTemp}
                  onChange={(e) => setClockOpts({ ...clockOpts, startTemp: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: '#7dd3fc' }}
                />
              </Field>

              <Field label="Backup heat" hint="How long a safe indoor heater can hold 18 °C before fuel runs out.">
                <Segmented
                  ariaLabel="Backup heat runtime"
                  value={String(clockOpts.holdHours)}
                  onChange={(value) => setClockOpts({ ...clockOpts, holdHours: Number(value) })}
                  options={[
                    { value: '0', label: 'None' },
                    { value: '4', label: '4 h' },
                    { value: '8', label: '8 h' },
                    { value: '16', label: '16 h' },
                  ]}
                />
              </Field>

              <div className="grid grid--2" style={{ gap: 10 }}>
                <Field label="Insulation" htmlFor="clock-ins">
                  <select
                    id="clock-ins"
                    className="select"
                    value={household.insulation}
                    onChange={(e) => updateHousehold({ insulation: e.target.value as Household['insulation'] })}
                  >
                    <option value="poor">Poor</option>
                    <option value="average">Average</option>
                    <option value="good">Good</option>
                  </select>
                </Field>
                <Field label="Building" htmlFor="clock-bld">
                  <select
                    id="clock-bld"
                    className="select"
                    value={household.building}
                    onChange={(e) => updateHousehold({ building: e.target.value as Household['building'] })}
                  >
                    <option value="house">Detached house</option>
                    <option value="townhouse">Townhouse</option>
                    <option value="apartment">Apartment</option>
                    <option value="mobile">Mobile home</option>
                  </select>
                </Field>
              </div>

              <p className="tiny dim" style={{ margin: 0 }}>
                Model: first-order cooling, τ = {clock.tauHours} h, starting at {t(clockOpts.startTemp, unit, true)}.
                The pipe cavity sits between indoor and outdoor air (factor {clock.pipeFactor.toFixed(2)}). Wind,
                sun and warm neighbours change real results. The 12 °C line is a planning threshold for vulnerable
                adults, not an official limit. This is an estimate to plan with, not a guarantee.
              </p>
            </div>
          </Panel>

        </div>
      </div>
    </>
  );
}
