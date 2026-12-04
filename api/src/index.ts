import { createApp } from './app';
import { CONFIG } from './config';
import { JOB_LOCKS, withJobLock } from './lib/job-lock';
import { prisma } from './lib/prisma';
import { retryPendingDeletions } from './services/account';
import { liveSweepDeps, sendDueNudges } from './services/push';

const DAY_MS = 24 * 60 * 60 * 1000;

const server = createApp().listen(CONFIG.port, () => {
  console.log(`knowHer API listening on http://localhost:${CONFIG.port}`);
});

/**
 * On SIGTERM (systemd stop, a deploy) finish the requests in flight, then close
 * the database pool, instead of cutting a log save off halfway. A request that
 * hangs cannot hold the shutdown hostage: ten seconds, then out.
 */
function shutdown(signal: string) {
  console.log(`${signal} received — closing`);
  setTimeout(() => process.exit(1), 10_000).unref();
  server.close(() => {
    prisma
      .$disconnect()
      .catch(() => undefined)
      .finally(() => process.exit(0));
  });
}
process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));

/**
 * D8: finish Cognito deletions that failed after an account's data was already
 * removed. On boot and daily — no job framework needed. A failure here is logged
 * (no identifiers) and never takes the API down.
 */
function retryDeletions() {
  withJobLock(JOB_LOCKS.deletionRetry, 5 * 60 * 1000, () => retryPendingDeletions()).catch(
    (error: unknown) => {
      console.error(
        'cognito deletion retry failed:',
        error instanceof Error ? error.name : 'unknown',
      );
    },
  );
}
retryDeletions();
setInterval(retryDeletions, DAY_MS).unref();

/**
 * The daily nudge (Task 13). A minute sweep rather than a job framework: the
 * work is a handful of rows, and each device records the local date it was
 * nudged on, so a restart mid-sweep repeats nothing.
 *
 * Logged as counts only — which woman, on which device, at what hour is
 * exactly the kind of thing that must not sit in a log file.
 */
if (CONFIG.pushConfigured) {
  const sweep = () => {
    // Under the lock, so a second instance skips this minute instead of double-sending.
    withJobLock(JOB_LOCKS.nudgeSweep, CONFIG.nudgeSweepMs - 5_000, () =>
      sendDueNudges(new Date(), liveSweepDeps()),
    )
      .then((outcome) => {
        if (!outcome.ran) return;
        const { sent, dropped, failed } = outcome.result;
        if (sent || dropped || failed)
          console.log(`nudge sweep: ${sent} sent, ${failed} failed, ${dropped} dropped`);
      })
      .catch((error: unknown) => {
        console.error('nudge sweep failed:', error instanceof Error ? error.name : 'unknown');
      });
  };
  setInterval(sweep, CONFIG.nudgeSweepMs).unref();
} else {
  console.log('nudge: VAPID keys not configured — the daily nudge is off');
}
