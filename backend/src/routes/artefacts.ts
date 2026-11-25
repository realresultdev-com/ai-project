import { Hono } from 'hono';
import { AppContext, Env, User, Project, Artefact, ArtefactVersion } from '../types';
import { authMiddleware } from '../middleware/auth';
import { AIService } from '../services/ai_service';
import { ExportService } from '../services/export_service';

export const artefactsRouter = new Hono<AppContext>();

// List artefacts for project (FR-017)
artefactsRouter.get('/:id/artefacts', authMiddleware, async (c) => {
  const projectId = c.req.param('id');

  const { results } = await c.env.DB.prepare(`
    SELECT a.*, av.content as latest_content
    FROM artefacts a
    LEFT JOIN artefact_versions av ON a.id = av.artefact_id AND a.current_version = av.version_no
    WHERE a.project_id = ?
    ORDER BY a.created_at DESC
  `).bind(projectId).all<Artefact & { latest_content: string }>();

  return c.json({ artefacts: results || [] });
});

// Create/Generate Artefact (Proposal, SRS, Architecture, Test Plan, Report Outline) (FR-017)
artefactsRouter.post('/:id/artefacts', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  const projectId = c.req.param('id');
  const body = await c.req.json();
  const { type = 'srs', title, generate_ai = true, custom_content } = body;

  const project = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(projectId).first<Project>();
  if (!project) return c.json({ error: 'Project not found' }, 404);

  const artefactId = `art_${crypto.randomUUID().slice(0, 10)}`;
  const defaultTitle = title || `${type.toUpperCase()} Specification - ${project.title}`;

  let content = custom_content || '';
  if (generate_ai && !content) {
    const aiService = new AIService(c.env);
    content = await aiService.generateArtefactContent(type, project);
  }

  // Create artefact record
  await c.env.DB.prepare(`
    INSERT INTO artefacts (id, project_id, created_by, type, title, current_version, status)
    VALUES (?, ?, ?, ?, ?, 1, 'draft')
  `).bind(artefactId, projectId, user.id, type, defaultTitle).run();

  // Create initial version 1
  const versionId = `art_ver_${crypto.randomUUID().slice(0, 10)}`;
  await c.env.DB.prepare(`
    INSERT INTO artefact_versions (id, artefact_id, version_no, content, created_by, change_note)
    VALUES (?, ?, 1, ?, ?, 'Initial draft created')
  `).bind(versionId, artefactId, content, user.id).run();

  return c.json({
    message: 'Artefact generated and saved',
    artefact: {
      id: artefactId,
      project_id: projectId,
      type,
      title: defaultTitle,
      current_version: 1,
      status: 'draft',
      content
    }
  }, 201);
});

// Get Artefact with current content
artefactsRouter.get('/artefacts/:artefactId', authMiddleware, async (c) => {
  const artefactId = c.req.param('artefactId');

  const artefact = await c.env.DB.prepare(`
    SELECT a.*, av.content as content
    FROM artefacts a
    LEFT JOIN artefact_versions av ON a.id = av.artefact_id AND a.current_version = av.version_no
    WHERE a.id = ?
  `).bind(artefactId).first<Artefact & { content: string }>();

  if (!artefact) return c.json({ error: 'Artefact not found' }, 404);

  return c.json({ artefact });
});

// Save updated version / edit artefact (FR-018)
artefactsRouter.patch('/artefacts/:artefactId', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  const artefactId = c.req.param('artefactId');
  const body = await c.req.json();
  const { content, title, change_note, status } = body;

  const artefact = await c.env.DB.prepare('SELECT * FROM artefacts WHERE id = ?').bind(artefactId).first<Artefact>();
  if (!artefact) return c.json({ error: 'Artefact not found' }, 404);

  let nextVersion = artefact.current_version;

  if (content !== undefined) {
    nextVersion += 1;
    const versionId = `art_ver_${crypto.randomUUID().slice(0, 10)}`;

    await c.env.DB.prepare(`
      INSERT INTO artefact_versions (id, artefact_id, version_no, content, created_by, change_note)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(versionId, artefactId, nextVersion, content, user.id, change_note || `Version ${nextVersion} revision`).run();
  }

  // Update artefact header
  await c.env.DB.prepare(`
    UPDATE artefacts
    SET current_version = ?,
        title = COALESCE(?, title),
        status = COALESCE(?, status),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(nextVersion, title || null, status || null, artefactId).run();

  return c.json({
    message: 'Artefact updated successfully',
    version_no: nextVersion
  });
});

// Get version history (FR-018)
artefactsRouter.get('/artefacts/:artefactId/versions', authMiddleware, async (c) => {
  const artefactId = c.req.param('artefactId');

  const { results } = await c.env.DB.prepare(`
    SELECT av.*, u.name as author_name
    FROM artefact_versions av
    LEFT JOIN users u ON av.created_by = u.id
    WHERE av.artefact_id = ?
    ORDER BY av.version_no DESC
  `).bind(artefactId).all<ArtefactVersion & { author_name: string }>();

  return c.json({ versions: results || [] });
});

// Export Artefact (Markdown, HTML, DOCX) (FR-019)
artefactsRouter.post('/artefacts/:artefactId/export', authMiddleware, async (c) => {
  const artefactId = c.req.param('artefactId');
  const { format = 'markdown' } = await c.req.json().catch(() => ({ format: 'markdown' }));

  const artefact = await c.env.DB.prepare(`
    SELECT a.*, av.content as content
    FROM artefacts a
    LEFT JOIN artefact_versions av ON a.id = av.artefact_id AND a.current_version = av.version_no
    WHERE a.id = ?
  `).bind(artefactId).first<Artefact & { content: string }>();

  if (!artefact) return c.json({ error: 'Artefact not found' }, 404);

  const content = artefact.content || '';

  if (format === 'html') {
    const html = ExportService.toHtml(artefact.title, artefact.type, content);
    return new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `attachment; filename="${artefact.title.replace(/[^a-zA-Z0-9]/g, '_')}.html"`
      }
    });
  }

  // Markdown default
  const markdown = ExportService.toMarkdown(artefact.title, artefact.type, content);
  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': `attachment; filename="${artefact.title.replace(/[^a-zA-Z0-9]/g, '_')}.md"`
    }
  });
});
