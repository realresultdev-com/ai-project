import { Hono } from 'hono';
import { AppContext, Env, User, Project } from '../types';
import { authMiddleware } from '../middleware/auth';
import { AIService } from '../services/ai_service';

export const aiMentorRouter = new Hono<AppContext>();

// POST /api/v1/projects/:id/refine-idea (FR-007, FR-008)
aiMentorRouter.post('/:id/refine-idea', authMiddleware, async (c) => {
  const projectId = c.req.param('id');
  const project = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(projectId).first<Project>();

  if (!project) return c.json({ error: 'Project not found' }, 404);

  const aiService = new AIService(c.env);
  const refined = await aiService.refineIdea(project);

  // Optionally auto-update empty fields on the project
  await c.env.DB.prepare(`
    UPDATE projects
    SET problem_statement = COALESCE(NULLIF(problem_statement, ''), ?),
        objectives = COALESCE(NULLIF(objectives, ''), ?),
        scope = COALESCE(NULLIF(scope, ''), ?),
        target_users = COALESCE(NULLIF(target_users, ''), ?),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(
    refined.problem_statement,
    refined.objectives.join('\n'),
    refined.scope,
    refined.target_users,
    projectId
  ).run();

  return c.json({
    message: 'Idea refined successfully',
    refinement: refined
  });
});

// POST /api/v1/projects/:id/feasibility (FR-009)
aiMentorRouter.post('/:id/feasibility', authMiddleware, async (c) => {
  const projectId = c.req.param('id');
  const project = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(projectId).first<Project>();

  if (!project) return c.json({ error: 'Project not found' }, 404);

  const aiService = new AIService(c.env);
  const feasibility = await aiService.assessFeasibility(project);

  await c.env.DB.prepare(`
    UPDATE projects SET feasibility_data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
  `).bind(JSON.stringify(feasibility), projectId).run();

  return c.json({
    message: 'Feasibility assessed successfully',
    feasibility
  });
});

// POST /api/v1/projects/:id/recommend-tech (FR-010)
aiMentorRouter.post('/:id/recommend-tech', authMiddleware, async (c) => {
  const projectId = c.req.param('id');
  const project = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(projectId).first<Project>();

  if (!project) return c.json({ error: 'Project not found' }, 404);

  const aiService = new AIService(c.env);
  const recommendations = await aiService.recommendTechStack(project);

  await c.env.DB.prepare(`
    UPDATE projects SET recommended_stack = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
  `).bind(JSON.stringify(recommendations), projectId).run();

  return c.json({
    message: 'Technology stack recommendations generated',
    recommendations
  });
});
