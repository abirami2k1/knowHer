import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { useAuth } from '@/hooks/useAuth';
import { friendlyAuthError } from '@/lib/auth/cognito';
import { AuthLayout } from './AuthLayout';
import { Unconfigured } from './Unconfigured';

/**
 * A forgotten password must not be a lost account — years of her cycles live
 * behind it. Two steps: an emailed code, then a new password.
 */
export default function ForgotPassword() {
  const { status, requestPasswordReset, confirmPasswordReset } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [mismatch, setMismatch] = useState<string>();
  const [busy, setBusy] = useState(false);

  if (status === 'authed') return <Navigate to="/app/profile" replace />;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      toast.error(friendlyAuthError(error));
    } finally {
      setBusy(false);
    }
  }

  const onRequest = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      await requestPasswordReset(email.trim());
      // Worded for both cases: we never confirm whether an account exists.
      toast.success('If that email has an account, a reset code is on its way.');
      setStep('reset');
    });
  };

  const onReset = (event: FormEvent) => {
    event.preventDefault();
    if (password !== again) {
      setMismatch("These passwords don't match.");
      return;
    }
    setMismatch(undefined);
    void run(async () => {
      await confirmPasswordReset(email.trim(), code.trim(), password);
      toast.success('Password changed. Please sign in.');
      navigate('/login', { replace: true });
    });
  };

  if (status === 'unconfigured') {
    return (
      <AuthLayout title="Reset your password" intro="">
        <Unconfigured />
      </AuthLayout>
    );
  }

  return step === 'email' ? (
    <AuthLayout
      title="Reset your password"
      intro="Enter the email you signed up with and we'll send you a code."
    >
      <form onSubmit={onRequest} className="space-y-5" noValidate>
        <Field
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" loading={busy} disabled={!email.trim()}>
          Send me a code
        </Button>
        <BackToSignIn />
      </form>
    </AuthLayout>
  ) : (
    <AuthLayout title="Choose a new password" intro={`We sent a code to ${email.trim()}.`}>
      <form onSubmit={onReset} className="space-y-5" noValidate>
        <Field
          label="Code from the email"
          name="code"
          autoComplete="one-time-code"
          inputMode="numeric"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <Field
          label="New password"
          type="password"
          name="new-password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Field
          label="New password again"
          type="password"
          name="confirm-password"
          autoComplete="new-password"
          required
          error={mismatch}
          value={again}
          onChange={(e) => setAgain(e.target.value)}
        />
        <Button type="submit" loading={busy} disabled={!code.trim() || !password}>
          Change password
        </Button>
        <Button variant="ghost" type="button" onClick={() => setStep('email')} disabled={busy}>
          Use a different email or resend
        </Button>
        <BackToSignIn />
      </form>
    </AuthLayout>
  );
}

function BackToSignIn() {
  return (
    <p className="text-center text-sm text-muted">
      <Link to="/login" className="font-medium text-primary underline-offset-2 hover:underline">
        Back to sign in
      </Link>
    </p>
  );
}
