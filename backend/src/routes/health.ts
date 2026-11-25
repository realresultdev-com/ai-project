import { Hono } from 'hono';
import { AppContext, Env } from '../types';

export const healthRouter = new Hono<AppContext>();

healthRouter.get('/', async (c) => {
  let dbStatus = 'healthy';
  let userCount = 0;

  try {
    const res = await c.env.DB.prepare('SELECT COUNT(*) as count FROM users').first<{ count: number }>();
    userCount = res?.count || 0;
  } catch (err: any) {
    dbStatus = `unhealthy: ${err?.message || 'DB check failed'}`;
  }

  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'AI-Powered Final Year Project Mentor Platform API',
    architecture: {
      backend: 'Cloudflare Workers (Hono)',
      database: 'Cloudflare D1 (Serverless SQLite)',
      database_status: dbStatus,
      users_registered: userCount,
      ai_engine: c.env.AI ? 'Cloudflare Workers AI (Llama 3.1 8B)' : 'Intelligent Domain Fallback Adapter'
    },
    version: '1.0.0-baseline'
  });
});
