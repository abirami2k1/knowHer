import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { useAuth } from '@/hooks/useAuth';
import { friendlyAuthError } from '@/lib/auth/cognito';

/** Change the password while signed in. The current one is asked for first. */
export function ChangePasswordSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { changePassword } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [mismatch, setMismatch] = useState<string>();
  const [busy, setBusy] = useState(false);

  function close() {
    setCurrent('');
    setNext('');
    setAgain('');
    setMismatch(undefined);
    onClose();
  }

  async function onSave() {
    if (next !== again) {
      setMismatch("These passwords don't match.");
      return;
    }
    setMismatch(undefined);
    setBusy(true);
    try {
      await changePassword(current, next);
      toast.success('Password changed.');
      close();
    } catch (error) {
      // Here the email is not in question, so Cognito's generic refusal means one thing.
      const code = (error as { code?: string; name?: string })?.code;
      toast.error(
        code === 'NotAuthorizedException'
          ? "That isn't your current password."
          : friendlyAuthError(error),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet
      open={open}
      onClose={close}
      title="Change password"
      footer={
        <Button onClick={onSave} loading={busy} disabled={!current || !next || !again}>
          Change password
        </Button>
      }
    >
      <div className="space-y-5">
        <Field
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
        <Field
          label="New password"
          type="password"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
        />
        <Field
          label="New password again"
          type="password"
          autoComplete="new-password"
          error={mismatch}
          value={again}
          onChange={(e) => setAgain(e.target.value)}
        />
      </div>
    </Sheet>
  );
}
