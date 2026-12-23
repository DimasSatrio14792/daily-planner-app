import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

const projectSchema = z.object({
  name: z.string().trim().min(1, 'Project name is required').max(80),
  description: z.string().trim().max(300).optional().default(''),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional().default('#8B5CF6'),
});

router.get('/', (req, res) => {
  const rows = db.prepare(`
    SELECT p.*,
      COUNT(t.id) AS total_tasks,
      SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) AS completed_tasks
    FROM projects p
    LEFT JOIN tasks t ON t.project_id = p.id
    WHERE p.user_id = ?
    GROUP BY p.id
    ORDER BY p.created_at ASC
  `).all(req.user.id);

  const projects = rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    color: r.color,
    total_tasks: Number(r.total_tasks || 0),
    completed_tasks: Number(r.completed_tasks || 0),
    created_at: r.created_at,
  }));

  return res.json({ projects });
});

router.post('/', (req, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data' });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const { name, description, color } = parsed.data;

  db.prepare(`
    INSERT INTO projects (id, user_id, name, description, color, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, req.user.id, name, description, color, now);

  return res.status(201).json({
    project: { id, name, description, color, total_tasks: 0, completed_tasks: 0, created_at: now },
  });
});

router.patch('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!existing) {
    return res.status(404).json({ error: 'Project not found' });
  }

  const parsed = projectSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
  }

  const name = parsed.data.name ?? existing.name;
  const description = parsed.data.description ?? existing.description;
  const color = parsed.data.color ?? existing.color;

  db.prepare('UPDATE projects SET name = ?, description = ?, color = ? WHERE id = ? AND user_id = ?')
    .run(name, description, color, req.params.id, req.user.id);

  return res.json({ project: { ...existing, name, description, color } });
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM projects WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Project not found' });
  }
  return res.json({ ok: true });
});

export default router;
