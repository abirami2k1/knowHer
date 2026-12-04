import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { CONFIG } from './config';
import { fail } from './lib/respond';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { requestLog } from './middleware/request-log';
import { accountRouter } from './routes/account';
import { assessmentRouter } from './routes/assessment';
import { blogRouter } from './routes/blog';
import { cyclesRouter } from './routes/cycles';
import { dashboardRouter } from './routes/dashboard';
import { healthRouter } from './routes/health';
import { historyRouter } from './routes/history';
import { knowledgeRouter } from './routes/knowledge';
import { logsRouter } from './routes/logs';
import { meRouter } from './routes/me';
import { onboardingRouter } from './routes/onboarding';
import { pushRouter } from './routes/push';
import { trendsRouter } from './routes/trends';

/**
 * Builds the Express app without binding a port, so tests can mount it
 * and `index.ts` stays a thin bootstrap.
 *
 * Middleware order matters: request log → security headers → CORS → rate limit → body parsing
 * → routes → 404 → error envelope.
 */
export function createApp({
  trustProxy = CONFIG.trustProxy,
}: { trustProxy?: number | false } = {}) {
  const app = express();
  app.disable('x-powered-by');
  // Behind nginx every request arrives from the proxy's address. Trusting the
  // configured number of hops makes req.ip the real client, so the rate limit
  // counts each woman separately instead of all of them as one.
  app.set('trust proxy', trustProxy);

  if (CONFIG.logRequests) app.use(requestLog());
  app.use(helmet());
  // Array form: a request from any other origin gets NO CORS headers at all.
  app.use(cors({ origin: [CONFIG.webOrigin] }));
  app.use(
    rateLimit({
      windowMs: CONFIG.rateLimit.windowMs,
      limit: CONFIG.rateLimit.limit,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      handler: (_req, res) => {
        fail(res, 429, 'rate_limited', 'Too many requests — please slow down');
      },
    }),
  );
  app.use(express.json({ limit: CONFIG.jsonBodyLimit }));

  app.use(healthRouter);
  app.use(meRouter);
  app.use(onboardingRouter);
  app.use(logsRouter);
  app.use(cyclesRouter);
  app.use(assessmentRouter);
  app.use(dashboardRouter);
  app.use(historyRouter);
  app.use(trendsRouter);
  app.use(knowledgeRouter);
  app.use(blogRouter);
  app.use(accountRouter);
  app.use(pushRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
