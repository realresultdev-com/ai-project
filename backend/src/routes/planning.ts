import { Hono } from 'hono';
import { AppContext, Env, User, Project, Milestone, Task } from '../types';
import { authMiddleware } from '../middleware/auth';
import { AIService } from '../services/ai_service';

export const planningRouter = new Hono<AppContext>();

// Generate AI Project Plan preview (FR-011)
planningRouter.post('/:id/generate-plan', authMiddleware, async (c) => {
  const projectId = c.req.param('id');
  const project = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(projectId).first<Project>();
  if (!project) return c.json({ error: 'Project not found' }, 404);

  const aiService = new AIService(c.env);
  const plan = await aiService.generatePlan(project);

  return c.json({
    message: 'Plan generated for preview',
    plan
  });
});

// Apply & Persist approved Plan into Milestones & Tasks (FR-011, FR-012)
planningRouter.post('/:id/apply-plan', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  const projectId = c.req.param('id');
  const body = await c.req.json();
  const { milestones } = body;

  if (!milestones || !Array.isArray(milestones)) {
    return c.json({ error: 'Invalid plan: milestones array is required' }, 400);
  }

  // Calculate realistic sequential due dates based on current date
  const now = new Date();
  let accumulatedDays = 7;

  for (let mIdx = 0; mIdx < milestones.length; mIdx++) {
    const m = milestones[mIdx];
    const milestoneId = `ms_${crypto.randomUUID().slice(0, 10)}`;
    accumulatedDays += (m.suggested_duration_weeks || 3) * 7;
    const dueDate = new Date(now.getTime() + accumulatedDays * 86400000).toISOString().split('T')[0];

    await c.env.DB.prepare(`
      INSERT INTO milestones (id, project_id, title, description, due_date, status, order_index)
      VALUES (?, ?, ?, ?, ?, 'pending', ?)
    `).bind(milestoneId, projectId, m.title, m.description || '', dueDate, mIdx + 1).run();

    if (m.tasks && Array.isArray(m.tasks)) {
      for (let tIdx = 0; tIdx < m.tasks.length; tIdx++) {
        const t = m.tasks[tIdx];
        const taskId = `tsk_${crypto.randomUUID().slice(0, 10)}`;
        const taskDue = new Date(now.getTime() + (accumulatedDays - (m.tasks.length - tIdx) * 3) * 86400000)
          .toISOString().split('T')[0];

        await c.env.DB.prepare(`
          INSERT INTO tasks (id, project_id, milestone_id, assignee_id, title, description, status, priority, due_date, order_index)
          VALUES (?, ?, ?, ?, ?, ?, 'todo', ?, ?, ?)
        `).bind(
          taskId, projectId, milestoneId, user.id,
          t.title, t.description || '', t.priority || 'medium', taskDue, tIdx + 1
        ).run();
      }
    }
  }

  // Update project status to planning / in_progress
  await c.env.DB.prepare("UPDATE projects SET status = 'in_progress', updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(projectId).run();

  return c.json({ message: 'Plan applied successfully into milestones and tasks' });
});

// List Milestones
planningRouter.get('/:id/milestones', authMiddleware, async (c) => {
  const projectId = c.req.param('id');
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM milestones WHERE project_id = ? ORDER BY order_index ASC'
  ).bind(projectId).all<Milestone>();

  return c.json({ milestones: results || [] });
});

// List Tasks (FR-012, FR-013)
planningRouter.get('/:id/tasks', authMiddleware, async (c) => {
  const projectId = c.req.param('id');
  const { results } = await c.env.DB.prepare(`
    SELECT t.*, m.title as milestone_title, u.name as assignee_name
    FROM tasks t
    LEFT JOIN milestones m ON t.milestone_id = m.id
    LEFT JOIN users u ON t.assignee_id = u.id
    WHERE t.project_id = ?
    ORDER BY t.order_index ASC, t.created_at DESC
  `).bind(projectId).all<Task>();

  return c.json({ tasks: results || [] });
});

// Create Task (FR-012)
planningRouter.post('/:id/tasks', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  const projectId = c.req.param('id');
  const body = await c.req.json();
  const { title, description, milestone_id, priority = 'medium', due_date, status = 'todo' } = body;

  if (!title) return c.json({ error: 'Task title is required' }, 400);

  const taskId = `tsk_${crypto.randomUUID().slice(0, 10)}`;

  await c.env.DB.prepare(`
    INSERT INTO tasks (id, project_id, milestone_id, assignee_id, title, description, status, priority, due_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(taskId, projectId, milestone_id || null, user.id, title, description || '', status, priority, due_date || null).run();

  const task = await c.env.DB.prepare('SELECT * FROM tasks WHERE id = ?').bind(taskId).first<Task>();
  return c.json({ message: 'Task created', task }, 201);
});

// Update Task status / priority / fields (FR-013)
planningRouter.patch('/tasks/:taskId', authMiddleware, async (c) => {
  const taskId = c.req.param('taskId');
  const body = await c.req.json();

  const updates: string[] = [];
  const params: any[] = [];

  const fields = ['title', 'description', 'status', 'priority', 'due_date', 'milestone_id', 'order_index'];
  for (const f of fields) {
    if (body[f] !== undefined) {
      updates.push(`${f} = ?`);
      params.push(body[f]);
    }
  }

  if (body.status === 'done') {
    updates.push("completed_at = CURRENT_TIMESTAMP");
  } else if (body.status) {
    updates.push("completed_at = NULL");
  }

  if (updates.length === 0) return c.json({ message: 'No updates provided' });

  updates.push('updated_at = CURRENT_TIMESTAMP');
  params.push(taskId);

  await c.env.DB.prepare(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

  const updated = await c.env.DB.prepare('SELECT * FROM tasks WHERE id = ?').bind(taskId).first<Task>();
  return c.json({ message: 'Task updated', task: updated });
});

// Delete Task (FR-012)
planningRouter.delete('/tasks/:taskId', authMiddleware, async (c) => {
  const taskId = c.req.param('taskId');
  await c.env.DB.prepare('DELETE FROM tasks WHERE id = ?').bind(taskId).run();
  return c.json({ message: 'Task deleted successfully' });
});
