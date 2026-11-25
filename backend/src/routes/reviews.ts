import { Hono } from 'hono';
import { AppContext, Env, User, ReviewComment } from '../types';
import { authMiddleware, roleGuard } from '../middleware/auth';

export const reviewsRouter = new Hono<AppContext>();

// List all mentors available for project assignment
reviewsRouter.get('/mentors', authMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT id, name, email, department, bio FROM users WHERE role = 'mentor' AND status = 'active'"
  ).all<User>();

  return c.json({ mentors: results || [] });
});

// Submit project/artefact for Mentor Review (FR-021, FR-022)
reviewsRouter.post('/:id/submit-review', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  const projectId = c.req.param('id');
  const body = await c.req.json();
  const { mentor_id, artefact_id, note } = body;

  // Check mentorship assignment
  let assignment = await c.env.DB.prepare(
    'SELECT * FROM mentorship_assignments WHERE project_id = ?'
  ).bind(projectId).first();

  if (!assignment && mentor_id) {
    await c.env.DB.prepare(
      'INSERT INTO mentorship_assignments (id, project_id, mentor_id, assigned_by, status, notes) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(`ma_${crypto.randomUUID().slice(0, 10)}`, projectId, mentor_id, user.id, 'assigned', note || '').run();
  }

  // Update artefact status to 'under_review'
  if (artefact_id) {
    await c.env.DB.prepare("UPDATE artefacts SET status = 'under_review' WHERE id = ?").bind(artefact_id).run();
  }

  // Update project status to 'under_review'
  await c.env.DB.prepare("UPDATE projects SET status = 'under_review', updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(projectId).run();

  // Send notification to mentor
  const targetMentorId = mentor_id || (assignment as any)?.mentor_id;
  if (targetMentorId) {
    await c.env.DB.prepare(`
      INSERT INTO notifications (id, user_id, type, title, message, link)
      VALUES (?, ?, 'review_assigned', 'New Project Review Request', ?, ?)
    `).bind(
      `notif_${crypto.randomUUID().slice(0, 10)}`,
      targetMentorId,
      `${user.name} submitted their project deliverables for your review.`,
      `/projects/${projectId}`
    ).run();
  }

  return c.json({ message: 'Submitted for mentor review successfully' });
});

// Get review comments for an artefact (FR-023)
reviewsRouter.get('/artefacts/:artefactId/reviews', authMiddleware, async (c) => {
  const artefactId = c.req.param('artefactId');

  const { results } = await c.env.DB.prepare(`
    SELECT rc.*, u.name as mentor_name, u.email as mentor_email
    FROM review_comments rc
    LEFT JOIN users u ON rc.mentor_id = u.id
    WHERE rc.artefact_id = ?
    ORDER BY rc.created_at DESC
  `).bind(artefactId).all<ReviewComment>();

  return c.json({ reviews: results || [] });
});

// Post Mentor Review / Decision (FR-022, FR-023)
reviewsRouter.post('/artefacts/:artefactId/reviews', authMiddleware, roleGuard(['mentor', 'admin']), async (c) => {
  const user = c.get('user') as User;
  const artefactId = c.req.param('artefactId');
  const body = await c.req.json();
  const { comment, decision } = body;

  if (!comment || !decision) {
    return c.json({ error: 'Comment and decision (approved, changes_requested, reviewed) are required' }, 400);
  }

  const reviewId = `rc_${crypto.randomUUID().slice(0, 10)}`;

  await c.env.DB.prepare(`
    INSERT INTO review_comments (id, artefact_id, mentor_id, comment, decision)
    VALUES (?, ?, ?, ?, ?)
  `).bind(reviewId, artefactId, user.id, comment, decision).run();

  // Map decision to artefact status
  let artefactStatus = 'under_review';
  if (decision === 'approved') artefactStatus = 'approved';
  if (decision === 'changes_requested') artefactStatus = 'changes_requested';

  await c.env.DB.prepare('UPDATE artefacts SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(artefactStatus, artefactId).run();

  // Notify the project owner
  const artefact = await c.env.DB.prepare(`
    SELECT a.title, p.owner_id, p.id as project_id
    FROM artefacts a
    JOIN projects p ON a.project_id = p.id
    WHERE a.id = ?
  `).bind(artefactId).first<{ title: string; owner_id: string; project_id: string }>();

  if (artefact) {
    await c.env.DB.prepare(`
      INSERT INTO notifications (id, user_id, type, title, message, link)
      VALUES (?, ?, 'review_decision', ?, ?, ?)
    `).bind(
      `notif_${crypto.randomUUID().slice(0, 10)}`,
      artefact.owner_id,
      `Mentor Review: ${decision.replace('_', ' ').toUpperCase()}`,
      `${user.name} evaluated "${artefact.title}" with decision: ${decision}`,
      `/projects/${artefact.project_id}`
    ).run();
  }

  return c.json({
    message: 'Mentor feedback submitted successfully',
    review_id: reviewId,
    decision,
    status: artefactStatus
  }, 201);
});
