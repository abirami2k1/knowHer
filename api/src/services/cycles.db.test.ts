import { describe, expect, it } from 'vitest';
import { addDays, toIsoDate } from '../lib/dates';
import { JOB_LOCKS, withJobLock } from '../lib/job-lock';
import { makeUser, prisma } from '../test/db';
import { deleteCycle, editCycleStart, startCycle } from './cycles';
import { upsertLog } from './logs';
import { unexplainedBleeding } from './reconcile';
import { findOrCreateUserByCognitoSub, hashSub } from './users';

const TODAY = '2026-12-04';

/** Her cycles as plain "start→end len" strings, oldest first. */
async function intervals(userId: string): Promise<string[]> {
  const rows = await prisma.cycle.findMany({ where: { userId }, orderBy: { startDate: 'asc' } });
  return rows.map(
    (c) => `${toIsoDate(c.startDate)}→${c.endDate ? toIsoDate(c.endDate) : 'open'} ${c.length}`,
  );
}

const log = (userId: string, date: string, fields: object) =>
  upsertLog(userId, { date, today: TODAY, ...fields } as never);

async function codeOf(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
    return 'no error';
  } catch (error) {
    return (error as { code?: string }).code ?? 'unknown';
  }
}

describe('startCycle', () => {
  it('closes the previous cycle the day before the new start', async () => {
    const user = await makeUser();
    await startCycle(user.id, '2026-10-01');
    await startCycle(user.id, '2026-10-29');
    expect(await intervals(user.id)).toEqual(['2026-10-01→2026-10-28 28', '2026-10-29→open null']);
  });

  it('splits a cycle when a forgotten start is backfilled inside it', async () => {
    const user = await makeUser();
    await startCycle(user.id, '2026-09-01');
    await startCycle(user.id, '2026-10-27');
    await startCycle(user.id, '2026-09-29');
    expect(await intervals(user.id)).toEqual([
      '2026-09-01→2026-09-28 28',
      '2026-09-29→2026-10-26 28',
      '2026-10-27→open null',
    ]);
  });

  it('refuses a duplicate start, even when requests race', async () => {
    const user = await makeUser();
    await startCycle(user.id, '2026-10-01');
    const results = await Promise.allSettled(
      [1, 2, 3].map(() => startCycle(user.id, '2026-11-01')),
    );
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    for (const r of results) {
      if (r.status === 'rejected') expect((r.reason as { code: string }).code).toBe('cycle_exists');
    }
    expect(await intervals(user.id)).toEqual(['2026-10-01→2026-10-31 31', '2026-11-01→open null']);
  });
});

describe('editCycleStart', () => {
  it('moves the boundary with the cycle before it', async () => {
    const user = await makeUser();
    await startCycle(user.id, '2026-10-01');
    const second = await startCycle(user.id, '2026-10-29');
    await editCycleStart(user.id, second.id, '2026-10-31');
    expect(await intervals(user.id)).toEqual(['2026-10-01→2026-10-30 30', '2026-10-31→open null']);
  });

  it('refuses moving the open cycle back past the one before it', async () => {
    const user = await makeUser();
    await startCycle(user.id, '2026-10-01');
    const second = await startCycle(user.id, '2026-10-29');
    expect(await codeOf(editCycleStart(user.id, second.id, '2026-09-20'))).toBe('invalid_input');
    expect(await intervals(user.id)).toEqual(['2026-10-01→2026-10-28 28', '2026-10-29→open null']);
  });

  it("refuses another user's cycle as not found", async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const cycle = await startCycle(owner.id, '2026-10-01');
    expect(await codeOf(editCycleStart(other.id, cycle.id, '2026-10-02'))).toBe('not_found');
  });
});

describe('deleteCycle', () => {
  it('gives a removed middle cycle back to the one before it, and keeps the logs', async () => {
    const user = await makeUser();
    await startCycle(user.id, '2026-09-01');
    const middle = await startCycle(user.id, '2026-09-29');
    await startCycle(user.id, '2026-10-27');
    await log(user.id, '2026-10-01', { mood: 'calm' });
    await deleteCycle(user.id, middle.id);
    expect(await intervals(user.id)).toEqual(['2026-09-01→2026-10-26 56', '2026-10-27→open null']);
    expect(await prisma.dailyLog.count({ where: { userId: user.id } })).toBe(1);
  });

  it('reopens the previous cycle and clears its snapshot when the current one goes', async () => {
    const user = await makeUser();
    const first = await startCycle(user.id, '2026-10-01');
    const second = await startCycle(user.id, '2026-10-29');
    expect((await prisma.cycle.findUnique({ where: { id: first.id } }))?.confidence).not.toBeNull();
    await deleteCycle(user.id, second.id);
    const reopened = await prisma.cycle.findUnique({ where: { id: first.id } });
    expect(reopened?.endDate).toBeNull();
    expect(reopened?.confidence).toBeNull();
  });
});

describe('upsertLog', () => {
  it("refreshes a closed cycle's snapshot when temperatures are backfilled into it", async () => {
    const user = await makeUser();
    const first = await startCycle(user.id, '2026-10-01');
    await startCycle(user.id, '2026-10-29');
    expect((await prisma.cycle.findUnique({ where: { id: first.id } }))?.ovulationDay).toBeNull();

    // Low readings for 12 days, then a sustained rise from day 13.
    for (let day = 1; day <= 20; day++) {
      await log(user.id, addDays('2026-10-01', day - 1), { bbtF: day <= 12 ? 97.2 : 97.8 });
    }
    const refreshed = await prisma.cycle.findUnique({ where: { id: first.id } });
    expect(refreshed?.ovulationDay).toBe(12);
  });

  it('asks about a period start late in an open cycle, and never again once she says no', async () => {
    const user = await makeUser();
    await startCycle(user.id, '2026-10-29');
    expect((await log(user.id, '2026-11-02', { flow: 'heavy' })).askPeriodStart).toBe(false);
    expect((await log(user.id, '2026-11-27', { flow: 'heavy' })).askPeriodStart).toBe(true);
    expect((await log(user.id, '2026-11-28', { flow: 'heavy' })).askPeriodStart).toBe(false);

    expect(await unexplainedBleeding(user.id, TODAY)).toBe('2026-11-27');
    await log(user.id, '2026-11-27', { notPeriodStart: true });
    expect(await unexplainedBleeding(user.id, TODAY)).toBeNull();
    expect((await log(user.id, '2026-11-27', { flow: 'medium' })).askPeriodStart).toBe(false);
  });
});

describe('withJobLock', () => {
  it('lets one of two simultaneous runs through and releases afterwards', async () => {
    const job = () => new Promise((resolve) => setTimeout(resolve, 200));
    const both = await Promise.all([
      withJobLock(JOB_LOCKS.nudgeSweep, 5000, job),
      withJobLock(JOB_LOCKS.nudgeSweep, 5000, job),
    ]);
    expect(both.map((o) => o.ran).sort()).toEqual([false, true]);
    expect((await withJobLock(JOB_LOCKS.nudgeSweep, 5000, job)).ran).toBe(true);
  });
});

describe('findOrCreateUserByCognitoSub', () => {
  it('refuses a deleted account instead of recreating it', async () => {
    const sub = `dbtest-deleted-${crypto.randomUUID()}`;
    await prisma.deletedIdentity.create({ data: { subHash: hashSub(sub) } });
    try {
      expect(await codeOf(findOrCreateUserByCognitoSub(sub))).toBe('account_deleted');
      expect(await prisma.user.count({ where: { cognitoSub: sub } })).toBe(0);
    } finally {
      await prisma.deletedIdentity.delete({ where: { subHash: hashSub(sub) } });
    }
  });
});
