import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

const taskCreateSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required').max(160),
  description: z.string().trim().max(1000).optional().default(''),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  start_time: z.string().regex(/^\d{2}:\d{2}$/).optional().default('09:00'),
  end_time: z.string().regex(/^\d{2}:\d{2}$/).optional().default('10:00'),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
  status: z.enum(['todo', 'in_progress', 'in_review', 'done']).optional().default('todo'),
  category: z.enum(['Work', 'Personal', 'Health', 'Learning']).optional().default('Work'),
  project_id: z.string().nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).optional().default([]),
  meeting_url: z.string().trim().max(500).optional().default(''),
});

const taskUpdateSchema = taskCreateSchema.partial();

function formatTask(row) {
  let tags = [];
  try {
    tags = JSON.parse(row.tags_json || '[]');
  } catch {
    tags = [];
  }
  return {
    id: row.id,
    project_id: row.project_id,
    project_name: row.project_name || null,
    project_color: row.project_color || null,
    title: row.title,
    description: row.description,
    due_date: row.due_date,
    start_time: row.start_time,
    end_time: row.end_time,
    priority: row.priority,
    status: row.status,
    category: row.category,
    tags,
    meeting_url: row.meeting_url || '',
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

router.get('/stats', (req, res) => {
  const date = typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
    ? req.query.date
    : new Date().toISOString().slice(0, 10);

  const rows = db.prepare('SELECT status FROM tasks WHERE user_id = ? AND due_date = ?').all(req.user.id, date);
  const total = rows.length;
  const completed = rows.filter((r) => r.status === 'done').length;
  const in_progress = rows.filter((r) => r.status === 'in_progress').length;
  const in_review = rows.filter((r) => r.status === 'in_review').length;
  const todo = rows.filter((r) => r.status === 'todo').length;
  const pending = total - completed;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return res.json({ date, total, completed, pending, todo, in_progress, in_review, percentage });
});

router.get('/', (req, res) => {
  const { date, status, category, project_id, search } = req.query;
  let sql = `
    SELECT t.*, p.name AS project_name, p.color AS project_color
    FROM tasks t
    LEFT JOIN projects p ON t.project_id = p.id
    WHERE t.user_id = ?
  `;
  const params = [req.user.id];

  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    sql += ' AND t.due_date = ?';
    params.push(date);
  }
  if (typeof status === 'string' && ['todo', 'in_progress', 'in_review', 'done'].includes(status)) {
    sql += ' AND t.status = ?';
    params.push(status);
  }
  if (typeof category === 'string' && category !== 'All' && ['Work', 'Personal', 'Health', 'Learning'].includes(category)) {
    sql += ' AND t.category = ?';
    params.push(category);
  }
  if (typeof project_id === 'string' && project_id.length > 0) {
    sql += ' AND t.project_id = ?';
    params.push(project_id);
  }
  if (typeof search === 'string' && search.trim().length > 0) {
    sql += ' AND (LOWER(t.title) LIKE ? OR LOWER(t.description) LIKE ?)';
    const term = `%${search.trim().toLowerCase()}%`;
    params.push(term, term);
  }

  sql += ' ORDER BY t.due_date ASC, t.start_time ASC, t.created_at DESC';

  const rows = db.prepare(sql).all(...params);
  return res.json({ tasks: rows.map(formatTask) });
});

router.post('/', (req, res) => {
  const parsed = taskCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid task data' });
  }

  const data = parsed.data;
  if (data.project_id) {
    const proj = db.prepare('SELECT id FROM projects WHERE id = ? AND user_id = ?').get(data.project_id, req.user.id);
    if (!proj) {
      return res.status(404).json({ error: 'Selected project not found' });
    }
  }

  if (data.meeting_url && !/^https?:\/\//i.test(data.meeting_url)) {
    return res.status(400).json({ error: 'Meeting URL must start with http:// or https://' });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO tasks (
      id, user_id, project_id, title, description, due_date, start_time, end_time,
      priority, status, category, tags_json, meeting_url, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    req.user.id,
    data.project_id || null,
    data.title,
    data.description,
    data.due_date,
    data.start_time,
    data.end_time,
    data.priority,
    data.status,
    data.category,
    JSON.stringify(data.tags),
    data.meeting_url,
    now,
    now
  );

  const created = db.prepare(`
    SELECT t.*, p.name AS project_name, p.color AS project_color
    FROM tasks t
    LEFT JOIN projects p ON t.project_id = p.id
    WHERE t.id = ?
  `).get(id);

  return res.status(201).json({ task: formatTask(created) });
});

router.patch('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const parsed = taskUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update data' });
  }

  const data = parsed.data;
  if (data.project_id) {
    const proj = db.prepare('SELECT id FROM projects WHERE id = ? AND user_id = ?').get(data.project_id, req.user.id);
    if (!proj) {
      return res.status(404).json({ error: 'Selected project not found' });
    }
  }
  if (data.meeting_url && !/^https?:\/\//i.test(data.meeting_url)) {
    return res.status(400).json({ error: 'Meeting URL must start with http:// or https://' });
  }

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE tasks SET
      project_id = ?,
      title = ?,
      description = ?,
      due_date = ?,
      start_time = ?,
      end_time = ?,
      priority = ?,
      status = ?,
      category = ?,
      tags_json = ?,
      meeting_url = ?,
      updated_at = ?
    WHERE id = ? AND user_id = ?
  `).run(
    data.project_id !== undefined ? data.project_id : existing.project_id,
    data.title ?? existing.title,
    data.description ?? existing.description,
    data.due_date ?? existing.due_date,
    data.start_time ?? existing.start_time,
    data.end_time ?? existing.end_time,
    data.priority ?? existing.priority,
    data.status ?? existing.status,
    data.category ?? existing.category,
    data.tags !== undefined ? JSON.stringify(data.tags) : existing.tags_json,
    data.meeting_url !== undefined ? data.meeting_url : existing.meeting_url,
    now,
    req.params.id,
    req.user.id
  );

  const updated = db.prepare(`
    SELECT t.*, p.name AS project_name, p.color AS project_color
    FROM tasks t
    LEFT JOIN projects p ON t.project_id = p.id
    WHERE t.id = ?
  `).get(req.params.id);

  return res.json({ task: formatTask(updated) });
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Task not found' });
  }
  return res.json({ ok: true });
});

export default router;
