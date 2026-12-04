import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { fail, ok } from '../lib/respond';

export const healthRouter = Router();

/** Liveness: the process is up and serving. Needs nothing else, so it never flaps. */
healthRouter.get('/health', (_req, res) => {
  ok(res, { status: 'ok' });
});

/**
 * Readiness: the API can actually do its job, which means reaching the
 * database. A load balancer or deploy script waits on this one; a 503 says
 * "don't send traffic here yet" without saying why to the outside world.
 */
healthRouter.get('/ready', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    ok(res, { status: 'ok', database: 'ok' });
  } catch {
    fail(res, 503, 'not_ready', 'Not ready');
  }
});
