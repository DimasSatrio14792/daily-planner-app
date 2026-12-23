import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

const dailySchema = z.object({
  mood: z.enum(['energized', 'focused', 'calm', 'tired']).optional().default('focused'),
  focus_intention: z.string().trim().max(400).optional().default(''),
  gratitude: z.string().trim().max(400).optional().default(''),
});

router.get('/:date', (req, res) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.params.date)) {
    return res.status(400).json({ error: 'Invalid date format' });
  }
  const row = db.prepare('SELECT * FROM daily_notes WHERE user_id = ? AND date = ?').get(req.user.id, req.params.date);
  return res.json({
    note: row || {
      date: req.params.date,
      mood: 'focused',
      focus_intention: '',
      gratitude: '',
    },
  });
});

router.put('/:date', (req, res) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.params.date)) {
    return res.status(400).json({ error: 'Invalid date format' });
  }
  const parsed = dailySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid daily note data' });
  }

  const now = new Date().toISOString();
  const { mood, focus_intention, gratitude } = parsed.data;
  const existing = db.prepare('SELECT id FROM daily_notes WHERE user_id = ? AND date = ?').get(req.user.id, req.params.date);

  if (existing) {
    db.prepare(`
      UPDATE daily_notes SET mood = ?, focus_intention = ?, gratitude = ?, updated_at = ?
      WHERE id = ?
    `).run(mood, focus_intention, gratitude, now, existing.id);
  } else {
    db.prepare(`
      INSERT INTO daily_notes (id, user_id, date, mood, focus_intention, gratitude, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(crypto.randomUUID(), req.user.id, req.params.date, mood, focus_intention, gratitude, now);
  }

  const updated = db.prepare('SELECT * FROM daily_notes WHERE user_id = ? AND date = ?').get(req.user.id, req.params.date);
  return res.json({ note: updated });
});

export default router;
