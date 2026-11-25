import { Hono } from 'hono';
import { AppContext, Env, User } from '../types';
import { createToken, hashPassword, authMiddleware } from '../middleware/auth';

export const authRouter = new Hono<AppContext>();

// Register
authRouter.post('/register', async (c) => {
  const body = await c.req.json();
  const { name, email, password, role = 'student', department, bio } = body;

  if (!name || !email || !password) {
    return c.json({ error: 'Name, email, and password are required' }, 400);
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?')
    .bind(normalizedEmail)
    .first();

  if (existing) {
    return c.json({ error: 'An account with this email address already exists' }, 409);
  }

  const id = `usr_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
  const passwordHash = await hashPassword(password);
  const userRole = ['student', 'mentor', 'admin'].includes(role) ? role : 'student';

  await c.env.DB.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, department, bio, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`
  )
    .bind(id, name, normalizedEmail, passwordHash, userRole, department || '', bio || '')
    .run();

  const token = await createToken(
    { userId: id, email: normalizedEmail, role: userRole as any },
    c.env.JWT_SECRET || 'project-mentor-jwt-secret-cloudflare-d1-secure-key'
  );

  return c.json({
    message: 'Registration successful',
    token,
    user: { id, name, email: normalizedEmail, role: userRole, department, bio }
  }, 201);
});

// Login
authRouter.post('/login', async (c) => {
  const body = await c.req.json();
  const { email, password } = body;

  if (!email || !password) {
    return c.json({ error: 'Email and password are required' }, 400);
  }

  const normalizedEmail = email.toLowerCase().trim();
  const passwordHash = await hashPassword(password);

  const user = await c.env.DB.prepare(
    'SELECT id, name, email, role, department, bio, status FROM users WHERE email = ? AND password_hash = ?'
  )
    .bind(normalizedEmail, passwordHash)
    .first<User>();

  if (!user) {
    return c.json({ error: 'Invalid email or password' }, 401);
  }

  if (user.status === 'suspended') {
    return c.json({ error: 'Your account has been suspended by an administrator' }, 403);
  }

  const token = await createToken(
    { userId: user.id, email: user.email, role: user.role },
    c.env.JWT_SECRET || 'project-mentor-jwt-secret-cloudflare-d1-secure-key'
  );

  return c.json({
    message: 'Login successful',
    token,
    user
  });
});

// 1-Click Fast Demo Login (Student, Mentor, Admin)
authRouter.post('/demo-login', async (c) => {
  const { role = 'student' } = await c.req.json().catch(() => ({ role: 'student' }));
  const emailMap: Record<string, string> = {
    student: 'student@university.edu',
    mentor: 'mentor@university.edu',
    admin: 'admin@university.edu'
  };

  const targetEmail = emailMap[role] || 'student@university.edu';
  const user = await c.env.DB.prepare(
    'SELECT id, name, email, role, department, bio, status FROM users WHERE email = ?'
  )
    .bind(targetEmail)
    .first<User>();

  if (!user) {
    return c.json({ error: `Demo account for ${role} not found in database` }, 404);
  }

  const token = await createToken(
    { userId: user.id, email: user.email, role: user.role },
    c.env.JWT_SECRET || 'project-mentor-jwt-secret-cloudflare-d1-secure-key'
  );

  return c.json({
    message: `Logged in as demo ${role}`,
    token,
    user
  });
});

// Current User Profile
authRouter.get('/me', authMiddleware, async (c) => {
  const user = c.get('user') as User;
  
  // Unread notifications count
  const unreadCount = await c.env.DB.prepare(
    'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND read_at IS NULL'
  )
    .bind(user.id)
    .first<{ count: number }>();

  return c.json({
    user,
    unread_notifications: unreadCount?.count || 0
  });
});

// Invalidate Session
authRouter.post('/logout', authMiddleware, async (c) => {
  return c.json({ message: 'Successfully logged out' });
});
