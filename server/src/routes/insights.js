import { Router } from 'express';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';
import { getDimasBlueprintData } from '../blueprint.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const row = db.prepare('SELECT * FROM psychometric_profiles WHERE user_id = ?').get(req.user.id);
  if (!row) {
    return res.json({ profile: null });
  }
  let parsed = null;
  try {
    parsed = JSON.parse(row.profile_json);
    if (parsed && !parsed.careerRecommendations) {
      parsed.careerRecommendations = getDimasBlueprintData().careerRecommendations;
    }
  } catch {
    parsed = null;
  }
  return res.json({
    profile: {
      source_name: row.source_name,
      assessed_date: row.assessed_date,
      headline: row.headline,
      data: parsed,
      updated_at: row.updated_at,
    },
  });
});

router.post('/apply-blueprint', (req, res) => {
  const blueprint = getDimasBlueprintData();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO psychometric_profiles (user_id, source_name, assessed_date, headline, profile_json, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      source_name = excluded.source_name,
      assessed_date = excluded.assessed_date,
      headline = excluded.headline,
      profile_json = excluded.profile_json,
      updated_at = excluded.updated_at
  `).run(
    req.user.id,
    blueprint.sourceName,
    blueprint.assessedDate,
    blueprint.headline,
    JSON.stringify(blueprint),
    now
  );

  // Also ensure the user has at least starter projects/goals if they have none yet
  const projCount = db.prepare('SELECT COUNT(*) AS cnt FROM projects WHERE user_id = ?').get(req.user.id);
  if (Number(projCount?.cnt || 0) <= 1) {
    const existingNames = new Set(
      db.prepare('SELECT name FROM projects WHERE user_id = ?').all(req.user.id).map((r) => r.name)
    );
    const starterProjects = [
      ['Sistem & Analisis Data', 'Salurkan kekuatan Conventional (23) & IQ High Average melalui skill analisis terstruktur', '#8B5CF6'],
      ['Kolaborasi Sosial & Komunitas', 'Wujudkan nilai Universalisme (29) & gaya kerja Kolaborator secara harmonis', '#C7E869'],
      ['Pengembangan Diri & Skill', 'Latihan English formal, kreativitas 30 Lingkaran, dan asertivitas DISC S', '#F59E0B'],
    ];
    const insertProj = db.prepare(
      'INSERT INTO projects (id, user_id, name, description, color, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    for (const [name, desc, color] of starterProjects) {
      if (!existingNames.has(name)) {
        insertProj.run(crypto.randomUUID(), req.user.id, name, desc, color, now);
      }
    }
  }

  return res.json({
    profile: {
      source_name: blueprint.sourceName,
      assessed_date: blueprint.assessedDate,
      headline: blueprint.headline,
      data: blueprint,
      updated_at: now,
    },
  });
});

export default router;
