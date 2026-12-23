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
