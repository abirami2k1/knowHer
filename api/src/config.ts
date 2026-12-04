import { config as loadEnv } from 'dotenv';

loadEnv({ quiet: true });

function envRequired(name: string): string {
  const raw = process.env[name];
  if (raw === undefined || raw === '')
    throw new Error(`Env ${name} is required (see .env.example)`);
  return raw;
}

function envNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new Error(`Env ${name} must be a number, got "${raw}"`);
  return value;
}

/**
 * How many reverse proxies sit in front of the API (nginx in prod = 1). Unset or
 * 0 = none (local dev). Only a hop count is accepted: `true` would trust any
 * X-Forwarded-For a client cares to send, letting anyone pick their own
 * rate-limit bucket.
 */
function envTrustProxy(): number | false {
  const hops = envNumber('TRUST_PROXY', 0);
  if (!Number.isInteger(hops) || hops < 0) {
    throw new Error('Env TRUST_PROXY must be a whole number of proxy hops');
  }
  return hops === 0 ? false : hops;
}

/** All runtime configuration, read once from the environment. Never read process.env elsewhere. */
export const CONFIG = {
  port: envNumber('PORT', 4000),
  /**
   * Postgres connection string (local: docker-compose.yml on port 5433; prod: RDS secret).
   * A getter, so only code that actually opens a connection (lib/prisma.ts) requires it —
   * the HTTP layer and its tests boot without a database.
   */
  get databaseUrl(): string {
    return envRequired('DATABASE_URL');
  },
  /** Exact web-app origin allowed by CORS. No wildcard, ever (architecture §5b). */
  webOrigin: process.env.WEB_ORIGIN ?? 'http://localhost:5173',
  isProduction: process.env.NODE_ENV === 'production',
  /** One log line per request (pattern, status, duration). Off under the test runner. */
  logRequests: process.env.NODE_ENV !== 'test',
  /** Proxy hops to trust for the client IP — without it, everyone behind nginx shares one bucket. */
  trustProxy: envTrustProxy(),
  /** JSON bodies above this are rejected with 413 — daily logs are tiny. */
  jsonBodyLimit: '100kb',
  /** Baseline per-IP limit. Sign-up/login never touch the API (browser → Cognito). */
  rateLimit: { windowMs: 15 * 60 * 1000, limit: 300 },
  /**
   * Cognito user pool the API trusts. Lazy for the same reason as databaseUrl:
   * only the auth middleware needs it, so /health and its tests boot without it.
   */
  get cognito(): { region: string; userPoolId: string; clientId: string } {
    return {
      region: envRequired('AWS_REGION'),
      userPoolId: envRequired('COGNITO_USER_POOL_ID'),
      clientId: envRequired('COGNITO_CLIENT_ID'),
    };
  },
  /**
   * Web-push VAPID identity (Task 13). Lazy like the others: an API without
   * push configured still serves every other route — the nudge simply stays off.
   */
  get vapid(): { publicKey: string; privateKey: string; subject: string } {
    return {
      publicKey: envRequired('VAPID_PUBLIC_KEY'),
      privateKey: envRequired('VAPID_PRIVATE_KEY'),
      subject: envRequired('VAPID_SUBJECT'),
    };
  },
  /** True when the nudge can run at all. Checked before the sweep is scheduled. */
  get pushConfigured(): boolean {
    return Boolean(
      process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY && process.env.VAPID_SUBJECT,
    );
  },
  /** How often the nudge sweep looks for devices whose local time has come. */
  nudgeSweepMs: 60 * 1000,
} as const;
