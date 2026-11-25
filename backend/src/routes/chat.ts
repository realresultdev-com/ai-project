import { Hono } from 'hono';
import { AppContext, Env, User, Conversation, Message, KnowledgeSource } from '../types';
import { authMiddleware } from '../middleware/auth';
import { AIService } from '../services/ai_service';

export const chatRouter = new Hono<AppContext>();

// List conversations for project or user (FR-016)
chatRouter.get('/:id/conversations', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  const projectId = c.req.param('id');

  const { results } = await c.env.DB.prepare(
    'SELECT * FROM conversations WHERE project_id = ? AND user_id = ? ORDER BY updated_at DESC'
  ).bind(projectId, user.id).all<Conversation>();

  return c.json({ conversations: results || [] });
});

// Create conversation (FR-016)
chatRouter.post('/:id/conversations', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  const projectId = c.req.param('id');
  const body = await c.req.json();
  const title = body.title || 'New AI Mentor Consultation';

  const convId = `conv_${crypto.randomUUID().slice(0, 10)}`;

  await c.env.DB.prepare(
    'INSERT INTO conversations (id, user_id, project_id, title) VALUES (?, ?, ?, ?)'
  ).bind(convId, user.id, projectId, title).run();

  const conv = await c.env.DB.prepare('SELECT * FROM conversations WHERE id = ?').bind(convId).first<Conversation>();
  return c.json({ conversation: conv }, 201);
});

// Get messages in conversation (FR-016)
chatRouter.get('/conversations/:convId/messages', authMiddleware, async (c) => {
  const convId = c.req.param('convId');

  const { results } = await c.env.DB.prepare(
    'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC'
  ).bind(convId).all<Message>();

  return c.json({ messages: results || [] });
});

// Post message to conversation & receive AI response (FR-015, FR-024)
chatRouter.post('/conversations/:convId/messages', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  const convId = c.req.param('convId');
  const body = await c.req.json();
  const { content } = body;

  if (!content || !content.trim()) {
    return c.json({ error: 'Message content is required' }, 400);
  }

  // Find conversation & parent project
  const conv = await c.env.DB.prepare('SELECT * FROM conversations WHERE id = ?').bind(convId).first<Conversation>();
  if (!conv) return c.json({ error: 'Conversation not found' }, 404);

  // Load project context for AI context-awareness (SRS Section 8.2)
  let projectContext: any = null;
  if (conv.project_id) {
    projectContext = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(conv.project_id).first();
  }

  // Retrieve relevant knowledge snippets (RAG - FR-024)
  const { results: knowledge } = await c.env.DB.prepare(
    "SELECT title, content FROM knowledge_sources WHERE status = 'active' LIMIT 3"
  ).all<KnowledgeSource>();
  const snippets = (knowledge || []).map(k => `[${k.title}]: ${k.content}`);

  // Save user message
  const userMsgId = `msg_${crypto.randomUUID().slice(0, 10)}`;
  await c.env.DB.prepare(
    'INSERT INTO messages (id, conversation_id, role, content) VALUES (?, ?, ?, ?)'
  ).bind(userMsgId, convId, 'user', content.trim()).run();

  // Call AI Service
  const aiService = new AIService(c.env);
  const aiResult = await aiService.answerQuestion(content, projectContext, snippets);

  // Save AI response
  const aiMsgId = `msg_${crypto.randomUUID().slice(0, 10)}`;
  await c.env.DB.prepare(
    'INSERT INTO messages (id, conversation_id, role, content, model_name) VALUES (?, ?, ?, ?, ?)'
  ).bind(aiMsgId, convId, 'assistant', aiResult.answer, aiResult.model).run();

  // Update conversation timestamp
  await c.env.DB.prepare('UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(convId).run();

  return c.json({
    user_message: { id: userMsgId, role: 'user', content: content.trim() },
    assistant_message: {
      id: aiMsgId,
      role: 'assistant',
      content: aiResult.answer,
      model_name: aiResult.model,
      sources: aiResult.sources
    }
  });
});

// AI Feedback (FR-029)
chatRouter.post('/feedback', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  const body = await c.req.json();
  const { message_id, rating, feedback_text } = body;

  const id = `fb_${crypto.randomUUID().slice(0, 10)}`;
  await c.env.DB.prepare(
    'INSERT INTO ai_feedback (id, user_id, message_id, rating, feedback_text) VALUES (?, ?, ?, ?, ?)'
  ).bind(id, user.id, message_id, rating, feedback_text || '').run();

  return c.json({ message: 'Feedback recorded. Thank you for improving AI quality!' });
});
