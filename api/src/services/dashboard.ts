import type { DashboardDto } from '../../../shared/types';
import {
  assessCycle,
  CYCLE_COPY,
  cycleStats,
  expectedOvulationDay,
  isFallback,
  resolvePhase,
  type CopyKey,
} from '../domain/cycle';
import type { User } from '../generated/prisma/client';
import { addDays, daysBetween, toIsoDate, type CalendarDate } from '../lib/dates';
import { cycleCovering, logsForCycle, toEngineInput } from './cycles';
import { unexplainedBleeding } from './reconcile';
import { completedCycles } from './trends';

/**
 * Today, assembled. Every number comes from the engine; this only fetches rows
 * and hands them over.
 *
 * `today` is the user's own calendar day, sent by the client (D1) — the server
 * never decides what day it is for her.
 */
export async function buildDashboard(user: User, today: CalendarDate): Promise<DashboardDto> {
  // Independent reads, so they go out together rather than one after another.
  // Closed cycles only for the stats: a running cycle has no length to average.
  // Counted the same way Trends counts them, summaries of pruned cycles included (D4).
  const [cycle, closed, unexplained] = await Promise.all([
    cycleCovering(user.id, today),
    completedCycles(user.id),
    unexplainedBleeding(user.id, today),
  ]);
  const stats = cycleStats(closed.map((c) => c.length));
  const expected = expectedOvulationDay({ stats, selfReportedAvg: user.avgCycleLength });

  // Her typical length, for the UI to draw against. Own history first, then what
  // she told us at onboarding; null rather than a stand-in number.
  const cycleLengthTypical = stats.n >= 1 ? Math.round(stats.mean) : (user.avgCycleLength ?? null);

  if (!cycle) {
    return {
      cycleDay: null,
      phase: 'unknown',
      basis: 'none',
      phaseCopy: CYCLE_COPY['fallback.no_history'],
      insight: CYCLE_COPY['insight.unknown'],
      expectedOvulation: null,
      confirmedOvulationDay: null,
      cycleLengthTypical,
      fallback: 'no_history',
      unexplainedBleeding: unexplained,
    };
  }

  const todayCycleDay = daysBetween(toIsoDate(cycle.startDate), today) + 1;
  const fallback = isFallback({ stats, todayCycleDay, hasCurrentCycle: true });
  // One load of the cycle's logs serves both the assessment and the phase.
  const input = toEngineInput(cycle, await logsForCycle(user.id, cycle), today);
  const assessment = assessCycle(input);
  const { logs } = input;

  const phase = resolvePhase({ assessment, todayCycleDay, logs, expected, fallback });

  return {
    cycleDay: todayCycleDay,
    phase: phase.phase,
    basis: phase.basis,
    phaseCopy: CYCLE_COPY[phase.copyKey as CopyKey],
    insight: CYCLE_COPY[`insight.${phase.phase}`],
    // An estimate is never shown while the app is declining to place her cycle.
    expectedOvulation:
      expected && !fallback
        ? {
            date: addDays(toIsoDate(cycle.startDate), expected.day - 1),
            cycleDay: expected.day,
            basis: expected.basis,
          }
        : null,
    confirmedOvulationDay: assessment.ovulationDay,
    cycleLengthTypical,
    fallback,
    unexplainedBleeding: unexplained,
  };
}
