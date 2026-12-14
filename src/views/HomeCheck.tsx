import { useState } from 'react';
import { Check, Droplets, FileText, Flame, Home, Printer, Wind, Zap } from 'lucide-react';
import type { Household } from '../lib/types';
import { Link } from '../lib/router';
import { Notice, PageHead, PageTabs, Panel, Stat } from '../components/ui';
import { HOME_TASKS, HOME_ZONES, homeTasksFor, type HomeZone } from '../data/home';
import { homeProgress } from '../lib/readiness';
import { tabsWithActive } from '../lib/tabs';

const ZONE_ICON: Record<HomeZone, typeof Flame> = {
  heat: Flame,
  water: Droplets,
  power: Zap,
  shell: Wind,
  outside: Home,
  papers: FileText,
};

export function HomeCheck({
  household,
  done,
  toggleDone,
}: {
  household: Household;
  done: string[];
  toggleDone: (id: string) => void;
}) {
  const tasks = homeTasksFor(household);
  const progress = homeProgress(done, household);
  const [zone, setZone] = useState<HomeZone | 'all'>('all');
  const [essentialOnly, setEssentialOnly] = useState(false);

  const openEssentials = tasks.filter((task) => task.essential && !done.includes(`home-${task.id}`));
  const filtered = tasks.filter(
    (task) => (zone === 'all' || task.zone === zone) && (!essentialOnly || task.essential),
  );
  const visibleZones = HOME_ZONES.filter((z) => zone === 'all' || z.id === zone);

  return (
    <>
      <PageHead
        eyebrow="PREPARE · Home winter check"
        title="Walk the house once"
        sub="Most winter emergencies start at home: a furnace that quits, a pipe that splits, a vent buried in snow. This is the room-by-room list, with the reason for each task."
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => window.print()}>
              <Printer size={14} />
              Print checklist
            </button>
            <Link to="/prepare/kit" className="btn btn--primary">
              Build the kit
            </Link>
          </>
        }
      />
      <PageTabs items={tabsWithActive('/prepare/home')} />

      <div className="grid grid--4" style={{ marginBottom: 16 }}>
        <Stat label="Home tasks done" value={progress.percent} unit="%" tone={progress.percent >= 80 ? 'ice' : 'warm'} note={`${progress.done} of ${progress.total}`} />
        <Stat label="Essential open" value={openEssentials.length} tone={openEssentials.length ? 'bad' : 'plain'} note="Do these before the first storm" />
        <Stat label="Zones" value={HOME_ZONES.length} note="Heat, water, power, shell, outside, papers" />
        <Stat label="Best time" value="1 weekend" note="Most tasks take under an hour" />
      </div>

      {openEssentials.length > 0 ? (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="warn">
            <strong>Next: {openEssentials[0].title}.</strong> {openEssentials[0].why}
          </Notice>
        </div>
      ) : (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="info">
            Every essential home task is closed. Check the vents and the alarms again when a storm is forecast.
          </Notice>
        </div>
      )}

      <div className="kit-toolbar">
        <div className="chip-row">
          <button type="button" className="filter-chip" aria-pressed={zone === 'all'} onClick={() => setZone('all')}>
            All zones
          </button>
          {HOME_ZONES.map((z) => {
            const zoneTasks = HOME_TASKS.filter((task) => task.zone === z.id);
            const doneCount = zoneTasks.filter((task) => done.includes(`home-${task.id}`)).length;
            return (
              <button
                key={z.id}
                type="button"
                className="filter-chip"
                aria-pressed={zone === z.id}
                onClick={() => setZone(z.id)}
              >
                {z.label} {doneCount}/{zoneTasks.length}
              </button>
            );
          })}
        </div>
        <label className="check check--inline">
          <input type="checkbox" checked={essentialOnly} onChange={(e) => setEssentialOnly(e.target.checked)} />
          <span className="check-text">Essentials only</span>
        </label>
      </div>

      <div className="home-zones">
        {visibleZones.map((z) => {
          const ZoneIcon = ZONE_ICON[z.id];
          const zoneTasks = filtered.filter((task) => task.zone === z.id);
          if (zoneTasks.length === 0) return null;
          const allZone = tasks.filter((task) => task.zone === z.id);
          const doneCount = allZone.filter((task) => done.includes(`home-${task.id}`)).length;
          return (
            <Panel
              key={z.id}
              title={
                <span className="kit-group-title">
                  <ZoneIcon size={14} />
                  {z.label}
                </span>
              }
              hint={`${doneCount}/${allZone.length} DONE`}
            >
              <p className="tiny dim kit-blurb">{z.blurb}</p>
              <div className="home-list">
                {zoneTasks.map((task) => {
                  const id = `home-${task.id}`;
                  const isDone = done.includes(id);
                  return (
                    <div className="home-item" key={task.id} data-done={isDone}>
                      <button
                        type="button"
                        className="action-check"
                        aria-label={isDone ? `Mark ${task.title} not done` : `Mark ${task.title} done`}
                        aria-pressed={isDone}
                        onClick={() => toggleDone(id)}
                      >
                        <Check size={12} strokeWidth={3} />
                      </button>
                      <div className="home-body">
                        <div className="home-line">
                          <span className="home-title">{task.title}</span>
                          {task.essential && <span className="mini-tag mini-tag--amber">Essential</span>}
                          <span className="mini-tag">{task.time}</span>
                          <span className="mini-tag mini-tag--cost">{task.cost}</span>
                        </div>
                        <p className="home-why">{task.why}</p>
                        <p className="home-how">{task.how}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Panel>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <Panel title="Nothing matches this filter">
          <p className="small muted">Turn off “Essentials only” or choose another zone.</p>
        </Panel>
      )}
    </>
  );
}
