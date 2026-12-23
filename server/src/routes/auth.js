import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db, hashPassword, verifyPassword } from '../db.js';
import { signToken, setAuthCookie, clearAuthCookie, requireAuth } from '../auth.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role_title: z.string().trim().max(80).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().min(2, 'Email or ID is required').max(120).toLowerCase(),
  password: z.string().min(1),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email('Valid email is required').toLowerCase().optional(),
  role_title: z.string().trim().max(80).optional(),
  new_password: z.string().min(8, 'New password must be at least 8 characters').max(128).optional(),
});

function sanitizeUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role_title: row.role_title || 'Member',
    avatar_url: row.avatar_url || '',
    created_at: row.created_at,
  };
}

router.post('/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
  }

  const { name, email, password, role_title } = parsed.data;
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const passwordHash = hashPassword(password);

  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role_title, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, name, email, passwordHash, role_title || 'Planner Member', now);

  // Create default starter project for new user
  db.prepare(`
    INSERT INTO projects (id, user_id, name, description, color, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(crypto.randomUUID(), id, 'Personal', 'Daily personal tasks & routines', '#8B5CF6', now);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  const token = signToken(user);
  setAuthCookie(res, token);

  return res.status(201).json({ user: sanitizeUser(user), token });
});

router.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const { email, password } = parsed.data;
  const user = email.includes('@')
    ? db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(email)
    : db.prepare('SELECT * FROM users WHERE LOWER(name) = ? OR LOWER(email) = ?').get(email, `${email}@planner.app`);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email/ID or password' });
  }

  const token = signToken(user);
  setAuthCookie(res, token);

  return res.json({ user: sanitizeUser(user), token });
});

router.post('/demo', (_req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get('dimas@planner.app');
  if (!user) {
    return res.status(404).json({ error: 'Demo account unavailable' });
  }
  const token = signToken(user);
  setAuthCookie(res, token);
  return res.json({ user: sanitizeUser(user), token });
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  return res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.json({ user: sanitizeUser(user) });
});

router.patch('/me', requireAuth, (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
  }

  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!existing) {
    return res.status(404).json({ error: 'User not found' });
  }

  const nextName = parsed.data.name ?? existing.name;
  const nextEmail = parsed.data.email ?? existing.email;
  const nextRole = parsed.data.role_title ?? existing.role_title;
  const nextPasswordHash = parsed.data.new_password
    ? hashPassword(parsed.data.new_password)
    : existing.password_hash;

  if (nextEmail !== existing.email) {
    const taken = db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').get(nextEmail, req.user.id);
    if (taken) {
      return res.status(409).json({ error: 'This email/ID is already in use' });
    }
  }

  db.prepare('UPDATE users SET name = ?, email = ?, role_title = ?, password_hash = ? WHERE id = ?')
    .run(nextName, nextEmail, nextRole, nextPasswordHash, req.user.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);

  return res.json({ user: sanitizeUser(updated) });
});

export default router;
