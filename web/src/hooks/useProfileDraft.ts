import type { AgeBand, Condition, Goal, UserProfile } from '@shared/types';
import { useState } from 'react';
import type { ProfilePatch } from '@/lib/api/me';
import { toggleCondition } from '@/hooks/useOnboarding';

/** The profile as it is being edited. Lengths stay strings so blank means "not sure". */
export interface ProfileDraft {
  displayName: string;
  ageBand: AgeBand | null;
  conditions: Condition[];
  goals: Goal[];
  trackingBBT: boolean;
  trackingMucus: boolean;
  avgCycleLength: string;
  avgPeriodLength: string;
}

export type ProfileErrors = Partial<
  Record<'displayName' | 'avgCycleLength' | 'avgPeriodLength', string>
>;

/** The same wide bounds the API holds — irregular cycles are normal here. */
const CYCLE_BOUNDS = [15, 90] as const;
const PERIOD_BOUNDS = [1, 15] as const;

function draftFrom(profile: UserProfile): ProfileDraft {
  return {
    displayName: profile.displayName ?? '',
    ageBand: profile.ageBand,
    conditions: profile.conditions,
    goals: profile.goals,
    trackingBBT: profile.trackingBBT,
    trackingMucus: profile.trackingMucus,
    avgCycleLength: profile.avgCycleLength?.toString() ?? '',
    avgPeriodLength: profile.avgPeriodLength?.toString() ?? '',
  };
}

function lengthError(value: string, [min, max]: readonly [number, number]): string | undefined {
  if (value.trim() === '') return undefined;
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max
    ? undefined
    : `Use a whole number from ${min} to ${max}, or leave it blank.`;
}

export function validate(draft: ProfileDraft): ProfileErrors {
  const errors: ProfileErrors = {};
  const name = draft.displayName.trim();
  if (!name || name.length > 40) errors.displayName = 'Use a name of 1 to 40 characters.';
  const cycle = lengthError(draft.avgCycleLength, CYCLE_BOUNDS);
  if (cycle) errors.avgCycleLength = cycle;
  const period = lengthError(draft.avgPeriodLength, PERIOD_BOUNDS);
  if (period) errors.avgPeriodLength = period;
  return errors;
}

const toLength = (value: string): number | null => (value.trim() === '' ? null : Number(value));

/** The whole draft as one PATCH: editing is a form submit, not a stream of small writes. */
export function toPatch(draft: ProfileDraft): ProfilePatch {
  return {
    displayName: draft.displayName.trim(),
    ...(draft.ageBand && { ageBand: draft.ageBand }),
    conditions: draft.conditions,
    goals: draft.goals,
    trackingBBT: draft.trackingBBT,
    trackingMucus: draft.trackingMucus,
    avgCycleLength: toLength(draft.avgCycleLength),
    avgPeriodLength: toLength(draft.avgPeriodLength),
  };
}

export function useProfileDraft(profile: UserProfile) {
  const [draft, setDraft] = useState(() => draftFrom(profile));
  const set = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  return {
    draft,
    set,
    reset: () => setDraft(draftFrom(profile)),
    toggleCondition: (value: Condition) =>
      setDraft((d) => ({ ...d, conditions: toggleCondition(d.conditions, value) })),
    toggleGoal: (value: Goal) =>
      setDraft((d) => ({
        ...d,
        goals: d.goals.includes(value) ? d.goals.filter((g) => g !== value) : [...d.goals, value],
      })),
  };
}
