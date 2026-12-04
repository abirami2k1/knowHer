import { prisma } from './prisma';

/**
 * One key per background job. Arbitrary but fixed: two instances of the API
 * must agree on them, and no other code may reuse them.
 */
export const JOB_LOCKS = {
  nudgeSweep: 7301,
  deletionRetry: 7302,
} as const;

/**
 * Runs `job` only if no other API instance is running the same one right now,
 * using a Postgres transaction-level advisory lock. A second instance (a
 * rolling deploy, or ever scaling past one box) would otherwise send every due
 * nudge twice. The lock lives exactly as long as the transaction, so a crashed
 * instance can never leave it held.
 *
 * The job itself uses the ordinary client; the transaction only holds the lock.
 */
export async function withJobLock<T>(
  key: number,
  timeoutMs: number,
  job: () => Promise<T>,
): Promise<{ ran: true; result: T } | { ran: false }> {
  return prisma.$transaction(
    async (tx) => {
      const [row] = await tx.$queryRaw<{ locked: boolean }[]>`
        SELECT pg_try_advisory_xact_lock(${key}::bigint) AS locked`;
      if (!row?.locked) return { ran: false as const };
      return { ran: true as const, result: await job() };
    },
    { timeout: timeoutMs, maxWait: 10_000 },
  );
}
