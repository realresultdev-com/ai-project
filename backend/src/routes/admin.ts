import { Hono } from 'hono';
import { AppContext, Env, User, KnowledgeSource, AuditEvent } from '../types';
import { authMiddleware, roleGuard } from '../middleware/auth';

export const adminRouter = new Hono<AppContext>();

// List all users (Admin only - FR-004, FR-028)
adminRouter.get('/users', authMiddleware, roleGuard(['admin']), async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT id, name, email, role, department, status, created_at FROM users ORDER BY created_at DESC'
  ).all<User>();

  return c.json({ users: results || [] });
});

// Update user role or status (FR-004)
adminRouter.patch('/users/:userId/role', authMiddleware, roleGuard(['admin']), async (c) => {
  const admin = c.get('user') as User;
  const userId = c.req.param('userId');
  const body = await c.req.json();
  const { role, status } = body;

  if (role && !['student', 'mentor', 'admin'].includes(role)) {
    return c.json({ error: 'Invalid role' }, 400);
  }

  const updates: string[] = [];
  const params: any[] = [];

  if (role) { updates.push('role = ?'); params.push(role); }
  if (status) { updates.push('status = ?'); params.push(status); }

  if (updates.length > 0) {
    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(userId);
    await c.env.DB.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

    // Audit event (FR-032)
    await c.env.DB.prepare(
      'INSERT INTO audit_events (id, actor_id, action, resource_type, resource_id, metadata) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(
      `aud_${crypto.randomUUID().slice(0, 8)}`,
      admin.id,
      'change_user_role',
      'user',
      userId,
      JSON.stringify({ role, status })
    ).run();
  }

  return c.json({ message: 'User updated successfully' });
});

// Knowledge Sources CRUD (FR-027)
adminRouter.get('/knowledge', authMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM knowledge_sources ORDER BY created_at DESC'
  ).all<KnowledgeSource>();

  return c.json({ sources: results || [] });
});

adminRouter.post('/knowledge', authMiddleware, roleGuard(['admin']), async (c) => {
  const admin = c.get('user') as User;
  const body = await c.req.json();
  const { title, source_url, category = 'General', content } = body;

  if (!title || !content) {
    return c.json({ error: 'Title and content are required' }, 400);
  }

  const id = `ks_${crypto.randomUUID().slice(0, 10)}`;
  await c.env.DB.prepare(
    'INSERT INTO knowledge_sources (id, title, source_url, category, content, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(id, title, source_url || '', category, content, admin.id).run();

  return c.json({ message: 'Knowledge source created', id }, 201);
});

// Audit Events (FR-032)
adminRouter.get('/audit-logs', authMiddleware, roleGuard(['admin']), async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT a.*, u.name as actor_name, u.email as actor_email
    FROM audit_events a
    LEFT JOIN users u ON a.actor_id = u.id
    ORDER BY a.created_at DESC
    LIMIT 100
  `).all<AuditEvent & { actor_name: string; actor_email: string }>();

  return c.json({ logs: results || [] });
});

// Aggregate Platform Metrics (FR-028)
adminRouter.get('/metrics', authMiddleware, roleGuard(['admin']), async (c) => {
  const userCounts = await c.env.DB.prepare(`
    SELECT
      COUNT(*) as total_users,
      SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as students,
      SUM(CASE WHEN role = 'mentor' THEN 1 ELSE 0 END) as mentors,
      SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins
    FROM users
  `).first<any>();

  const projectCounts = await c.env.DB.prepare(`
    SELECT
      COUNT(*) as total_projects,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN status = 'under_review' THEN 1 ELSE 0 END) as under_review
    FROM projects
  `).first<any>();

  const counts = await c.env.DB.prepare(`
    SELECT
      (SELECT COUNT(*) FROM tasks) as total_tasks,
      (SELECT COUNT(*) FROM artefacts) as total_artefacts,
      (SELECT COUNT(*) FROM messages) as total_ai_messages,
      (SELECT COUNT(*) FROM review_comments) as total_reviews
  `).first<any>();

  return c.json({
    metrics: {
      users: userCounts,
      projects: projectCounts,
      activity: counts,
      platform: {
        runtime: 'Cloudflare Workers (Edge)',
        database: 'Cloudflare D1 (Serverless SQLite)',
        status: 'Active (Global Edge)'
      }
    }
  });
});
