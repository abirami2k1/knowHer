import { afterAll, afterEach } from 'vitest';
import { CONFIG } from '../config';
import { prisma } from '../lib/prisma';

/**
 * Shared setup for *.db.test.ts. These tests write and delete real rows, so they
 * refuse any database that is not on this machine (or a CI service container
 * on localhost) — a misplaced DATABASE_URL must never point them at RDS.
 */
const host = new URL(CONFIG.databaseUrl).hostname;
if (!['localhost', '127.0.0.1', '::1'].includes(host)) {
  throw new Error(`DB tests only run against a local database, not ${host}`);
}

const created: string[] = [];

/** A throwaway user, removed after the test with everything that cascades from it. */
export async function makeUser(over: { avgCycleLength?: number } = {}) {
  const user = await prisma.user.create({
    data: { cognitoSub: `dbtest-${crypto.randomUUID()}`, ...over },
  });
  created.push(user.id);
  return user;
}

afterEach(async () => {
  await prisma.user.deleteMany({ where: { id: { in: created.splice(0) } } });
});

afterAll(async () => {
  await prisma.$disconnect();
});

export { prisma };
