import { Hono } from 'hono';
import { AppContext, Env, User, Project } from '../types';
import { authMiddleware } from '../middleware/auth';

export const projectsRouter = new Hono<AppContext>();

// List Projects (Scoped to user role: students see own; mentors see assigned; admin sees all)
projectsRouter.get('/', authMiddleware, async (c) => {
  const user = c.get('user') as User;

  let query = '';
  let params: any[] = [];

  if (user.role === 'admin') {
    query = `
      SELECT p.*, u.name as owner_name, u.email as owner_email,
             m.name as mentor_name, ma.status as mentor_status
      FROM projects p
      LEFT JOIN users u ON p.owner_id = u.id
      LEFT JOIN mentorship_assignments ma ON p.id = ma.project_id
      LEFT JOIN users m ON ma.mentor_id = m.id
      ORDER BY p.updated_at DESC
    `;
  } else if (user.role === 'mentor') {
    query = `
      SELECT p.*, u.name as owner_name, u.email as owner_email,
             m.name as mentor_name, ma.status as mentor_status
      FROM projects p
      LEFT JOIN users u ON p.owner_id = u.id
      INNER JOIN mentorship_assignments ma ON p.id = ma.project_id AND ma.mentor_id = ?
      LEFT JOIN users m ON ma.mentor_id = m.id
      ORDER BY p.updated_at DESC
    `;
    params = [user.id];
  } else {
    // Student: owns the project or is a project member
    query = `
      SELECT p.*, u.name as owner_name, u.email as owner_email,
             m.name as mentor_name, ma.status as mentor_status
      FROM projects p
      LEFT JOIN users u ON p.owner_id = u.id
      LEFT JOIN mentorship_assignments ma ON p.id = ma.project_id
      LEFT JOIN users m ON ma.mentor_id = m.id
      WHERE p.owner_id = ? OR p.id IN (SELECT project_id FROM project_members WHERE user_id = ?)
      ORDER BY p.updated_at DESC
    `;
    params = [user.id, user.id];
  }

  const { results } = await c.env.DB.prepare(query).bind(...params).all<Project>();
  return c.json({ projects: results || [] });
});

// Create Project
projectsRouter.post('/', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  const body = await c.req.json();
  const {
    title, domain, description, problem_statement, objectives,
    scope, constraints, target_users, expected_outcome, recommended_stack, feasibility_data
  } = body;

  if (!title || !domain) {
    return c.json({ error: 'Project title and domain are required' }, 400);
  }

  const projectId = `proj_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;

  await c.env.DB.prepare(`
    INSERT INTO projects (
      id, owner_id, title, domain, description, problem_statement, objectives,
      scope, constraints, target_users, expected_outcome, status,
      recommended_stack, feasibility_data
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?)
  `).bind(
    projectId, user.id, title, domain,
    description || '', problem_statement || '', objectives || '',
    scope || '', constraints || '', target_users || '', expected_outcome || '',
    typeof recommended_stack === 'object' ? JSON.stringify(recommended_stack) : (recommended_stack || null),
    typeof feasibility_data === 'object' ? JSON.stringify(feasibility_data) : (feasibility_data || null)
  ).run();

  // Audit event
  await c.env.DB.prepare(
    'INSERT INTO audit_events (id, actor_id, action, resource_type, resource_id) VALUES (?, ?, ?, ?, ?)'
  ).bind(`aud_${crypto.randomUUID().slice(0, 8)}`, user.id, 'create_project', 'project', projectId).run();

  const created = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(projectId).first<Project>();
  return c.json({ message: 'Project created successfully', project: created }, 201);
});

// Get Project Details (with authorization check)
projectsRouter.get('/:id', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  const projectId = c.req.param('id');

  const project = await c.env.DB.prepare(`
    SELECT p.*, u.name as owner_name, u.email as owner_email,
           m.name as mentor_name, m.email as mentor_email, ma.status as mentor_status, ma.mentor_id
    FROM projects p
    LEFT JOIN users u ON p.owner_id = u.id
    LEFT JOIN mentorship_assignments ma ON p.id = ma.project_id
    LEFT JOIN users m ON ma.mentor_id = m.id
    WHERE p.id = ?
  `).bind(projectId).first<Project>();

  if (!project) {
    return c.json({ error: 'Project not found' }, 404);
  }

  // Authorization check (SRS Section 3.1)
  if (user.role === 'student' && project.owner_id !== user.id) {
    const isMember = await c.env.DB.prepare(
      'SELECT id FROM project_members WHERE project_id = ? AND user_id = ?'
    ).bind(projectId, user.id).first();
    if (!isMember) {
      return c.json({ error: 'Forbidden: You do not have access to this project' }, 403);
    }
  }

  return c.json({ project });
});

// Update Project
projectsRouter.patch('/:id', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  const projectId = c.req.param('id');
  const body = await c.req.json();

  const project = await c.env.DB.prepare('SELECT owner_id FROM projects WHERE id = ?').bind(projectId).first<Project>();
  if (!project) return c.json({ error: 'Project not found' }, 404);

  if (user.role === 'student' && project.owner_id !== user.id) {
    return c.json({ error: 'Forbidden: Only the project owner or administrator can edit this project' }, 403);
  }

  const updates: string[] = [];
  const params: any[] = [];

  const allowedFields = [
    'title', 'domain', 'description', 'problem_statement', 'objectives',
    'scope', 'constraints', 'target_users', 'expected_outcome', 'status',
    'recommended_stack', 'feasibility_data'
  ];

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      updates.push(`${field} = ?`);
      let val = body[field];
      if (typeof val === 'object' && val !== null) val = JSON.stringify(val);
      params.push(val);
    }
  }

  if (updates.length === 0) {
    return c.json({ message: 'No updates provided' });
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');
  params.push(projectId);

  await c.env.DB.prepare(`UPDATE projects SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

  const updated = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(projectId).first<Project>();
  return c.json({ message: 'Project updated successfully', project: updated });
});

// Project Progress & Stats Summary (FR-014)
projectsRouter.get('/:id/stats', authMiddleware, async (c) => {
  const projectId = c.req.param('id');

  const taskStats = await c.env.DB.prepare(`
    SELECT
      COUNT(*) as total_tasks,
      SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) as done_tasks,
      SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress_tasks,
      SUM(CASE WHEN status = 'blocked' THEN 1 ELSE 0 END) as blocked_tasks,
      SUM(CASE WHEN status = 'todo' THEN 1 ELSE 0 END) as todo_tasks,
      SUM(CASE WHEN due_date < DATE('now') AND status != 'done' THEN 1 ELSE 0 END) as overdue_tasks
    FROM tasks WHERE project_id = ?
  `).bind(projectId).first<any>();

  const milestonesCount = await c.env.DB.prepare(
    'SELECT COUNT(*) as count FROM milestones WHERE project_id = ?'
  ).bind(projectId).first<{ count: number }>();

  const artefactsCount = await c.env.DB.prepare(
    'SELECT COUNT(*) as count FROM artefacts WHERE project_id = ?'
  ).bind(projectId).first<{ count: number }>();

  const total = taskStats?.total_tasks || 0;
  const done = taskStats?.done_tasks || 0;
  const progressPercent = total > 0 ? Math.round((done / total) * 100) : 0;

  return c.json({
    stats: {
      total_tasks: total,
      done_tasks: done,
      in_progress_tasks: taskStats?.in_progress_tasks || 0,
      blocked_tasks: taskStats?.blocked_tasks || 0,
      todo_tasks: taskStats?.todo_tasks || 0,
      overdue_tasks: taskStats?.overdue_tasks || 0,
      total_milestones: milestonesCount?.count || 0,
      total_artefacts: artefactsCount?.count || 0,
      progress_percent: progressPercent
    }
  });
});
