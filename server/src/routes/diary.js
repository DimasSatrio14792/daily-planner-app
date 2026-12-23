import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

const MOODS = ['calm', 'focused', 'energized', 'grateful', 'tired', 'overwhelmed'];

const diaryCreateSchema = z.object({
  entry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  title: z.string().trim().min(1, 'Judul catatan wajib diisi').max(160),
  content: z.string().trim().min(1, 'Isi pikiran/diary wajib diisi').max(8000),
  mood: z.enum(MOODS).optional().default('calm'),
  reflection_prompt: z.string().trim().max(300).optional().default(''),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).optional().default([]),
  is_pinned: z.boolean().optional().default(false),
});

const diaryUpdateSchema = diaryCreateSchema.partial();

function formatEntry(row) {
  let tags = [];
  try {
    tags = JSON.parse(row.tags_json || '[]');
  } catch {
    tags = [];
  }
  return {
    id: row.id,
    entry_date: row.entry_date,
    title: row.title,
    content: row.content,
    mood: row.mood || 'calm',
    reflection_prompt: row.reflection_prompt || '',
    tags,
    is_pinned: Boolean(row.is_pinned),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

const MOOD_SCORES = {
  grateful: 95,
  energized: 90,
  calm: 82,
  focused: 78,
  tired: 42,
  overwhelmed: 22,
};

router.get('/year-review', (req, res) => {
  const now = new Date();
  const oneYearAgo = new Date(now);
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const startISO = oneYearAgo.toISOString().slice(0, 10);
  const endISO = now.toISOString().slice(0, 10);

  const entries = db
    .prepare('SELECT * FROM diary_entries WHERE user_id = ? AND entry_date >= ? ORDER BY entry_date DESC, created_at DESC')
    .all(req.user.id, startISO)
    .map(formatEntry);

  const dailyMoods = db
    .prepare('SELECT date, mood FROM daily_notes WHERE user_id = ? AND date >= ?')
    .all(req.user.id, startISO);

  const tasks = db
    .prepare('SELECT status, due_date, category FROM tasks WHERE user_id = ? AND due_date >= ?')
    .all(req.user.id, startISO);

  const completedTasks = tasks.filter((t) => t.status === 'done').length;

  const goals = db.prepare('SELECT id, title, status, reflection_unachieved, reflection_adjustment FROM goals WHERE user_id = ?').all(req.user.id);
  const milestoneStats = db
    .prepare(`
      SELECT COUNT(*) AS total, SUM(CASE WHEN m.completed = 1 THEN 1 ELSE 0 END) AS done
      FROM goal_milestones m
      JOIN goals g ON m.goal_id = g.id
      WHERE g.user_id = ?
    `)
    .get(req.user.id);

  // Combine mood logs from both diary entries and daily mood check-ins
  const allMoodLogs = [
    ...entries.map((e) => ({ date: e.entry_date, mood: e.mood })),
    ...dailyMoods.map((d) => ({ date: d.date, mood: d.mood })),
  ];

  const moodCounts = {};
  let totalScoreSum = 0;
  for (const log of allMoodLogs) {
    moodCounts[log.mood] = (moodCounts[log.mood] || 0) + 1;
    totalScoreSum += MOOD_SCORES[log.mood] ?? 70;
  }
  const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  const overallHappiness = allMoodLogs.length > 0 ? Math.round(totalScoreSum / allMoodLogs.length) : null;
  const overallStatus =
    overallHappiness === null
      ? 'Belum Ada Data'
      : overallHappiness >= 75
        ? 'Happy & Positif'
        : overallHappiness >= 55
          ? 'Cukup Seimbang'
          : 'Kurang Nyaman / Lelah';

  // Build 12 monthly buckets (oldest -> newest)
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
    const shortLabel = d.toLocaleDateString('id-ID', { month: 'short' });
    const monthEntries = entries.filter((e) => e.entry_date.startsWith(key));
    const monthMoodLogs = allMoodLogs.filter((l) => l.date.startsWith(key));
    const monthMoodCounts = {};
    let mSum = 0;
    for (const l of monthMoodLogs) {
      monthMoodCounts[l.mood] = (monthMoodCounts[l.mood] || 0) + 1;
      mSum += MOOD_SCORES[l.mood] ?? 70;
    }
    const happinessScore = monthMoodLogs.length > 0 ? Math.round(mSum / monthMoodLogs.length) : null;
    const statusLabel =
      happinessScore === null
        ? 'Belum ada data'
        : happinessScore >= 75
          ? 'Happy'
          : happinessScore >= 55
            ? 'Stabil'
            : 'Kurang Happy';

    const monthDoneTasks = tasks.filter((t) => t.due_date.startsWith(key) && t.status === 'done').length;
    months.push({
      key,
      label,
      shortLabel,
      entryCount: monthEntries.length,
      moodLogCount: monthMoodLogs.length,
      completedTasks: monthDoneTasks,
      happinessScore,
      statusLabel,
      moodCounts: monthMoodCounts,
      entries: monthEntries.slice(0, 3),
    });
  }

  return res.json({
    range: { start: startISO, end: endISO },
    summary: {
      totalEntries: entries.length,
      totalMoodLogs: allMoodLogs.length,
      totalTasks: tasks.length,
      completedTasks,
      totalGoals: goals.length,
      milestonesDone: Number(milestoneStats?.done || 0),
      milestonesTotal: Number(milestoneStats?.total || 0),
      topMood,
      overallHappiness,
      overallStatus,
      moodCounts,
    },
    months,
    goalReflections: goals
      .filter((g) => g.reflection_unachieved || g.reflection_adjustment)
      .map((g) => ({
        id: g.id,
        title: g.title,
        unachieved: g.reflection_unachieved,
        adjustment: g.reflection_adjustment,
      })),
  });
});

router.get('/', (req, res) => {
  const { mood, search } = req.query;
  let sql = 'SELECT * FROM diary_entries WHERE user_id = ?';
  const params = [req.user.id];

  if (typeof mood === 'string' && MOODS.includes(mood)) {
    sql += ' AND mood = ?';
    params.push(mood);
  }
  if (typeof search === 'string' && search.trim().length > 0) {
    sql += ' AND (LOWER(title) LIKE ? OR LOWER(content) LIKE ?)';
    const term = `%${search.trim().toLowerCase()}%`;
    params.push(term, term);
  }

  sql += ' ORDER BY is_pinned DESC, entry_date DESC, created_at DESC';
  const rows = db.prepare(sql).all(...params);
  return res.json({ entries: rows.map(formatEntry) });
});

router.post('/', (req, res) => {
  const parsed = diaryCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid diary entry' });
  }

  const d = parsed.data;
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO diary_entries (
      id, user_id, entry_date, title, content, mood, reflection_prompt, tags_json, is_pinned, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    req.user.id,
    d.entry_date,
    d.title,
    d.content,
    d.mood,
    d.reflection_prompt,
    JSON.stringify(d.tags),
    d.is_pinned ? 1 : 0,
    now,
    now
  );

  const created = db.prepare('SELECT * FROM diary_entries WHERE id = ?').get(id);
  return res.status(201).json({ entry: formatEntry(created) });
});

router.patch('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM diary_entries WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!existing) {
    return res.status(404).json({ error: 'Diary entry not found' });
  }

  const parsed = diaryUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update data' });
  }

  const d = parsed.data;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE diary_entries SET
      entry_date = ?,
      title = ?,
      content = ?,
      mood = ?,
      reflection_prompt = ?,
      tags_json = ?,
      is_pinned = ?,
      updated_at = ?
    WHERE id = ? AND user_id = ?
  `).run(
    d.entry_date ?? existing.entry_date,
    d.title ?? existing.title,
    d.content ?? existing.content,
    d.mood ?? existing.mood,
    d.reflection_prompt ?? existing.reflection_prompt,
    d.tags !== undefined ? JSON.stringify(d.tags) : existing.tags_json,
    d.is_pinned !== undefined ? (d.is_pinned ? 1 : 0) : existing.is_pinned,
    now,
    req.params.id,
    req.user.id
  );

  const updated = db.prepare('SELECT * FROM diary_entries WHERE id = ?').get(req.params.id);
  return res.json({ entry: formatEntry(updated) });
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM diary_entries WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Diary entry not found' });
  }
  return res.json({ ok: true });
});

export default router;
