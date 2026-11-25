import { Context, Next } from 'hono';
import { AppContext, Env, User, UserRole } from '../types';

export interface AuthPayload {
  userId: string;
  email: string;
  role: UserRole;
  exp: number;
}

// Web Crypto HMAC SHA-256 for Cloudflare Workers
async function getKey(secret: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

function base64UrlEncode(str: string): string {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): string {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  return atob(str);
}

export async function createToken(payload: Omit<AuthPayload, 'exp'>, secret: string, expiresInHours = 72): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + expiresInHours * 3600;
  const fullPayload: AuthPayload = { ...payload, exp };
  
  const header = { alg: 'HS256', typ: 'JWT' };
  const encHeader = base64UrlEncode(JSON.stringify(header));
  const encPayload = base64UrlEncode(JSON.stringify(fullPayload));
  const data = `${encHeader}.${encPayload}`;
  
  const key = await getKey(secret);
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  const encSig = base64UrlEncode(String.fromCharCode(...new Uint8Array(sigBuf)));
  
  return `${data}.${encSig}`;
}

export async function verifyToken(token: string, secret: string): Promise<AuthPayload | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [encHeader, encPayload, encSig] = parts;
    const data = `${encHeader}.${encPayload}`;
    
    const key = await getKey(secret);
    const sigStr = base64UrlDecode(encSig);
    const sigBytes = new Uint8Array(sigStr.length);
    for (let i = 0; i < sigStr.length; i++) sigBytes[i] = sigStr.charCodeAt(i);
    
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(data));
    if (!valid) return null;
    
    const payload: AuthPayload = JSON.parse(base64UrlDecode(encPayload));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null; // Token expired
    }
    return payload;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder();
  const hashBuf = await crypto.subtle.digest('SHA-256', enc.encode(password));
  return Array.from(new Uint8Array(hashBuf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function authMiddleware(c: Context<AppContext>, next: Next) {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized: Missing or invalid Authorization header' }, 401);
  }

  const token = authHeader.substring(7).trim();
  const secret = c.env.JWT_SECRET || 'project-mentor-jwt-secret-cloudflare-d1-secure-key';
  const payload = await verifyToken(token, secret);

  if (!payload) {
    return c.json({ error: 'Unauthorized: Session expired or invalid token' }, 401);
  }

  // Load user from D1 database
  const user = await c.env.DB.prepare(
    'SELECT id, name, email, role, avatar_url, department, bio, status, created_at, updated_at FROM users WHERE id = ?'
  )
    .bind(payload.userId)
    .first<User>();

  if (!user || user.status === 'suspended') {
    return c.json({ error: 'Unauthorized: User account suspended or not found' }, 401);
  }

  c.set('user', user);
  await next();
}

export function roleGuard(allowedRoles: UserRole[]) {
  return async (c: Context<AppContext>, next: Next) => {
    const user = c.get('user');
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    if (!allowedRoles.includes(user.role)) {
      return c.json({ error: `Forbidden: Requires one of [${allowedRoles.join(', ')}] role` }, 403);
    }
    await next();
  };
}
