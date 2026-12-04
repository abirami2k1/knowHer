import { describe, expect, it } from 'vitest';
import { shouldAskPeriodStart, type PeriodStartContext } from './period';
import { withRules } from './rules';

const ctx = (over: Partial<PeriodStartContext>): PeriodStartContext => ({
  flow: 'medium',
  previousDayFlow: null,
  daysIntoCycle: 28,
  declined: false,
  ...over,
});

describe('shouldAskPeriodStart', () => {
  it('asks when bleeding arrives late in an open cycle — the case that never prompted before', () => {
    expect(shouldAskPeriodStart(ctx({}))).toBe(true);
  });

  it('asks when no cycle covers the day (before her first recorded cycle)', () => {
    expect(shouldAskPeriodStart(ctx({ daysIntoCycle: null }))).toBe(true);
  });

  it('never asks for spotting, no bleeding, or a day with no flow logged', () => {
    for (const flow of ['spotting', 'none', null] as const) {
      expect(shouldAskPeriodStart(ctx({ flow }))).toBe(false);
    }
  });

  it('asks for every flow beyond spotting', () => {
    for (const flow of ['light', 'medium', 'heavy'] as const) {
      expect(shouldAskPeriodStart(ctx({ flow }))).toBe(true);
    }
  });

  it('does not ask while yesterday was bleeding — the same period carrying on', () => {
    expect(shouldAskPeriodStart(ctx({ previousDayFlow: 'light' }))).toBe(false);
    expect(shouldAskPeriodStart(ctx({ previousDayFlow: 'heavy', daysIntoCycle: null }))).toBe(
      false,
    );
  });

  it('still asks after a day of spotting — spotting before a period is not its start', () => {
    expect(shouldAskPeriodStart(ctx({ previousDayFlow: 'spotting' }))).toBe(true);
  });

  it("does not ask on the cycle's start day or within its opening days", () => {
    expect(shouldAskPeriodStart(ctx({ daysIntoCycle: 0 }))).toBe(false);
    expect(shouldAskPeriodStart(ctx({ daysIntoCycle: 9 }))).toBe(false);
    expect(shouldAskPeriodStart(ctx({ daysIntoCycle: 10 }))).toBe(true);
  });

  it('never asks again about a day she already said was not a period start', () => {
    expect(shouldAskPeriodStart(ctx({ declined: true }))).toBe(false);
  });

  it('follows newPeriodMinDaysIntoCycle when it is retuned', () => {
    const day15 = ctx({ daysIntoCycle: 15 });
    expect(shouldAskPeriodStart(day15)).toBe(true);
    expect(shouldAskPeriodStart(day15, withRules({ newPeriodMinDaysIntoCycle: 16 }))).toBe(false);
  });
});
