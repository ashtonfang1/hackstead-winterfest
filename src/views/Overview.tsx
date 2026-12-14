import { ArrowRight, Check, ClipboardList, Moon, RefreshCw, Siren, Snowflake, Users } from 'lucide-react';
import type {
  Assessment,
  ColdClock as ClockModel,
  Household,
  HouseholdRisk,
  RankedNeighbor,
  WeatherFeed,
} from '../lib/types';
import { actionWindow, duration, fmtDayTime, metres, relative, shortName, temp as t, tempUnit } from '../lib/format';
import { Link } from '../lib/router';
import { BandPill, Notice, PageHead, Panel, Stat } from '../components/ui';
import { StormChart } from '../components/charts';
import { ModuleArt, WinterScene } from '../components/illustrations';
import { outageRisk } from '../lib/assess';
import { kitProgress } from '../lib/readiness';
import { useSettings } from '../lib/settings';

export function Overview({
  feed,
  assessment,
  risk,
  clock,
  ranked,
  household,
  done,
  toggleDone,
  now,
  notice,
  refreshing,
  onRefresh,
}: {
  feed: WeatherFeed;
  assessment: Assessment;
  risk: HouseholdRisk;
  clock: ClockModel;
  ranked: RankedNeighbor[];
  household: Household;
  done: string[];
  toggleDone: (id: string) => void;
  now: number;
  notice?: string | null;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const { unit, tz } = useSettings();
  const grid = outageRisk(feed.hours);
  const kit = kitProgress(done, household);
  const open = risk.actions.filter((a) => !done.includes(a.id));
  const help = ranked.filter((n) => n.status === 'help').length;
  const prepT = assessment.onsetT !== null ? Math.max(now, assessment.onsetT - 18 * 3_600_000) : null;
  const headline = `${assessment.dominant.label} is the main hazard.`;

  return (
    <>
      <PageHead
        eyebrow={feed.live ? 'LIVE FORECAST' : 'TRAINING DRILL'}
        title="Today"
        sub={`${open.length} open actions · peak ${relative(assessment.peakT, now)}`}
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={onRefresh} disabled={refreshing}>
              <RefreshCw size={14} className={refreshing ? 'spin' : ''} />
              {refreshing ? 'Updating' : 'Refresh'}
            </button>
            <Link to="/brief" className="btn btn--ghost">
              Open brief
              <ArrowRight size={14} />
            </Link>
            <Link to="/during" className="btn btn--ghost">
              <Siren size={14} />
              Outage page
            </Link>
            <Link to="/night" className="btn btn--primary">
              <Moon size={14} />
              I need help now
            </Link>
          </>
        }
      />

      {notice && (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="warn">{notice}</Notice>
        </div>
      )}

      <section className={`status-band status-band--${assessment.band}`}>
        <div className="status-score">
          <span className="label">Storm severity</span>
          <div className="status-number">
            {assessment.ssi}
            <span>/100</span>
          </div>
          <BandPill band={assessment.band} />
        </div>

        <div className="status-visual">
          <WinterScene />
          <p className="status-caption">{headline}</p>
        </div>

        <div className="status-meta">
          <div className="kv">
            <span>Peak time</span>
            <span>{fmtDayTime(assessment.peakT, tz, now)}</span>
          </div>
          <div className="kv">
            <span>Dominant hazard</span>
            <span>{assessment.dominant.label}</span>
          </div>
          <div className="kv">
            <span>Lowest air</span>
            <span>{t(assessment.minTemp, unit, true)}</span>
          </div>
          <div className="kv">
            <span>Source</span>
            <span>{feed.live ? 'Live forecast' : 'Simulated drill'}</span>
          </div>
        </div>
      </section>

      <div className="grid grid--4" style={{ marginTop: 16 }}>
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
          label="Safe to stay"
          value={duration(clock.stayHours)}
          tone={clock.stayHours !== null && clock.stayHours <= 24 ? 'bad' : 'ice'}
          note={`Pipes freeze ${duration(clock.pipeHours)}`}
        />
        <Stat
          label="Need help"
          value={help}
          unit={help === 1 ? 'person' : 'people'}
          tone={help > 0 ? 'bad' : 'plain'}
          note={help > 0 ? 'Call them first' : 'Nobody has asked yet'}
        />
      </div>

      <div className="grid grid--overview" style={{ marginTop: 16 }}>
        <Panel title="Do next" icon={<ClipboardList size={14} />} hint={`${open.length} OPEN`} reticle>
          {open.length === 0 ? (
            <p className="small muted">
              Every action is closed. Run the plan again when the next forecast lands, or test an outage on the cold
              clock.
            </p>
          ) : (
            <div className="actions actions--compact">
              {open.slice(0, 3).map((action) => (
                <article className="action" key={action.id}>
                  <button
                    type="button"
                    className="action-check"
                    aria-label={`Mark ${action.title} done`}
                    aria-pressed={false}
                    onClick={() => toggleDone(action.id)}
                  >
                    <Check size={12} strokeWidth={3} />
                  </button>
                  <div className="action-body">
                    <h3 className="action-title">{action.title}</h3>
                    <div className="action-meta">
                      <span className="action-when">
                        {actionWindow(action.when, prepT, assessment.onsetT, now, tz)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
          <Link to="/plan" className="btn btn--sm" style={{ marginTop: 12 }}>
            Full plan
            <ArrowRight size={13} />
          </Link>
        </Panel>

        <Panel title="Street check" icon={<Users size={14} />} hint={`${ranked.length} PEOPLE`}>
          {ranked.length === 0 ? (
            <p className="small muted">
              No neighbours yet. Add the two people closest to you and the person most likely to need help.
            </p>
          ) : (
            <div className="check-list">
              {ranked.slice(0, 4).map((n) => (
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
          <Link to="/network" className="btn btn--sm" style={{ marginTop: 12 }}>
            Open network
            <ArrowRight size={13} />
          </Link>
        </Panel>
      </div>

      <div style={{ marginTop: 16 }}>
        <Panel
          title="Storm ahead"
          icon={<Snowflake size={14} />}
          hint="WIND CHILL · NEXT 24 H"
        >
          <StormChart hours={feed.hours} now={now} tz={tz} unit={unit} hoursLimit={24} />
          <div className="row row--between" style={{ marginTop: 10, flexWrap: 'wrap' }}>
            <span className="tiny dim">
              Lowest air {t(assessment.minTemp, unit, true)} · snow {assessment.totalSnow.toFixed(0)} cm · ice{' '}
              {assessment.iceMm.toFixed(1)} mm.
            </span>
            <Link to="/situation" className="btn btn--sm">
              Full forecast
              <ArrowRight size={13} />
            </Link>
          </div>
        </Panel>
      </div>

      <div className="module-grid" style={{ marginTop: 16 }}>
        <Link to="/clock" className="module-card">
          <span className="module-art">
            <ModuleArt scene="clock" />
          </span>
          <span className="module-body">
            <span className="module-title">Cold clock</span>
            <span className="module-metric">
              <span>Safe to stay</span>
              <span>{duration(clock.stayHours)}</span>
            </span>
          </span>
        </Link>

        <Link to="/network" className="module-card">
          <span className="module-art">
            <ModuleArt scene="network" />
          </span>
          <span className="module-body">
            <span className="module-title">Neighbour network</span>
            <span className="module-metric">
              <span>Need help</span>
              <span>{help}</span>
            </span>
          </span>
        </Link>

        <Link to="/brief" className="module-card">
          <span className="module-art">
            <ModuleArt scene="brief" />
          </span>
          <span className="module-body">
            <span className="module-title">Hand-off brief</span>
            <span className="module-metric">
              <span>Format</span>
              <span>A4</span>
            </span>
          </span>
        </Link>

        <Link to="/prepare" className="module-card">
          <span className="module-art">
            <ModuleArt scene="pack" />
          </span>
          <span className="module-body">
            <span className="module-title">Prepare</span>
            <span className="module-metric">
              <span>Kit packed</span>
              <span>{kit.done}/{kit.total}</span>
            </span>
          </span>
        </Link>

        <Link to="/during" className="module-card">
          <span className="module-art">
            <ModuleArt scene="power" />
          </span>
          <span className="module-body">
            <span className="module-title">During an outage</span>
            <span className="module-metric">
              <span>Fridge window</span>
              <span>4 h</span>
            </span>
          </span>
        </Link>

        <Link to="/guides" className="module-card">
          <span className="module-art">
            <ModuleArt scene="book" />
          </span>
          <span className="module-body">
            <span className="module-title">Safety guides</span>
            <span className="module-metric">
              <span>Library</span>
              <span>14 guides</span>
            </span>
          </span>
        </Link>
      </div>
    </>
  );
}
