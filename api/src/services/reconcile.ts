import { CYCLE_RULES, isPeriodFlow, shouldAskPeriodStart } from '../domain/cycle';
import { addDays, daysBetween, toDbDate, toIsoDate, type CalendarDate } from '../lib/dates';
import { prisma } from '../lib/prisma';

/**
 * D3's reconciliation: bleeding she logged that looks like a period start, but
 * that no cycle starts on and that she has not answered for — typically a
 * prompt she closed without choosing. Home asks about the earliest one, once
 * more, gently ("you logged bleeding on the 12th — was that a period?").
 *
 * The question itself is the engine's rule (`shouldAskPeriodStart`), applied to
 * each day exactly as it would have been at the moment of saving, so Home and
 * the Log page can never disagree about what deserves asking.
 */
export async function unexplainedBleeding(
  userId: string,
  today: CalendarDate,
): Promise<CalendarDate | null> {
  const from = addDays(today, -CYCLE_RULES.unexplainedBleedingLookbackDays);

  const [logs, cycles] = await Promise.all([
    // One day earlier than the window, so its first day has a previous day to compare.
    prisma.dailyLog.findMany({
      where: { userId, date: { gte: toDbDate(addDays(from, -1)), lte: toDbDate(today) } },
      select: { date: true, flow: true, notPeriodStart: true },
      orderBy: { date: 'asc' },
    }),
    prisma.cycle.findMany({
      where: { userId, startDate: { lte: toDbDate(today) } },
      select: { startDate: true },
      orderBy: { startDate: 'desc' },
    }),
  ]);

  const flowOn = new Map(logs.map((log) => [toIsoDate(log.date), log.flow]));
  const starts = cycles.map((c) => toIsoDate(c.startDate)); // newest first

  for (const log of logs) {
    const date = toIsoDate(log.date);
    if (daysBetween(from, date) < 0 || !isPeriodFlow(log.flow)) continue;

    // Intervals are contiguous from the first start on, so the covering cycle is
    // simply the latest one starting on or before this day.
    const coveringStart = starts.find((start) => daysBetween(start, date) >= 0);
    const ask = shouldAskPeriodStart({
      flow: log.flow,
      previousDayFlow: flowOn.get(addDays(date, -1)) ?? null,
      daysIntoCycle: coveringStart ? daysBetween(coveringStart, date) : null,
      declined: log.notPeriodStart,
    });
    if (ask) return date;
  }
  return null;
}
