import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiClientError } from '@/lib/api/client';
import type { UpsertLogBody } from '@/lib/api/logs';

// An in-memory stand-in for the IndexedDB store, keyed like the real one (by date).
const store = new Map<string, unknown>();
vi.mock('./db', () => ({
  QUEUED_LOGS: 'queued-logs',
  put: async (_s: string, value: { date: string }) => store.set(value.date, value),
  getAll: async () => [...store.values()],
  remove: async (_s: string, key: string) => store.delete(key),
}));

const putLog = vi.fn();
vi.mock('@/lib/api/logs', () => ({ putLog: (body: UpsertLogBody) => putLog(body) }));

const { queueLog, pendingLogs, replayQueue } = await import('./queue');

const body = (date: string, mood = 'calm'): UpsertLogBody => ({ date, today: '2026-12-04', mood });
const offline = () => new ApiClientError('network_error', 'offline', 0);
const saved = (askPeriodStart = false) => ({ log: {}, askPeriodStart });

beforeEach(() => {
  store.clear();
  putLog.mockReset();
});

describe('offline queue', () => {
  it('keeps one entry per day — a second edit replaces the first', async () => {
    await queueLog(body('2026-12-01', 'calm'));
    await queueLog(body('2026-12-01', 'low'));
    const pending = await pendingLogs();
    expect(pending).toHaveLength(1);
    expect(pending[0]?.body.mood).toBe('low');
  });

  it('replays oldest-queued first and empties the queue', async () => {
    await queueLog(body('2026-12-03'));
    await new Promise((r) => setTimeout(r, 2));
    await queueLog(body('2026-12-01'));
    putLog.mockResolvedValue(saved());
    const result = await replayQueue();
    expect(putLog.mock.calls.map(([b]) => (b as UpsertLogBody).date)).toEqual([
      '2026-12-03',
      '2026-12-01',
    ]);
    expect(result).toMatchObject({ sent: 2, rejected: 0, stillOffline: false });
    expect(await pendingLogs()).toHaveLength(0);
  });

  it('stops at a network failure and keeps the rest for next time', async () => {
    await queueLog(body('2026-12-01'));
    await new Promise((r) => setTimeout(r, 2));
    await queueLog(body('2026-12-02'));
    putLog.mockResolvedValueOnce(saved()).mockRejectedValueOnce(offline());
    const result = await replayQueue();
    expect(result).toMatchObject({ sent: 1, stillOffline: true });
    expect((await pendingLogs()).map((e) => e.date)).toEqual(['2026-12-02']);
  });

  it('drops a day the API refuses, so it cannot block the days behind it', async () => {
    await queueLog(body('2026-12-01'));
    putLog.mockRejectedValueOnce(new ApiClientError('invalid_input', 'nope', 400));
    const result = await replayQueue();
    expect(result).toMatchObject({ sent: 0, rejected: 1 });
    expect(await pendingLogs()).toHaveLength(0);
  });

  it('reports the days the API says to ask about as a period start', async () => {
    await queueLog(body('2026-12-01'));
    await new Promise((r) => setTimeout(r, 2));
    await queueLog(body('2026-12-02'));
    putLog.mockResolvedValueOnce(saved(true)).mockResolvedValueOnce(saved(false));
    expect((await replayQueue()).askPeriodStart).toEqual(['2026-12-01']);
  });
});
