import type { UserProfile } from '@shared/types';
import { useState } from 'react';
import { toast } from 'sonner';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { useUpdateProfile } from '@/hooks/useMe';
import { toPatch, useProfileDraft, validate, type ProfileErrors } from '@/hooks/useProfileDraft';
import { friendlyError } from '@/lib/errors';

/** Change anything onboarding asked. Nothing is written until she saves. */
export function EditProfileSheet({
  open,
  profile,
  onClose,
}: {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
}) {
  const { draft, set, reset, toggleCondition, toggleGoal } = useProfileDraft(profile);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const update = useUpdateProfile();

  function close() {
    reset();
    setErrors({});
    onClose();
  }

  async function onSave() {
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await update.mutateAsync(toPatch(draft));
      onClose();
      toast.success('Profile saved.');
    } catch (error) {
      toast.error(friendlyError(error));
    }
  }

  return (
    <Sheet
      open={open}
      onClose={close}
      title="Edit profile"
      footer={
        <Button onClick={onSave} loading={update.isPending}>
          Save
        </Button>
      }
    >
      <ProfileForm
        draft={draft}
        errors={errors}
        set={set}
        toggleCondition={toggleCondition}
        toggleGoal={toggleGoal}
      />
    </Sheet>
  );
}
