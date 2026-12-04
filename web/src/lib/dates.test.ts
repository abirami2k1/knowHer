import { describe, expect, it } from 'vitest';
import { shiftDate, todayIsoDate } from './dates';

describe('todayIsoDate', () => {
  it('reads the local calendar day, not the UTC one', () => {
    // 23:30 local on 4 Dec is still 4 Dec here, whatever UTC says.
    expect(todayIsoDate(new Date(2026, 11, 4, 23, 30))).toBe('2026-12-04');
    expect(todayIsoDate(new Date(2026, 0, 1, 0, 5))).toBe('2026-01-01');
  });
});

describe('shiftDate', () => {
  it('crosses month and year ends', () => {
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDate('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftDate('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('is unaffected by a daylight-saving change', () => {
    // US clocks go back on 1 Nov 2026 and forward on 8 Mar 2026.
    expect(shiftDate('2026-10-31', 1)).toBe('2026-11-01');
    expect(shiftDate('2026-11-01', 1)).toBe('2026-11-02');
    expect(shiftDate('2026-03-08', 1)).toBe('2026-03-09');
    expect(shiftDate('2026-03-09', -1)).toBe('2026-03-08');
  });

  it('round-trips', () => {
    expect(shiftDate(shiftDate('2026-07-15', 45), -45)).toBe('2026-07-15');
  });
});
