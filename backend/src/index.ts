import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { AppContext, Env } from './types';
import { rateLimiter } from './middleware/rate_limit';
import { authRouter } from './routes/auth';
import { projectsRouter } from './routes/projects';
import { aiMentorRouter } from './routes/ai_mentor';
import { planningRouter } from './routes/planning';
import { chatRouter } from './routes/chat';
import { artefactsRouter } from './routes/artefacts';
import { reviewsRouter } from './routes/reviews';
import { adminRouter } from './routes/admin';
import { healthRouter } from './routes/health';

const app = new Hono<AppContext>();

// Logger & Global Middleware
app.use('*', logger());
app.use('*', rateLimiter(150, 60));

// CORS Configuration
app.use('*', async (c, next) => {
  const corsHandler = cors({
    origin: '*',
    allowMethods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    maxAge: 86400,
  });
  return corsHandler(c, next);
});

// Root Welcome Endpoint
app.get('/', (c) => {
  return c.json({
    name: 'AI-Powered Final Year Project Mentor Platform API',
    runtime: 'Cloudflare Workers (Edge)',
    database: 'Cloudflare D1 (Serverless Relational)',
    status: 'operational',
    docs: '/api/v1/health'
  });
});

// API v1 Routes
const v1 = new Hono<AppContext>();

v1.route('/health', healthRouter);
v1.route('/auth', authRouter);
v1.route('/projects', projectsRouter);
v1.route('/projects', aiMentorRouter);
v1.route('/projects', planningRouter);
v1.route('/projects', chatRouter);
v1.route('/projects', artefactsRouter);
v1.route('/projects', reviewsRouter);

// Flat routes matching Appendix A
v1.route('/', planningRouter); // /tasks/:id
v1.route('/', chatRouter);     // /conversations/:id/messages, /feedback
v1.route('/', artefactsRouter);// /artefacts/:id, /artefacts/:id/export
v1.route('/', reviewsRouter);  // /mentors, /artefacts/:id/reviews
v1.route('/admin', adminRouter);

// Current user profile shorthand (/api/v1/me)
v1.get('/me', async (c) => {
  return authRouter.fetch(new Request(c.req.url.replace('/me', '/auth/me'), c.req.raw), c.env);
});

// Mount /api/v1
app.route('/api/v1', v1);

// Global 404 Handler
app.notFound((c) => {
  return c.json({ error: 'Endpoint Not Found', path: c.req.path }, 404);
});

// Global Error Handler
app.onError((err, c) => {
  console.error('Unhandled Application Error:', err);
  return c.json({
    error: 'Internal Server Error',
    message: err.message || 'An unexpected error occurred'
  }, 500);
});

export default app;
