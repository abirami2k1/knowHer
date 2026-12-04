import type { Request, RequestHandler } from 'express';

/**
 * One line per request: method, the route *pattern*, status and duration.
 * The pattern (`/cycles/:id`), never the URL — the query carries her dates and
 * a path can carry ids — and never a body. Health checks are skipped as noise.
 */
export function requestLog(write: (line: string) => void = console.log): RequestHandler {
  return (req, res, next) => {
    const started = process.hrtime.bigint();
    res.on('finish', () => {
      const pattern = routePattern(req);
      if (pattern === '/health' || pattern === '/ready') return;
      const ms = Number(process.hrtime.bigint() - started) / 1e6;
      write(`${req.method} ${pattern} ${res.statusCode} ${ms.toFixed(1)}ms`);
    });
    next();
  };
}

/** The matched route as declared, or a placeholder when nothing matched (a 404). */
export function routePattern(req: Request): string {
  const path: unknown = req.route?.path;
  return typeof path === 'string' ? `${req.baseUrl}${path}` : '(unmatched)';
}
