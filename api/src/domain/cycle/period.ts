import { CYCLE_RULES, type CycleRules } from './rules';
import type { FlowLevel } from './types';

/** Bleeding that can begin a period. Spotting alone never does (D3). */
export function isPeriodFlow(flow: FlowLevel | null | undefined): boolean {
  return flow === 'light' || flow === 'medium' || flow === 'heavy';
}

/** What the server knows about a day the moment it is saved. */
export interface PeriodStartContext {
  /** The flow just saved for the day. */
  flow: FlowLevel | null;
  /** The flow logged the calendar day before, if any. */
  previousDayFlow: FlowLevel | null;
  /** Days since the start of the cycle covering this date (0 = its start day), or null if none does. */
  daysIntoCycle: number | null;
  /** She already said this day was not a period start. */
  declined: boolean;
}

/**
 * Whether to ask "is this the start of your period?" after a save (D3).
 *
 * It only ever *asks*: a cycle begins when she says yes, never because of this.
 * So the rule leans towards asking, and stays quiet only where the answer is
 * plainly no:
 * - she already answered no for this day → never asked twice;
 * - no bleeding beyond spotting → nothing to ask about;
 * - yesterday was bleeding too → the same period carrying on;
 * - inside the opening days of the current cycle → that cycle's own period.
 */
export function shouldAskPeriodStart(
  ctx: PeriodStartContext,
  rules: CycleRules = CYCLE_RULES,
): boolean {
  if (ctx.declined || !isPeriodFlow(ctx.flow)) return false;
  if (isPeriodFlow(ctx.previousDayFlow)) return false;
  if (ctx.daysIntoCycle === null) return true;
  return ctx.daysIntoCycle >= rules.newPeriodMinDaysIntoCycle;
}
