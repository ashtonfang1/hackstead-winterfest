import { ArrowRight, Check, ClipboardList, Home, ShieldAlert, Users } from 'lucide-react';
import type { Assessment, Household as HouseholdModel, HouseholdRisk } from '../lib/types';
import { actionWindow, fmtDayTime } from '../lib/format';
import { Link } from '../lib/router';
import { BandPill, PageHead, PageTabs, Panel } from '../components/ui';
import { useSettings } from '../lib/settings';
import { tabsWithActive } from '../lib/tabs';

const HEAT_LABEL: Record<HouseholdModel['heat'], string> = {
  gas: 'Gas furnace',
  oil: 'Oil furnace',
  wood: 'Wood stove',
  heatpump: 'Heat pump',
  electric: 'Electric baseboard',
};

const BUILDING_LABEL: Record<HouseholdModel['building'], string> = {
  house: 'Detached house',
  townhouse: 'Townhouse / duplex',
  apartment: 'Apartment',
  mobile: 'Mobile home',
};

export function Plan({
  household,
  risk,
  assessment,
  done,
  toggleDone,
  now,
}: {
  household: HouseholdModel;
  risk: HouseholdRisk;
  assessment: Assessment;
  done: string[];
  toggleDone: (id: string) => void;
  now: number;
}) {
  const { tz } = useSettings();
  const prepT = assessment.onsetT !== null ? Math.max(now, assessment.onsetT - 18 * 3_600_000) : null;
  const completed = risk.actions.filter((a) => done.includes(a.id)).length;
  const progress = risk.actions.length ? Math.round((completed / risk.actions.length) * 100) : 0;

  return (
    <>
      <PageHead
        eyebrow="PLAN · Household readiness"
        title="Who you are decides what you need"
        sub="The same storm is survivable for one household and dangerous for another. Frostline turns the people, the building and the supplies into a risk score and a ranked action list."
        actions={
          <>
            <Link to="/plan/household" className="btn btn--ghost">
              <Home size={14} />
              Edit profile
            </Link>
            <Link to="/brief" className="btn btn--primary">
              Build the brief
              <ArrowRight size={14} />
            </Link>
          </>
        }
      />

      <PageTabs items={tabsWithActive('/plan')} />

      <div className="grid grid--household">
        <div className="stack">
          <Panel title="Risk score" icon={<ShieldAlert size={14} />} hint="STORM × VULNERABILITY" reticle>
            <div className="row row--between" style={{ alignItems: 'flex-end' }}>
              <div>
                <div className="num" style={{ fontSize: 72 }}>
                  {risk.score}
                  <span style={{ fontSize: 18, color: 'var(--ink-3)', fontFamily: 'var(--font-text)' }}> /100</span>
                </div>
                <div style={{ marginTop: 10 }}>
                  <BandPill band={risk.band} />
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="tiny dim">Exposure</div>
                <div className="num" style={{ fontSize: 24 }}>{risk.exposure}</div>
                <div className="tiny dim" style={{ marginTop: 6 }}>Vulnerability</div>
                <div className="num" style={{ fontSize: 24 }}>{risk.vulnerability}</div>
              </div>
            </div>
            <p className="tiny dim" style={{ marginTop: 12 }}>
              45% of the score is the forecast, 55% is how hard the storm hits this household. Both are shown so you
              can see what to fix.
            </p>
          </Panel>

          <Panel title="What drives it" icon={<Users size={14} />} hint={`${risk.factors.length} FACTORS`}>
            <div className="factors">
              {risk.factors.length === 0 && (
                <p className="small dim">No risk factors. Add people, heat source and supplies to get a picture.</p>
              )}
              {risk.factors.map((factor) => (
                <div className="factor" key={factor.label}>
                  <div>
                    <div className="factor-label">{factor.label}</div>
                    <div className="factor-why">{factor.why}</div>
                  </div>
                  <span className={`factor-pts ${factor.points > 0 ? 'pos' : 'neg'}`}>
                    {factor.points > 0 ? '+' : ''}
                    {factor.points}
                  </span>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="stack">
          <Panel title="Readiness" icon={<Check size={14} />} hint={`${completed}/${risk.actions.length} CLOSED`}>
            <div className="meter" style={{ height: 8 }}>
              <div className="meter-fill" style={{ width: `${progress}%` }} />
            </div>
            <div className="row row--between" style={{ marginTop: 10 }}>
              <span className="small muted">
                {progress === 100
                  ? 'Every action is closed. Check the plan again when the next forecast lands.'
                  : `${risk.actions.length - completed} actions open.`}
              </span>
              <span className="mono small ice">{progress}%</span>
            </div>
            <div className="row" style={{ marginTop: 12, gap: 8, flexWrap: 'wrap' }}>
              <Link to="/clock" className="btn btn--sm">
                Test an outage
                <ArrowRight size={13} />
              </Link>
              <Link to="/prepare/kit" className="btn btn--ghost btn--sm">
                Build the kit
              </Link>
              <Link to="/prepare/home" className="btn btn--ghost btn--sm">
                Home check
              </Link>
              <Link to="/prepare/countdown" className="btn btn--ghost btn--sm">
                72-hour plan
              </Link>
            </div>
          </Panel>

          <Panel title="Household snapshot" icon={<Home size={14} />} hint="EDIT IN PROFILE">
            <div className="kv">
              <span>People</span>
              <span>
                {household.adults} adult{household.adults === 1 ? '' : 's'} · {household.seniors} 65+ ·{' '}
                {household.children} under 5
              </span>
            </div>
            <div className="kv">
              <span>Home</span>
              <span>
                {BUILDING_LABEL[household.building]} · {household.insulation} insulation
              </span>
            </div>
            <div className="kv">
              <span>Heat</span>
              <span>{HEAT_LABEL[household.heat]}</span>
            </div>
            <div className="kv">
              <span>Supplies</span>
              <span>{household.supplyDays} days</span>
            </div>
            <div className="kv">
              <span>EMS response</span>
              <span>{household.emsMinutes} min</span>
            </div>
            <div className="kv">
              <span>Medicine</span>
              <span>
                {household.dailyMeds ? 'Daily' : 'None recorded'}
                {household.refrigeratedMeds ? ' · needs cold' : ''}
              </span>
            </div>
            <div className="kv">
              <span>Generator</span>
              <span>{household.hasGenerator ? 'Yes · outside only' : 'No'}</span>
            </div>
            <div className="kv">
              <span>Check-in partner</span>
              <span>{household.hasCheckIn ? 'Named' : 'None'}</span>
            </div>
          </Panel>

        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <Panel
          title="Action plan"
          icon={<ClipboardList size={14} />}
          hint={
            prepT && prepT - now > 20 * 60_000
              ? `SORTED BY IMPACT · PREP BY ${fmtDayTime(prepT, tz, now)}`
              : 'SORTED BY IMPACT · WINDOW OPEN NOW'
          }
          reticle
        >
          <div className="actions">
            {risk.actions.map((action) => {
              const isDone = done.includes(action.id);
              return (
                <article className="action" key={action.id} data-done={isDone}>
                  <button
                    type="button"
                    className="action-check"
                    aria-label={isDone ? `Mark ${action.title} not done` : `Mark ${action.title} done`}
                    aria-pressed={isDone}
                    onClick={() => toggleDone(action.id)}
                  >
                    <Check size={12} strokeWidth={3} />
                  </button>
                  <div className="action-body">
                    <h3 className="action-title">{action.title}</h3>
                    <p className="action-detail">{action.detail}</p>
                    <div className="action-meta">
                      <span className="action-when">
                        {actionWindow(action.when, prepT, assessment.onsetT, now, tz)}
                      </span>
                    </div>
                    <p className="action-why">{action.why}</p>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="tiny dim" style={{ marginTop: 12 }}>
            Plan for {household.name || 'this household'} at {assessment.ssi}/100 storm severity. Open the household
            profile to change who you plan for.
          </p>
        </Panel>
      </div>
    </>
  );
}
