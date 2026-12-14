import {
  ArrowRight,
  Car,
  Clock,
  Flame,
  Footprints,
  Gauge,
  Home,
  RefreshCw,
  Snowflake,
  ThermometerSnowflake,
} from 'lucide-react';
import type { Assessment, WeatherFeed } from '../lib/types';
import { BAND_LABEL, fmtDay, fmtDayTime, fmtTime, relative, temp as t, tempUnit } from '../lib/format';
import { Link } from '../lib/router';
import { BandPill, Meter, Notice, PageHead, Panel, Stat } from '../components/ui';
import { StormChart } from '../components/charts';
import { hourHazards, outageRisk } from '../lib/assess';
import { useSettings } from '../lib/settings';

export function Situation({
  feed,
  assessment,
  onRefresh,
  refreshing,
  now,
  notice,
}: {
  feed: WeatherFeed;
  assessment: Assessment;
  onRefresh: () => void;
  refreshing: boolean;
  now: number;
  notice?: string | null;
}) {
  const { unit, tz } = useSettings();
  const grid = outageRisk(feed.hours);
  const peakIn = relative(assessment.peakT, now);
  const calm = assessment.ssi < 25;
  const next = assessment.milestones.find((m) => m.t > now) ?? assessment.milestones[assessment.milestones.length - 1];
  const nextHours = feed.hours.slice(0, 12);

  const impact = (hour: (typeof feed.hours)[number]) => {
    const h = hourHazards(hour);
    if (h.iceMm > 0.2) return { label: 'Ice', tone: 'danger' };
    if (hour.snow >= 1) return { label: 'Heavy snow', tone: 'danger' };
    if (hour.feels <= -28) return { label: 'Frostbite', tone: 'danger' };
    if (hour.gust >= 50) return { label: 'Strong gusts', tone: 'warn' };
    if (hour.snow > 0.2) return { label: 'Snow', tone: 'warn' };
    if (hour.feels <= -18) return { label: 'Very cold', tone: 'warn' };
    return { label: 'Cold', tone: 'calm' };
  };

  return (
    <>
      <PageHead
        eyebrow={
          <>
            STORM · {feed.label}
            <span className="dim">·</span>
            <span className="mono" style={{ letterSpacing: '0.06em' }}>
              {fmtTime(feed.fetchedAt, tz)}
            </span>
          </>
        }
        title={calm ? 'Calm, for now' : `${BAND_LABEL[assessment.band]} winter weather`}
        sub={
          <>
            {feed.live ? 'Live forecast from Open-Meteo' : 'Simulated storm for training'} for the next 48 hours. Peak
            hazard {peakIn}. Next milestone: <strong>{next.label}</strong> at {fmtDayTime(next.t, tz, now)}.
          </>
        }
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={onRefresh} disabled={refreshing}>
              <RefreshCw size={14} className={refreshing ? 'spin' : ''} />
              {refreshing ? 'Updating' : 'Refresh'}
            </button>
            <Link to="/clock" className="btn">
              <Clock size={14} />
              Outage clock
            </Link>
            <Link to="/plan" className="btn btn--primary">
              My plan
              <ArrowRight size={14} />
            </Link>
          </>
        }
      />

      {notice && (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="warn">{notice}</Notice>
        </div>
      )}

      <div className="grid grid--score">
        <div className={`ssi ssi--${assessment.band}`}>
          <div>
            <div className="ssi-top">
              <span className="ssi-kicker">Storm severity index</span>
              <Snowflake size={16} style={{ opacity: 0.5 }} />
            </div>
            <div className="ssi-number">
              {assessment.ssi}
              <span>/100</span>
            </div>
            <div className="ssi-band">{BAND_LABEL[assessment.band]}</div>
            <div className="ssi-scale" aria-hidden="true">
              {Array.from({ length: 14 }).map((_, i) => (
                <i key={i} className={i < Math.round((assessment.ssi / 100) * 14) ? 'on' : ''} />
              ))}
            </div>
          </div>
          <div className="ssi-foot">
            <span>Peak {fmtDayTime(assessment.peakT, tz, now)}</span>
            <span>{assessment.hazardousHours} hazard h</span>
          </div>
        </div>

        <div className="grid grid--2 stat-grid" style={{ alignContent: 'stretch' }}>
          <Stat
            label="Lowest wind chill"
            value={t(assessment.maxWindChill, unit).replace('°', '')}
            unit={tempUnit(unit)}
            tone={assessment.maxWindChill <= -25 ? 'bad' : 'ice'}
            note={`Air low ${t(assessment.minTemp, unit, true)}`}
          />
          <Stat
            label="Outage risk"
            value={grid}
            unit="%"
            tone={grid >= 60 ? 'bad' : grid >= 35 ? 'warm' : 'plain'}
            note={grid >= 60 ? 'Plan for a blackout' : grid >= 35 ? 'Outages possible' : 'Grid likely holds'}
          />
          <Stat
            label="Snow in 48 h"
            value={assessment.totalSnow.toFixed(assessment.totalSnow < 10 ? 1 : 0)}
            unit="cm"
            note={assessment.totalSnow >= 12 ? 'Plows will be slow' : 'Light to moderate'}
          />
          <Stat
            label="Ice on surfaces"
            value={assessment.iceMm.toFixed(1)}
            unit="mm"
            tone={assessment.iceMm >= 2 ? 'warm' : 'plain'}
            note={assessment.iceMm >= 2 ? 'Lines and steps at risk' : 'Little or none'}
          />
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <Panel title="48-hour outlook" icon={<Gauge size={14} />} hint="WIND CHILL · HOURLY" reticle>
          <StormChart hours={feed.hours} now={now} tz={tz} unit={unit} />
          <div className="row row--between" style={{ marginTop: 10, flexWrap: 'wrap' }}>
            <div className="legend">
              <span>
                <i style={{ background: '#7dd3fc' }} />
                Wind chill
              </span>
              <span>
                <i style={{ background: 'rgba(245,196,81,0.8)' }} />
                Hazard hours
              </span>
              {assessment.totalSnow >= 0.5 && (
                <span>
                  <i style={{ background: 'rgba(165,230,255,0.55)' }} />
                  Snow rate
                </span>
              )}
            </div>
            <span className="tiny dim">Hover for hourly detail</span>
          </div>
        </Panel>
      </div>

      <div style={{ marginTop: 16 }}>
        <Panel title="The next 12 hours" icon={<Clock size={14} />} hint="HOURLY · LOCAL TIME">
          <div className="hour-table-wrap">
            <table className="hour-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Feels like</th>
                  <th>Air</th>
                  <th>Wind</th>
                  <th>Snow</th>
                  <th>What to expect</th>
                </tr>
              </thead>
              <tbody>
                {nextHours.map((hour) => {
                  const tag = impact(hour);
                  return (
                    <tr key={hour.t}>
                      <td className="mono">
                        {fmtDay(hour.t, tz, now)} {fmtTime(hour.t, tz)}
                      </td>
                      <td className="mono ice">{t(hour.feels, unit, true)}</td>
                      <td className="mono">{t(hour.temp, unit, true)}</td>
                      <td className="mono">{Math.round(hour.gust)} km/h</td>
                      <td className="mono">{hour.snow > 0 ? `${hour.snow.toFixed(1)} cm` : '—'}</td>
                      <td>
                        <span className={`impact-tag impact-tag--${tag.tone}`}>{tag.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="tiny dim" style={{ marginTop: 10 }}>
            Wind is the gust speed. “Feels like” uses wind chill. A dash means no snow is expected in that hour.
          </p>
        </Panel>
      </div>

      <div className="grid grid--3" style={{ marginTop: 16 }}>
        <Link to="/guides/winter-driving" className="meaning-card">
          <span className="meaning-icon">
            <Car size={16} />
          </span>
          <span className="meaning-title">Driving</span>
          <span className="meaning-text">
            {assessment.totalSnow >= 5
              ? 'Snow will cover the lanes and hide the ice. Clear the whole car and leave 5–6 seconds of space.'
              : assessment.iceMm >= 0.5
                ? 'Freezing rain makes bridges and steps slick. Delay the drive if you can.'
                : 'Roads look quiet, but shaded corners still hold ice. Slow down and leave extra space.'}
          </span>
          <span className="meaning-link">Winter driving guide <ArrowRight size={11} /></span>
        </Link>

        <Link to="/guides/hypothermia-frostbite" className="meaning-card">
          <span className="meaning-icon">
            <Footprints size={16} />
          </span>
          <span className="meaning-title">Walking and shovelling</span>
          <span className="meaning-text">
            {assessment.maxWindChill <= -25
              ? `Wind chill reaches ${t(assessment.maxWindChill, unit, true)}. Cover your skin and keep outdoor tasks under 15 minutes.`
              : 'Steps and sidewalks refreeze after sunset. Wear boots with grip and take short rests while shovelling.'}
          </span>
          <span className="meaning-link">Cold injury guide <ArrowRight size={11} /></span>
        </Link>

        <Link to="/clock" className="meaning-card">
          <span className="meaning-icon">
            <Home size={16} />
          </span>
          <span className="meaning-title">The house</span>
          <span className="meaning-text">
            {grid >= 50
              ? `Outage risk is ${grid}%. Charge the power banks, stage the generator outside and know the warm room.`
              : `Outage risk is ${grid}%. Keep the heat at 20 °C and drip the farthest faucet when it drops below −7 °C.`}
          </span>
          <span className="meaning-link">Cold clock <ArrowRight size={11} /></span>
        </Link>
      </div>

      <div className="grid grid--situation" style={{ marginTop: 16 }}>
        <div className="stack">
          <Panel
            title="What is coming"
            icon={<ThermometerSnowflake size={14} />}
            hint={`${assessment.dominant.label} LEADS`}
          >
            <div className="stack" style={{ maxWidth: '74ch' }}>
              {assessment.notes.map((note, i) => (
                <p key={i} className="small muted" style={{ margin: 0 }}>
                  {note}
                </p>
              ))}
            </div>
          </Panel>

          <Panel title="Hazard breakdown" icon={<Flame size={14} />} hint="PEAK SCORE · WEIGHT">
            <div className="stack" style={{ gap: 12 }}>
              {assessment.hazards.map((hazard) => (
                <div key={hazard.key}>
                  <Meter
                    label={hazard.label}
                    value={hazard.score}
                    right={`${Math.round(hazard.score)}`}
                    tone={
                      hazard.key === 'ice'
                        ? 'warm'
                        : hazard.key === 'snow'
                          ? 'ice'
                          : hazard.key === 'wind'
                            ? 'hot'
                            : 'bad'
                    }
                  />
                  <p className="tiny dim" style={{ margin: '5px 0 0' }}>
                    {hazard.detail}
                  </p>
                </div>
              ))}
            </div>
            <p className="tiny dim" style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid var(--line)' }}>
              Weighted model: cold 40%, ice 30%, snow 24%, wind 16%. A planning aid, not an official alert.
            </p>
          </Panel>
        </div>

        <div className="stack">
          <Panel title="Storm timeline" icon={<Clock size={14} />} hint="LOCAL TIME">
            <div className="timeline">
              {assessment.milestones.map((m) => {
                const past = m.t < now;
                return (
                  <div className="tl-item" key={m.key} data-past={past} data-key={m.key}>
                    <span className="tl-time">
                      {fmtDay(m.t, tz, now)}
                      <br />
                      {fmtTime(m.t, tz)}
                    </span>
                    <span className="tl-rail">
                      <span className="tl-dot" />
                    </span>
                    <div>
                      <div className="tl-label">
                        {m.label}
                        {m.key === 'peak' && (
                          <span style={{ marginLeft: 8 }}>
                            <BandPill band={assessment.band} />
                          </span>
                        )}
                      </div>
                      <div className="tl-note">{m.note}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="Next page" hint="WHAT THIS MEANS">
            <p className="small muted">
              The storm score is the input. The plan is the output: who is at risk, what to do first and how long the
              house stays warm if the heat stops.
            </p>
            <div className="row" style={{ marginTop: 12, gap: 8, flexWrap: 'wrap' }}>
              <Link to="/plan" className="btn btn--sm">
                Open the plan
                <ArrowRight size={13} />
              </Link>
              <Link to="/clock" className="btn btn--ghost btn--sm">
                Run the cold clock
              </Link>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
