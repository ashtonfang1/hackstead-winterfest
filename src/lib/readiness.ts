import type { Assessment, Household } from './types';
import { COUNTDOWN_TASKS } from '../data/countdown';
import { homeTasksFor } from '../data/home';
import { kitItemsFor } from '../data/kit';

export interface SectionProgress {
  done: number;
  total: number;
  percent: number;
}

function progress(done: string[], ids: string[], prefix: string): SectionProgress {
  const total = ids.length;
  const complete = ids.filter((id) => done.includes(`${prefix}${id}`)).length;
  return { done: complete, total, percent: total ? Math.round((complete / total) * 100) : 0 };
}

export function kitProgress(done: string[], household: Household): SectionProgress {
  return progress(done, kitItemsFor(household).map((item) => item.id), 'kit-');
}

export function homeProgress(done: string[], household: Household): SectionProgress {
  return progress(done, homeTasksFor(household).map((task) => task.id), 'home-');
}

export function countdownProgress(done: string[]): SectionProgress {
  return progress(done, COUNTDOWN_TASKS.map((task) => task.id), 'cd-');
}

export function readiness(done: string[], household: Household, actionIds: string[]) {
  const plan = progress(done, actionIds, '');
  const kit = kitProgress(done, household);
  const home = homeProgress(done, household);
  const countdown = countdownProgress(done);
  const score = Math.round(plan.percent * 0.4 + kit.percent * 0.25 + home.percent * 0.2 + countdown.percent * 0.15);
  return { plan, kit, home, countdown, score };
}

/** Food-safe windows after the power fails, in hours. */
export function foodWindows(freezer: 'full' | 'half' | 'none') {
  return {
    fridge: 4,
    freezer: freezer === 'full' ? 48 : freezer === 'half' ? 24 : 0,
  };
}

export function outageElapsed(assessment: Assessment | null, startedAt: number | null, now: number) {
  if (assessment === null || startedAt === null) return null;
  return Math.max(0, (now - startedAt) / 3_600_000);
}
