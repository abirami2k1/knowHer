import { describe, expect, it } from 'vitest';
import { monthGrid, monthOf, shiftMonth } from './month';

describe('monthGrid', () => {
  it('lays a month out Monday-first', () => {
    // 1 December 2026 is a Tuesday → one blank before it.
    const grid = monthGrid('2026-12');
    expect(grid.blanks).toBe(1);
    expect(grid.days).toHaveLength(31);
    expect(grid.days[0]).toBe('2026-12-01');
    expect(grid.days.at(-1)).toBe('2026-12-31');
  });

  it('puts a Sunday-first month at the end of the row', () => {
    // 1 November 2026 is a Sunday → six blanks.
    expect(monthGrid('2026-11').blanks).toBe(6);
  });

  it('knows leap Februaries', () => {
    expect(monthGrid('2028-02').days).toHaveLength(29);
    expect(monthGrid('2026-02').days).toHaveLength(28);
  });
});

describe('shiftMonth / monthOf', () => {
  it('crosses year ends both ways', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  });

  it('takes the month of a calendar date', () => {
    expect(monthOf('2026-12-04')).toBe('2026-12');
  });
});
