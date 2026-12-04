import type { DailyLogDto } from '@shared/types';
import { describe, expect, it } from 'vitest';
import { draftFrom, toBody } from './useLogDraft';

const SAVED: DailyLogDto = {
  date: '2026-12-04',
  flow: 'light',
  bbtF: 97.65,
  tempTakenAt: '06:30',
  isDisturbed: true,
  disturbedReason: 'poor sleep',
  cervicalMucus: 'sticky',
  cervixPosition: 'firm',
  mood: 'calm',
  energy: 3,
  symptoms: ['cramps'],
  notPeriodStart: false,
};

describe('draftFrom → toBody', () => {
  it('round-trips a saved day unchanged', () => {
    const body = toBody(draftFrom(SAVED), SAVED.date, '2026-12-04');
    expect(body).toEqual({
      date: '2026-12-04',
      today: '2026-12-04',
      flow: 'light',
      bbtF: 97.65,
      tempTakenAt: '06:30',
      isDisturbed: true,
      disturbedReason: 'poor sleep',
      cervicalMucus: 'sticky',
      cervixPosition: 'firm',
      mood: 'calm',
      energy: 3,
      symptoms: ['cramps'],
    });
  });

  it('never sends notPeriodStart, so saving a day cannot undo her earlier answer', () => {
    expect('notPeriodStart' in toBody(draftFrom(SAVED), SAVED.date, SAVED.date)).toBe(false);
  });

  it('sends explicit nulls for an empty day, which is how a field is cleared', () => {
    const body = toBody(draftFrom(null), '2026-12-04', '2026-12-04');
    expect(body.bbtF).toBeNull();
    expect(body.tempTakenAt).toBeNull();
    expect(body.flow).toBeNull();
    expect(body.disturbedReason).toBeNull();
  });
});

describe('toBody temperature handling', () => {
  const withTemp = (bbtF: string) =>
    toBody({ ...draftFrom(null), bbtF }, '2026-12-04', '2026-12-04').bbtF;

  it('treats blank as "not recorded", never zero', () => {
    expect(withTemp('')).toBeNull();
    expect(withTemp('   ')).toBeNull();
  });

  it('rounds to two decimals and drops garbage', () => {
    expect(withTemp('97.654')).toBe(97.65);
    expect(withTemp(' 98.1 ')).toBe(98.1);
    expect(withTemp('abc')).toBeNull();
  });

  it('drops a reason when the reading is not marked unusual', () => {
    const body = toBody(
      { ...draftFrom(null), isDisturbed: false, disturbedReason: 'late night' },
      '2026-12-04',
      '2026-12-04',
    );
    expect(body.disturbedReason).toBeNull();
  });
});
