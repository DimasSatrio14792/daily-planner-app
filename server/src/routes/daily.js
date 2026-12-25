import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

const dailySchema = z.object({
  mood: z.enum(['energized', 'focused', 'calm', 'tired']).optional(),
  focus_intention: z.string().trim().max(400).optional(),
  gratitude: z.string().trim().max(400).optional(),
  water_glasses: z.number().int().min(0).max(20).optional(),
  water_goal: z.number().int().min(1).max(20).optional(),
  sleep_hours: z.number().min(0).max(16).optional(),
  energy_level: z.number().int().min(0).max(100).optional(),
  scene_vibe: z.enum(['auto', 'meadow', 'coral', 'koi', 'night']).optional(),
});

function getUserXp(userId) {
  const doneTasks = Number(
    db.prepare("SELECT COUNT(*) AS cnt FROM tasks WHERE user_id = ? AND status = 'done'").get(userId)?.cnt || 0
  );
  const doneMs = Number(
    db.prepare(`
      SELECT COUNT(*) AS cnt
      FROM goal_milestones m
      JOIN goals g ON m.goal_id = g.id
      WHERE g.user_id = ? AND m.completed = 1
    `).get(userId)?.cnt || 0
  );
  const waterTotal = Number(
    db.prepare('SELECT COALESCE(SUM(water_glasses), 0) AS total FROM daily_notes WHERE user_id = ?').get(userId)?.total || 0
  );
  return doneTasks * 15 + doneMs * 25 + waterTotal * 5;
}

function formatDailyNote(row, date, xp) {
  return {
    date: row?.date || date,
    mood: row?.mood || 'focused',
    focus_intention: row?.focus_intention || '',
    gratitude: row?.gratitude || '',
    water_glasses: Number(row?.water_glasses ?? 0),
    water_goal: Number(row?.water_goal ?? 8),
    sleep_hours: Number(row?.sleep_hours ?? 7.5),
    energy_level: Number(row?.energy_level ?? 70),
    scene_vibe: row?.scene_vibe || 'auto',
    xp,
  };
}

router.get('/:date', (req, res) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.params.date)) {
    return res.status(400).json({ error: 'Invalid date format' });
  }
  const row = db.prepare('SELECT * FROM daily_notes WHERE user_id = ? AND date = ?').get(req.user.id, req.params.date);
  const xp = getUserXp(req.user.id);
  return res.json({
    note: formatDailyNote(row, req.params.date, xp),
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
  const d = parsed.data;
  const existing = db.prepare('SELECT * FROM daily_notes WHERE user_id = ? AND date = ?').get(req.user.id, req.params.date);

  const mood = d.mood ?? existing?.mood ?? 'focused';
  const focus_intention = d.focus_intention ?? existing?.focus_intention ?? '';
  const gratitude = d.gratitude ?? existing?.gratitude ?? '';
  const water_glasses = d.water_glasses ?? existing?.water_glasses ?? 0;
  const water_goal = d.water_goal ?? existing?.water_goal ?? 8;
  const sleep_hours = d.sleep_hours ?? existing?.sleep_hours ?? 7.5;
  const energy_level = d.energy_level ?? existing?.energy_level ?? 70;
  const scene_vibe = d.scene_vibe ?? existing?.scene_vibe ?? 'auto';

  if (existing) {
    db.prepare(`
      UPDATE daily_notes
      SET mood = ?, focus_intention = ?, gratitude = ?,
          water_glasses = ?, water_goal = ?, sleep_hours = ?, energy_level = ?, scene_vibe = ?,
          updated_at = ?
      WHERE id = ?
    `).run(mood, focus_intention, gratitude, water_glasses, water_goal, sleep_hours, energy_level, scene_vibe, now, existing.id);
  } else {
    db.prepare(`
      INSERT INTO daily_notes (
        id, user_id, date, mood, focus_intention, gratitude,
        water_glasses, water_goal, sleep_hours, energy_level, scene_vibe, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      req.user.id,
      req.params.date,
      mood,
      focus_intention,
      gratitude,
      water_glasses,
      water_goal,
      sleep_hours,
      energy_level,
      scene_vibe,
      now
    );
  }

  const updated = db.prepare('SELECT * FROM daily_notes WHERE user_id = ? AND date = ?').get(req.user.id, req.params.date);
  const xp = getUserXp(req.user.id);
  return res.json({ note: formatDailyNote(updated, req.params.date, xp) });
});

export default router;
