import { defineConfig } from 'vitest/config';

/**
 * Database-backed tests (`npm run test:db`). They need a migrated Postgres at
 * DATABASE_URL — docker-compose locally, a service container in CI — and they
 * refuse to run against anything that is not local (see src/test/db.ts).
 *
 * One file at a time: they share one database, and each test makes and removes
 * its own throwaway users.
 */
export default defineConfig({
  test: {
    include: ['src/**/*.db.test.ts'],
    fileParallelism: false,
    env: {
      AWS_REGION: 'us-east-1',
      COGNITO_USER_POOL_ID: 'us-east-1_TESTPOOL00',
      COGNITO_CLIENT_ID: 'testclientid00000000000000',
    },
  },
});
