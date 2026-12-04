import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app';

describe('cycle routes are behind requireAuth', () => {
  let server: Server;
  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server = createApp().listen(0, resolve);
    });
  });
  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  for (const [method, path] of [
    ['GET', '/cycles'],
    ['POST', '/cycles'],
    ['PATCH', '/cycles/abc'],
    ['DELETE', '/cycles/abc'],
  ] as const) {
    it(`${method} ${path} rejects an anonymous request`, async () => {
      const { port } = server.address() as AddressInfo;
      const res = await fetch(`http://127.0.0.1:${port}${path}`, { method });
      expect(res.status).toBe(401);
    });
  }
});
