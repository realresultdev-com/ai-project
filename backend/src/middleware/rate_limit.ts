import { Context, Next } from 'hono';

// In-memory sliding rate limiter per worker isolate
const requestCounts = new Map<string, { count: number; resetAt: number }>();

export function rateLimiter(limit = 120, windowSec = 60) {
  return async (c: Context, next: Next) => {
    const ip = c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || 'global';
    const now = Date.now();
    const entry = requestCounts.get(ip);

    if (!entry || now > entry.resetAt) {
      requestCounts.set(ip, { count: 1, resetAt: now + windowSec * 1000 });
      return await next();
    }

    if (entry.count >= limit) {
      return c.json(
        {
          error: 'Too Many Requests',
          message: `Rate limit of ${limit} requests per minute exceeded. Please slow down.`,
        },
        429
      );
    }

    entry.count++;
    await next();
  };
}
