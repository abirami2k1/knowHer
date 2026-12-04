import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { requestLog } from './request-log';

describe('requestLog', () => {
  const lines: string[] = [];
  let server: Server;
  let base = '';

  beforeAll(async () => {
    const app = express();
    app.use(requestLog((line) => lines.push(line)));
    app.get('/cycles/:id', (_req, res) => {
      res.json({ ok: true });
    });
    app.get('/health', (_req, res) => {
      res.json({ ok: true });
    });
    await new Promise<void>((resolve) => {
      server = app.listen(0, resolve);
    });
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('logs the route pattern, never the id or the query', async () => {
    await fetch(`${base}/cycles/cm123secret?today=2026-12-04`);
    const line = lines.at(-1) ?? '';
    expect(line).toMatch(/^GET \/cycles\/:id 200 \d+\.\dms$/);
    expect(line).not.toContain('cm123secret');
    expect(line).not.toContain('2026-12-04');
  });

  it('marks an unmatched path without echoing it', async () => {
    await fetch(`${base}/nope/2026-12-04`);
    expect(lines.at(-1)).toMatch(/^GET \(unmatched\) 404 /);
  });

  it('skips health checks', async () => {
    const before = lines.length;
    await fetch(`${base}/health`);
    expect(lines.length).toBe(before);
  });
});
