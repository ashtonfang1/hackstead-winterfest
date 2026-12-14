import { ArrowRight, Backpack, Check, ClipboardList, ShieldCheck, Users } from 'lucide-react';
import type { Assessment, ColdClock as ClockModel, HouseholdRisk, Profile, WeatherFeed } from '../lib/types';
import { duration, temp as t } from '../lib/format';
import { Link } from '../lib/router';
import { PageHead, PageTabs, Panel, Stat } from '../components/ui';
import { ModuleArt } from '../components/illustrations';
import { homeProgress, kitProgress, readiness } from '../lib/readiness';
import { KIT_ITEMS } from '../data/kit';
import { HOME_TASKS } from '../data/home';
import { COUNTDOWN_TASKS } from '../data/countdown';
import { useSettings } from '../lib/settings';
import { tabsWithActive } from '../lib/tabs';

export function Prepare({
  profile,
  risk,
  assessment,
  clock,
  feed,
  done,
  toggleDone,
  now,
}: {
  profile: Profile;
  risk: HouseholdRisk;
  assessment: Assessment;
  clock: ClockModel;
  feed: WeatherFeed;
  done: string[];
  toggleDone: (id: string) => void;
  now: number;
}) {
  const { unit } = useSettings();
  const read = readiness(
    done,
    profile.household,
    risk.actions.map((a) => a.id),
  );
  const kit = kitProgress(done, profile.household);
  const home = homeProgress(done, profile.household);

  const openPlan = risk.actions.filter((a) => !done.includes(a.id));
  const openKit = KIT_ITEMS.filter((item) => !done.includes(`kit-${item.id}`) && item.essential).slice(0, 3);
  const openHome = HOME_TASKS.filter((task) => !done.includes(`home-${task.id}`) && task.essential).slice(0, 3);
  const openCountdown = COUNTDOWN_TASKS.filter((task) => !done.includes(`cd-${task.id}`)).slice(0, 2);

  const next = [
    ...openPlan.slice(0, 2).map((a) => ({
      key: a.id,
      title: a.title,
      why: a.why,
      to: '/plan',
      checkId: a.id,
      tag: 'Plan',
    })),
    ...openKit.map((item) => ({
      key: `kit-${item.id}`,
      title: item.label,
      why: item.why,
      to: '/prepare/kit',
      checkId: `kit-${item.id}`,
      tag: 'Kit',
    })),
    ...openHome.map((task) => ({
      key: `home-${task.id}`,
      title: task.title,
      why: task.why,
      to: '/prepare/home',
      checkId: `home-${task.id}`,
      tag: 'Home',
    })),
    ...openCountdown.map((task) => ({
      key: `cd-${task.id}`,
      title: task.title,
      why: task.detail,
      to: '/prepare/countdown',
      checkId: `cd-${task.id}`,
      tag: 'Countdown',
    })),
  ].slice(0, 6);

  const people = profile.household.adults + profile.household.seniors + profile.household.children;
  const danger = profile.household.seniors > 0 || profile.household.children > 0 || profile.household.medicalPower;

  return (
    <>
      <PageHead
        eyebrow={`PREPARE · ${feed.live ? 'LIVE FORECAST' : 'TRAINING DRILL'}`}
        title="Get ready"
        sub="Water, medicine, heat, phone. Work the list once."
        actions={
          <>
            <Link to="/brief" className="btn btn--ghost">
              Print the brief
            </Link>
            <Link to="/plan/household" className="btn btn--primary">
              <Users size={14} />
              Edit household
            </Link>
          </>
        }
      />
      <PageTabs items={tabsWithActive('/prepare')} />

      <section className="readiness-band">
        <div className="readiness-score">
          <span className="label">Ready score</span>
          <div className="readiness-number">
            {read.score}
            <span>/100</span>
          </div>
          <span className="tiny dim">
            {read.score >= 80 ? 'Strong. Keep it topped up.' : read.score >= 50 ? 'A good start. Close the gaps.' : 'Start with the essentials.'}
          </span>
        </div>
        <div className="readiness-bars">
          {[
            { label: 'Action plan', value: read.plan, to: '/plan' },
            { label: 'Emergency kit', value: read.kit, to: '/prepare/kit' },
            { label: 'Home check', value: read.home, to: '/prepare/home' },
            { label: '72-hour countdown', value: read.countdown, to: '/prepare/countdown' },
          ].map((row) => (
            <Link key={row.label} to={row.to} className="readiness-row">
              <span className="readiness-label">{row.label}</span>
              <span className="meter">
                <span className="meter-fill" style={{ width: `${row.value.percent}%` }} />
              </span>
              <span className="readiness-count">
                {row.value.done}/{row.value.total}
              </span>
            </Link>
          ))}
        </div>
        <div className="readiness-side">
          <span className="label">Storm now</span>
          <strong className="readiness-storm">{assessment.ssi}/100</strong>
          <span className="tiny dim">
            {assessment.band.toUpperCase()} · peak {duration(Math.max(0, (assessment.peakT - now) / 3_600_000))}
          </span>
          <Link to="/clock" className="readiness-link">
            Safe to stay {duration(clock.stayHours)}
            <ArrowRight size={12} />
          </Link>
        </div>
      </section>

      <div className="grid grid--4" style={{ marginTop: 16, marginBottom: 16 }}>
        <Stat label="People in the plan" value={people} note={danger ? 'Someone needs extra time' : 'No extra vulnerability recorded'} />
        <Stat label="Kit packed" value={kit.percent} unit="%" note={`${kit.done} of ${kit.total} items`} tone={kit.percent >= 80 ? 'ice' : 'warm'} />
        <Stat label="Home tasks" value={home.percent} unit="%" note={`${home.done} of ${home.total} done`} tone={home.percent >= 80 ? 'ice' : 'warm'} />
        <Stat label="Leave below" value={t(12, unit, true)} note="Our planning line, not an official limit" />
      </div>

      <div className="grid grid--prepare">
        <Panel title="Do these next" icon={<ClipboardList size={14} />} hint={`${next.length} SUGGESTED`} reticle>
          {next.length === 0 ? (
            <div className="empty-ready">
              <ShieldCheck size={30} />
              <p className="small muted">
                Everything on the essential list is closed. Check the forecast and run a drill before the next storm.
              </p>
              <Link to="/situation" className="btn btn--sm">
                Check the forecast
              </Link>
            </div>
          ) : (
            <div className="actions actions--compact">
              {next.map((item) => (
                <article className="action" key={item.key}>
                  <button
                    type="button"
                    className="action-check"
                    aria-label={`Mark ${item.title} done`}
                    aria-pressed={false}
                    onClick={() => toggleDone(item.checkId)}
                  >
                    <Check size={12} strokeWidth={3} />
                  </button>
                  <div className="action-body">
                    <h3 className="action-title">{item.title}</h3>
                    <p className="action-detail">{item.why}</p>
                    <div className="action-meta">
                      <span className="action-when">{item.tag}</span>
                      <Link to={item.to} className="tiny link-quiet">
                        Open
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Panel>

        <div className="stack">
          <Panel title="The four doors" icon={<Backpack size={14} />} hint="ONE CLICK EACH">
            <div className="door-list">
              <Link to="/prepare/kit" className="door">
                <span className="door-art">
                  <ModuleArt scene="pack" />
                </span>
                <span>
                  <strong>Emergency kit</strong>
                  <small>Water, food, medicine, warmth.</small>
                </span>
                <span className="door-count">{read.kit.done}/{read.kit.total}</span>
              </Link>
              <Link to="/prepare/home" className="door">
                <span className="door-art">
                  <ModuleArt scene="power" />
                </span>
                <span>
                  <strong>Home winter check</strong>
                  <small>Heat, pipes, doors, car.</small>
                </span>
                <span className="door-count">{read.home.done}/{read.home.total}</span>
              </Link>
              <Link to="/prepare/countdown" className="door">
                <span className="door-art">
                  <ModuleArt scene="clock" />
                </span>
                <span>
                  <strong>72-hour countdown</strong>
                  <small>What to do, hour by hour.</small>
                </span>
                <span className="door-count">{read.countdown.done}/{read.countdown.total}</span>
              </Link>
              <Link to="/clock" className="door">
                <span className="door-art">
                  <ModuleArt scene="temperature" />
                </span>
                <span>
                  <strong>Cold clock</strong>
                  <small>How long the house stays safe.</small>
                </span>
                <span className="door-count">{duration(clock.stayHours)}</span>
              </Link>
            </div>
          </Panel>

          <Panel title="Household" icon={<Users size={14} />} hint="EDIT PROFILE">
            <p className="small muted" style={{ marginBottom: 10 }}>
              {profile.household.name || 'Unnamed household'} · {people} people · {profile.household.pets}{' '}
              {profile.household.pets === 1 ? 'pet' : 'pets'}
            </p>
            <div className="chip-row">
              {profile.household.seniors > 0 && <span className="chip">{profile.household.seniors} aged 65+</span>}
              {profile.household.children > 0 && <span className="chip">{profile.household.children} under 5</span>}
              {profile.household.medicalPower && <span className="chip chip--amber">Medical power</span>}
              {profile.household.refrigeratedMeds && <span className="chip chip--amber">Cold medicine</span>}
              {profile.household.noVehicle && <span className="chip">No vehicle</span>}
              {profile.household.hasGenerator && <span className="chip">Generator</span>}
            </div>
            <div className="row" style={{ marginTop: 12, gap: 8, flexWrap: 'wrap' }}>
              <Link to="/plan/household" className="btn btn--sm">
                Open profile
              </Link>
              <Link to="/network" className="btn btn--ghost btn--sm">
                Street list
              </Link>
            </div>
          </Panel>
        </div>
      </div>

      <div className="guide-callout" style={{ marginTop: 16 }}>
        <div>
          <span className="label">Not sure where to start?</span>
          <p className="small muted">Water, medicine, heat, phone. Start there.</p>
        </div>
        <Link to="/guides" className="btn">
          Read the guides
          <ArrowRight size={13} />
        </Link>
      </div>
    </>
  );
}
