import { useState } from 'react';
import { AlertTriangle, CalendarClock, Check, Clock, Printer } from 'lucide-react';
import type { Assessment, Household } from '../lib/types';
import { fmtDayTime, relative } from '../lib/format';
import { Link } from '../lib/router';
import { Notice, PageHead, PageTabs, Stat } from '../components/ui';
import { COUNTDOWN_PHASES, COUNTDOWN_TASKS, tasksForPhase } from '../data/countdown';
import { countdownProgress } from '../lib/readiness';
import { useSettings } from '../lib/settings';
import { tabsWithActive } from '../lib/tabs';

export function Countdown({
  household,
  assessment,
  done,
  toggleDone,
  now,
}: {
  household: Household;
  assessment: Assessment;
  done: string[];
  toggleDone: (id: string) => void;
  now: number;
}) {
  const { tz } = useSettings();
  const [openOnly, setOpenOnly] = useState(false);
  const progress = countdownProgress(done);
  const onset = assessment.onsetT;
  const calm = onset === null;

  const targetFor = (offsetHours: number | null) =>
    onset !== null && offsetHours !== null ? onset + offsetHours * 3_600_000 : null;

  const overdue = COUNTDOWN_TASKS.filter((task) => {
    const phase = COUNTDOWN_PHASES.find((p) => p.id === task.phase);
    const target = targetFor(phase?.offsetHours ?? null);
    return target !== null && target < now && !done.includes(`cd-${task.id}`) && (phase?.offsetHours ?? 0) <= 0;
  });

  const nextTask = COUNTDOWN_TASKS.find((task) => !done.includes(`cd-${task.id}`));
  const nextPhase = COUNTDOWN_PHASES.find((phase) =>
    tasksForPhase(phase.id).some((task) => !done.includes(`cd-${task.id}`)),
  );

  return (
    <>
      <PageHead
        eyebrow="PREPARE · 72-hour countdown"
        title="What to do, and when"
        sub={
          calm
            ? 'No hazardous storm is in the next 48 hours. Use this window to practise the plan. Every task stays saved.'
            : `The storm starts ${relative(onset, now)}. Each task is placed on the clock so you know what is already late and what can wait.`
        }
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => window.print()}>
              <Printer size={14} />
              Print plan
            </button>
            <Link to="/during" className="btn btn--primary">
              When it arrives
            </Link>
          </>
        }
      />
      <PageTabs items={tabsWithActive('/prepare/countdown')} />

      <div className="grid grid--4" style={{ marginBottom: 16 }}>
        <Stat label="Tasks done" value={progress.percent} unit="%" tone={progress.percent >= 80 ? 'ice' : 'warm'} note={`${progress.done} of ${progress.total}`} />
        <Stat
          label="Overdue"
          value={overdue.length}
          tone={overdue.length ? 'bad' : 'plain'}
          note={overdue.length ? 'Still worth doing now' : 'Nothing past due'}
        />
        <Stat label="Storm starts" value={calm ? 'No storm' : relative(onset, now)} note={calm ? 'In the next 48 hours' : fmtDayTime(onset, tz, now)} />
        <Stat label="Next task" value={nextPhase ? nextPhase.short : 'Done'} note={nextTask ? nextTask.title : 'Every task is closed'} />
      </div>

      {calm ? (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="info">
            Calm weather is the best time to prepare. The phases below show the order to use when a storm is forecast.
            Nothing here has a real deadline today.
          </Notice>
        </div>
      ) : overdue.length > 0 ? (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="danger">
            <strong>{overdue.length} tasks are past their target time.</strong> The storm has started or is close. Do the
            open items that are still safe, and move to {` `}
            <Link to="/during">During an outage</Link> if the power fails.
          </Notice>
        </div>
      ) : (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="warn">
            The next deadline is <strong>{nextTask?.title}</strong> in {nextPhase ? nextPhase.short : 'the next phase'}.
            Put it in your phone now.
          </Notice>
        </div>
      )}

      <div className="row row--between" style={{ marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <div className="row" style={{ gap: 8 }}>
          <span className="chip">
            <CalendarClock size={11} />
            {calm ? 'Practice window' : 'Anchored to forecast onset'}
          </span>
          <span className="chip">{progress.done}/{progress.total} done</span>
        </div>
        <label className="check check--inline">
          <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />
          <span className="check-text">Only open tasks</span>
        </label>
      </div>

      <div className="countdown">
        {COUNTDOWN_PHASES.map((phase) => {
          const target = targetFor(phase.offsetHours);
          const phaseTasks = tasksForPhase(phase.id);
          const visible = openOnly ? phaseTasks.filter((task) => !done.includes(`cd-${task.id}`)) : phaseTasks;
          if (visible.length === 0 && openOnly) return null;
          const phaseDone = phaseTasks.filter((task) => done.includes(`cd-${task.id}`)).length;
          const late = target !== null && target < now && phaseDone < phaseTasks.length;
          return (
            <section className="cd-phase" key={phase.id} data-late={late}>
              <header className="cd-head">
                <div className="cd-marker">
                  <span className="cd-dot" />
                  <span className="cd-line" />
                </div>
                <div className="cd-heading">
                  <div className="cd-title-row">
                    <h2 className="cd-title">{phase.label}</h2>
                    {target !== null && (
                      <span className="cd-time">
                        <Clock size={12} />
                        {fmtDayTime(target, tz, now)}
                      </span>
                    )}
                    {late && <span className="mini-tag mini-tag--danger">Past due</span>}
                  </div>
                  <p className="cd-blurb">{phase.blurb}</p>
                </div>
                <span className="cd-count">
                  {phaseDone}/{phaseTasks.length}
                </span>
              </header>

              <div className="cd-tasks">
                {visible.map((task) => {
                  const id = `cd-${task.id}`;
                  const isDone = done.includes(id);
                  return (
                    <div className="cd-task" key={task.id} data-done={isDone}>
                      <button
                        type="button"
                        className="action-check"
                        aria-label={isDone ? `Mark ${task.title} not done` : `Mark ${task.title} done`}
                        aria-pressed={isDone}
                        onClick={() => toggleDone(id)}
                      >
                        <Check size={12} strokeWidth={3} />
                      </button>
                      <div className="cd-task-body">
                        <div className="cd-task-title">
                          {task.title}
                          {task.essential && <span className="mini-tag mini-tag--amber">Essential</span>}
                        </div>
                        <p className="cd-task-detail">{task.detail}</p>
                        {task.guide && (
                          <Link to={`/guides/${task.guide}`} className="tiny link-quiet">
                            How to do it
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <div className="guide-callout" style={{ marginTop: 16 }}>
        <div>
          <span className="label">If you only do three things</span>
          <p className="small muted">
            Water for three days, a week of medicine, and a warm room you can close off. Those three cover most of the
            first 72 hours.
          </p>
        </div>
        <Link to="/prepare/kit" className="btn btn--ghost">
          Open the kit
        </Link>
      </div>

      {household.name && (
        <p className="tiny dim" style={{ marginTop: 12 }}>
          Plan for {household.name}. Times use {tz}. Storm onset is estimated from the current forecast and can move.
        </p>
      )}
      {!calm && (
        <p className="tiny dim" style={{ marginTop: 6 }}>
          <AlertTriangle size={11} style={{ verticalAlign: '-1px' }} /> A forecast is not a guarantee. Follow official
          alerts and local instructions.
        </p>
      )}
    </>
  );
}
