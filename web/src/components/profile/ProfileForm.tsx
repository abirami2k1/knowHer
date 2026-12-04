import { ChoiceList } from '@/components/ui/ChoiceList';
import { Field } from '@/components/ui/Field';
import type { ProfileDraft, ProfileErrors, useProfileDraft } from '@/hooks/useProfileDraft';
import {
  AGE_BAND_OPTIONS,
  CONDITION_OPTIONS,
  CYCLE_LENGTH_HINT,
  GOAL_OPTIONS,
  PERIOD_LENGTH_HINT,
} from '@/pages/onboarding/copy';

type Tracking = 'bbt' | 'mucus';

const TRACKING_OPTIONS: { value: Tracking; label: string; hint: string }[] = [
  { value: 'bbt', label: 'Waking temperature (BBT)', hint: 'Adds temperature to your daily log.' },
  {
    value: 'mucus',
    label: 'Cervical mucus and cervix',
    hint: 'Adds both fertility signs to your daily log.',
  },
];

/** Presentational: the same questions onboarding asked, with the same labels. */
export function ProfileForm({
  draft,
  errors,
  set,
  toggleCondition,
  toggleGoal,
}: {
  draft: ProfileDraft;
  errors: ProfileErrors;
} & Pick<ReturnType<typeof useProfileDraft>, 'set' | 'toggleCondition' | 'toggleGoal'>) {
  const tracking: Tracking[] = [
    ...(draft.trackingBBT ? (['bbt'] as const) : []),
    ...(draft.trackingMucus ? (['mucus'] as const) : []),
  ];

  return (
    <div className="space-y-7">
      <Field
        label="Your name"
        value={draft.displayName}
        onChange={(e) => set('displayName', e.target.value)}
        maxLength={40}
        autoComplete="given-name"
        error={errors.displayName}
      />
      <ChoiceList
        legend="Age"
        layout="pills"
        options={AGE_BAND_OPTIONS}
        selected={draft.ageBand ? [draft.ageBand] : []}
        onSelect={(value) => set('ageBand', value)}
      />
      <ChoiceList
        legend="Health context"
        multiple
        options={CONDITION_OPTIONS}
        selected={draft.conditions}
        onSelect={toggleCondition}
      />
      <ChoiceList
        legend="What you'd like from knowHer"
        multiple
        options={GOAL_OPTIONS}
        selected={draft.goals}
        onSelect={toggleGoal}
      />
      <ChoiceList
        legend="What you chart"
        multiple
        options={TRACKING_OPTIONS}
        selected={tracking}
        onSelect={(value) =>
          value === 'bbt'
            ? set('trackingBBT', !draft.trackingBBT)
            : set('trackingMucus', !draft.trackingMucus)
        }
      />
      <Field
        label="Typical cycle length (days)"
        inputMode="numeric"
        value={draft.avgCycleLength}
        onChange={(e) => set('avgCycleLength', e.target.value)}
        hint={CYCLE_LENGTH_HINT}
        error={errors.avgCycleLength}
      />
      <Field
        label="Typical period length (days)"
        inputMode="numeric"
        value={draft.avgPeriodLength}
        onChange={(e) => set('avgPeriodLength', e.target.value)}
        hint={PERIOD_LENGTH_HINT}
        error={errors.avgPeriodLength}
      />
    </div>
  );
}
