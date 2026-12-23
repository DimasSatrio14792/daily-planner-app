import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';
import { generateSmartCoaching } from '../smartCoach.js';

const router = Router();
router.use(requireAuth);

const smartCoachSchema = z.object({
  title: z.string().trim().min(1, 'Goal title is required').max(140),
  description: z.string().trim().max(500).optional().default(''),
  category: z.enum(['Career', 'Health', 'Learning', 'Finance', 'Personal']).optional().default('Career'),
  target_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid target date').optional(),
});

const goalCreateSchema = z.object({
  title: z.string().trim().min(1, 'Goal title is required').max(140),
  description: z.string().trim().max(500).optional().default(''),
  category: z.enum(['Career', 'Health', 'Learning', 'Finance', 'Personal']).optional().default('Career'),
  target_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid target date'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional().default('#8B5CF6'),
  milestones: z.array(z.string().trim().min(1).max(160)).max(20).optional().default([]),
  smart: z.any().optional().nullable(),
});

function getGoalWithMilestones(goalId, userId) {
  const goal = db.prepare('SELECT * FROM goals WHERE id = ? AND user_id = ?').get(goalId, userId);
  if (!goal) return null;
  const milestones = db.prepare('SELECT * FROM goal_milestones WHERE goal_id = ? ORDER BY sort_order ASC').all(goalId);
  const total = milestones.length;
  const done = milestones.filter((m) => m.completed === 1).length;
  const progress = total > 0 ? Math.round((done / total) * 100) : goal.status === 'completed' ? 100 : 0;

  let smart = null;
  if (goal.smart_json) {
    try {
      smart = JSON.parse(goal.smart_json);
    } catch {
      smart = null;
    }
  }

  return {
    id: goal.id,
    title: goal.title,
    description: goal.description,
    category: goal.category,
    target_date: goal.target_date,
    color: goal.color,
    status: goal.status,
    progress,
    smart,
    reflection: {
      unachieved: goal.reflection_unachieved || '',
      adjustment: goal.reflection_adjustment || '',
      updated_at: goal.reflection_updated_at || '',
    },
    milestones: milestones.map((m) => ({
      id: m.id,
      title: m.title,
      completed: Boolean(m.completed),
      sort_order: m.sort_order,
    })),
    created_at: goal.created_at,
  };
}

router.post('/smart-coach', (req, res) => {
  const parsed = smartCoachSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Goal title is required' });
  }

  const profileRow = db.prepare('SELECT profile_json FROM psychometric_profiles WHERE user_id = ?').get(req.user.id);
  let profileData = null;
  if (profileRow?.profile_json) {
    try {
      profileData = JSON.parse(profileRow.profile_json);
    } catch {
      profileData = null;
    }
  }

  const defaultTarget = new Date();
  defaultTarget.setDate(defaultTarget.getDate() + 30);

  const coaching = generateSmartCoaching({
    title: parsed.data.title,
    description: parsed.data.description,
    category: parsed.data.category,
    target_date: parsed.data.target_date || defaultTarget.toISOString().slice(0, 10),
    profileData,
  });

  return res.json({ coaching });
});

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT id FROM goals WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  const goals = rows.map((r) => getGoalWithMilestones(r.id, req.user.id)).filter(Boolean);
  return res.json({ goals });
});

router.post('/', (req, res) => {
  const parsed = goalCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid goal data' });
  }

  const { title, description, category, target_date, color, milestones, smart } = parsed.data;
  const goalId = crypto.randomUUID();
  const now = new Date().toISOString();
  const smartJson = smart ? JSON.stringify(smart) : '';

  db.prepare(`
    INSERT INTO goals (id, user_id, title, description, category, target_date, color, status, smart_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
  `).run(goalId, req.user.id, title, description, category, target_date, color, smartJson, now);

  const insertMs = db.prepare(`
    INSERT INTO goal_milestones (id, goal_id, title, completed, sort_order)
    VALUES (?, ?, ?, 0, ?)
  `);
  milestones.forEach((mTitle, idx) => {
    insertMs.run(crypto.randomUUID(), goalId, mTitle, idx + 1);
  });

  return res.status(201).json({ goal: getGoalWithMilestones(goalId, req.user.id) });
});

router.patch('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM goals WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!existing) {
    return res.status(404).json({ error: 'Goal not found' });
  }

  const schema = goalCreateSchema.omit({ milestones: true }).extend({
    status: z.enum(['active', 'completed']).optional(),
  }).partial();

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update' });
  }

  const d = parsed.data;
  db.prepare(`
    UPDATE goals SET title = ?, description = ?, category = ?, target_date = ?, color = ?, status = ?
    WHERE id = ? AND user_id = ?
  `).run(
    d.title ?? existing.title,
    d.description ?? existing.description,
    d.category ?? existing.category,
    d.target_date ?? existing.target_date,
    d.color ?? existing.color,
    d.status ?? existing.status,
    req.params.id,
    req.user.id
  );

  return res.json({ goal: getGoalWithMilestones(req.params.id, req.user.id) });
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM goals WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Goal not found' });
  }
  return res.json({ ok: true });
});

router.post('/:id/milestones', (req, res) => {
  const goal = db.prepare('SELECT id FROM goals WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!goal) return res.status(404).json({ error: 'Goal not found' });

  const parsed = z.object({ title: z.string().trim().min(1).max(160) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Milestone title is required' });

  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM goal_milestones WHERE goal_id = ?').get(req.params.id);
  const nextOrder = Number(countRow?.cnt || 0) + 1;

  db.prepare('INSERT INTO goal_milestones (id, goal_id, title, completed, sort_order) VALUES (?, ?, ?, 0, ?)')
    .run(crypto.randomUUID(), req.params.id, parsed.data.title, nextOrder);

  return res.status(201).json({ goal: getGoalWithMilestones(req.params.id, req.user.id) });
});

router.patch('/:id/milestones/:milestoneId', (req, res) => {
  const goal = db.prepare('SELECT id FROM goals WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!goal) return res.status(404).json({ error: 'Goal not found' });

  const ms = db.prepare('SELECT * FROM goal_milestones WHERE id = ? AND goal_id = ?').get(req.params.milestoneId, req.params.id);
  if (!ms) return res.status(404).json({ error: 'Milestone not found' });

  const parsed = z.object({
    completed: z.boolean().optional(),
    title: z.string().trim().min(1).max(160).optional(),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid milestone update' });

  const completed = parsed.data.completed !== undefined ? (parsed.data.completed ? 1 : 0) : ms.completed;
  const title = parsed.data.title ?? ms.title;

  db.prepare('UPDATE goal_milestones SET completed = ?, title = ? WHERE id = ?').run(completed, title, ms.id);

  return res.json({ goal: getGoalWithMilestones(req.params.id, req.user.id) });
});

router.delete('/:id/milestones/:milestoneId', (req, res) => {
  const goal = db.prepare('SELECT id FROM goals WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!goal) return res.status(404).json({ error: 'Goal not found' });

  db.prepare('DELETE FROM goal_milestones WHERE id = ? AND goal_id = ?').run(req.params.milestoneId, req.params.id);
  return res.json({ goal: getGoalWithMilestones(req.params.id, req.user.id) });
});

router.patch('/:id/reflection', (req, res) => {
  const goal = db.prepare('SELECT id FROM goals WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!goal) return res.status(404).json({ error: 'Goal not found' });

  const parsed = z.object({
    unachieved: z.string().trim().max(1000).optional().default(''),
    adjustment: z.string().trim().max(1000).optional().default(''),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid reflection data' });

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE goals SET reflection_unachieved = ?, reflection_adjustment = ?, reflection_updated_at = ?
    WHERE id = ? AND user_id = ?
  `).run(parsed.data.unachieved, parsed.data.adjustment, now, req.params.id, req.user.id);

  return res.json({ goal: getGoalWithMilestones(req.params.id, req.user.id) });
});

export default router;
