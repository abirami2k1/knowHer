import {
  AuthenticationDetails,
  CognitoUser,
  CognitoUserAttribute,
  type CognitoUserPool,
  type CognitoUserSession,
} from 'amazon-cognito-identity-js';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context';
import { createUserPool } from '@/lib/auth/cognito';
import { setAccessTokenProvider } from '@/lib/api/client';

/**
 * Email from the ID token. Pools that sign in by email assign a UUID username,
 * so user.getUsername() is not the address — the `email` claim is.
 */
function emailFromSession(session: CognitoUserSession): string | null {
  const claim = session.getIdToken().payload['email'];
  return typeof claim === 'string' ? claim : null;
}

/** Promise wrapper over the callback-style session API; resolves null when not signed in. */
function getSession(user: CognitoUser | null): Promise<CognitoUserSession | null> {
  if (!user) return Promise.resolve(null);
  return new Promise((resolve) => {
    user.getSession((error: Error | null, session: CognitoUserSession | null) => {
      resolve(error || !session?.isValid() ? null : session);
    });
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const pool = useMemo<CognitoUserPool | null>(() => createUserPool(), []);
  const [status, setStatus] = useState<AuthStatus>(pool ? 'loading' : 'unconfigured');
  const [email, setEmail] = useState<string | null>(null);

  // The API client asks here for a token on every request. getSession() refreshes an
  // expired access token with the refresh token, so the client never sends a stale JWT.
  useEffect(() => {
    setAccessTokenProvider(async () => {
      const session = await getSession(pool?.getCurrentUser() ?? null);
      return session?.getAccessToken().getJwtToken() ?? null;
    });
    return () => setAccessTokenProvider(null);
  }, [pool]);

  // Restore the session on load (refresh token lives in the SDK's storage), and
  // check it again whenever the connection comes back.
  useEffect(() => {
    if (!pool) return;
    let cancelled = false;

    const restore = () => {
      const user = pool.getCurrentUser();
      void getSession(user).then((session) => {
        if (cancelled) return;
        if (session && user) {
          setEmail(emailFromSession(session) ?? user.getUsername());
          setStatus('authed');
        } else if (user && !navigator.onLine) {
          // An expired access token offline cannot be refreshed — but it was
          // never *refused* either. Bouncing her to a login screen she cannot
          // complete would take the app away exactly when she still has a day
          // to log, so she stays in: reads fall back to what the device holds
          // and writes queue. The session is rechecked the moment she is back,
          // and a refresh token that has really gone signs her out then.
          setStatus('authed');
        } else {
          setStatus('anon');
        }
      });
    };

    restore();
    window.addEventListener('online', restore);
    return () => {
      cancelled = true;
      window.removeEventListener('online', restore);
    };
  }, [pool]);

  const requirePool = useCallback((): CognitoUserPool => {
    if (!pool) throw new Error('Auth is not configured');
    return pool;
  }, [pool]);

  const signUp = useCallback(
    (address: string, password: string) =>
      new Promise<void>((resolve, reject) => {
        const attributes = [new CognitoUserAttribute({ Name: 'email', Value: address })];
        requirePool().signUp(address, password, attributes, [], (error) =>
          error ? reject(error) : resolve(),
        );
      }),
    [requirePool],
  );

  const confirmSignUp = useCallback(
    (address: string, code: string) =>
      new Promise<void>((resolve, reject) => {
        const user = new CognitoUser({ Username: address, Pool: requirePool() });
        user.confirmRegistration(code, true, (error) => (error ? reject(error) : resolve()));
      }),
    [requirePool],
  );

  const resendCode = useCallback(
    (address: string) =>
      new Promise<void>((resolve, reject) => {
        const user = new CognitoUser({ Username: address, Pool: requirePool() });
        user.resendConfirmationCode((error) => (error ? reject(error) : resolve()));
      }),
    [requirePool],
  );

  const signIn = useCallback(
    (address: string, password: string) =>
      new Promise<void>((resolve, reject) => {
        const user = new CognitoUser({ Username: address, Pool: requirePool() });
        user.authenticateUser(
          new AuthenticationDetails({ Username: address, Password: password }),
          {
            onSuccess: (session) => {
              setEmail(emailFromSession(session) ?? address);
              setStatus('authed');
              resolve();
            },
            onFailure: reject,
            // SRP only; no MFA or forced password change in the MVP pool.
            newPasswordRequired: () =>
              reject(
                Object.assign(new Error('Password change required'), {
                  code: 'NewPasswordRequired',
                }),
              ),
          },
        );
      }),
    [requirePool],
  );

  const requestPasswordReset = useCallback(
    (address: string) =>
      new Promise<void>((resolve, reject) => {
        const user = new CognitoUser({ Username: address, Pool: requirePool() });
        user.forgotPassword({
          onSuccess: () => resolve(),
          inputVerificationCode: () => resolve(),
          onFailure: (error) =>
            // Same answer whether or not the account exists: the reset form must
            // not double as a way to find out who uses knowHer.
            (error as { code?: string }).code === 'UserNotFoundException'
              ? resolve()
              : reject(error),
        });
      }),
    [requirePool],
  );

  const confirmPasswordReset = useCallback(
    (address: string, code: string, newPassword: string) =>
      new Promise<void>((resolve, reject) => {
        const user = new CognitoUser({ Username: address, Pool: requirePool() });
        user.confirmPassword(code, newPassword, { onSuccess: () => resolve(), onFailure: reject });
      }),
    [requirePool],
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const user = requirePool().getCurrentUser();
      // getSession attaches the session to this user object; changePassword needs it.
      const session = await getSession(user);
      if (!user || !session) {
        throw Object.assign(new Error('Not signed in'), { code: 'NotAuthorizedException' });
      }
      await new Promise<void>((resolve, reject) => {
        user.changePassword(currentPassword, newPassword, (error) =>
          error ? reject(error) : resolve(),
        );
      });
    },
    [requirePool],
  );

  const signOut = useCallback(() => {
    pool?.getCurrentUser()?.signOut();
    setEmail(null);
    setStatus(pool ? 'anon' : 'unconfigured');
  }, [pool]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      email,
      signUp,
      confirmSignUp,
      resendCode,
      signIn,
      signOut,
      requestPasswordReset,
      confirmPasswordReset,
      changePassword,
    }),
    [
      status,
      email,
      signUp,
      confirmSignUp,
      resendCode,
      signIn,
      signOut,
      requestPasswordReset,
      confirmPasswordReset,
      changePassword,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
