import { Router } from 'express';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';
import { getDimasBlueprintData } from '../blueprint.js';

const router = Router();
router.use(requireAuth);

function formatDateOffset(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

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
  const today = formatDateOffset(0);
  const tomorrow = formatDateOffset(1);
  const dayAfter = formatDateOffset(2);

  // 1. Save psychometric blueprint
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

  // Update user role_title if empty or generic
  db.prepare(`
    UPDATE users SET role_title = ? WHERE id = ? AND (role_title IS NULL OR role_title = '' OR role_title = 'Planner Member')
  `).run(blueprint.headline, req.user.id);

  // 2. Ensure projects from Minat.pdf exist
  const existingProjects = db.prepare('SELECT id, name FROM projects WHERE user_id = ?').all(req.user.id);
  const projByName = new Map(existingProjects.map((p) => [p.name, p.id]));
  const insertProj = db.prepare(
    'INSERT INTO projects (id, user_id, name, description, color, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );

  const targetProjects = [
    ['Sistem & Analisis Data', 'Menyalurkan kekuatan Conventional (23) & IQ High Average melalui skill analisis & SOP terstruktur.', '#8B5CF6'],
    ['Kolaborasi Sosial & Komunitas', 'Wujudkan nilai Universalisme (29), Social (20), & peran Kolaborator (The People Champion).', '#C7E869'],
    ['Pengembangan Diri & Skill', 'Latihan English formal, kreativitas 30 Lingkaran, & komunikasi asertif (DISC Steadiness).', '#F59E0B'],
  ];

  for (const [name, desc, color] of targetProjects) {
    if (!projByName.has(name)) {
      const pid = crypto.randomUUID();
      insertProj.run(pid, req.user.id, name, desc, color, now);
      projByName.set(name, pid);
    }
  }

  // 3. Seed tasks if user has no tasks yet
  const taskCount = Number(db.prepare('SELECT COUNT(*) AS cnt FROM tasks WHERE user_id = ?').get(req.user.id)?.cnt || 0);
  if (taskCount === 0) {
    const projData = projByName.get('Sistem & Analisis Data') || null;
    const projCollab = projByName.get('Kolaborasi Sosial & Komunitas') || null;
    const projGrowth = projByName.get('Pengembangan Diri & Skill') || null;

    const insertTask = db.prepare(`
      INSERT INTO tasks (id, user_id, project_id, title, description, due_date, start_time, end_time, priority, status, category, tags_json, meeting_url, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedTasks = [
      [projData, 'Deep Work: Ringkas Materi Analisis Data', 'Belajar & menulis ulang poin kunci dalam tabel/bullet (gaya belajar Read/Write & IQ High Average).', today, '08:30', '09:30', 'high', 'done', 'Learning', ['Read/Write', 'Conventional', 'Data'], ''],
      [projCollab, 'Sinkronisasi Tim Kolaboratif', 'Fasilitasi diskusi tim secara demokratis untuk menyelaraskan milestone & harmoni kerja.', today, '10:00', '11:00', 'high', 'todo', 'Work', ['Kolaborator', 'Demokratis', 'Tim'], 'https://meet.google.com'],
      [projData, 'Rapikan Checklist & SOP Mingguan', 'Susun jadwal stabil untuk menjaga bahan bakar Security (15) & Conscientiousness Tinggi.', today, '11:30', '12:15', 'medium', 'in_progress', 'Work', ['Security', 'Terstruktur'], ''],
      [projGrowth, 'Latihan Bahasa Inggris Konteks Formal', 'Susun ringkasan presentasi singkat dalam bahasa Inggris untuk tingkatkan percaya diri.', today, '13:30', '14:15', 'medium', 'in_review', 'Learning', ['English', 'Feedback'], ''],
      [projGrowth, 'Latihan Kreativitas: 30 Lingkaran', 'Latihan 3 menit ubah 30 lingkaran menjadi objek berbeda guna melatih Fluency (0/2).', today, '15:30', '16:00', 'low', 'todo', 'Personal', ['Kreativitas', 'Fluency'], ''],
      [projGrowth, 'Solo Recharge & Jurnal Emosi Harian', 'Waktu tenang mandiri (Extraversion Rendah) untuk recharge & refleksi emosi (EQ 7/10).', today, '17:00', '17:45', 'medium', 'done', 'Health', ['Steadiness', 'EQ', 'Recharge'], ''],
      [projGrowth, 'Praktik Asertif: Susun Batasan ("Say No")', 'Latihan menyuarakan pendapat berbeda secara tenang & konstruktif (DISC S).', tomorrow, '09:30', '10:15', 'high', 'todo', 'Personal', ['DISC-S', 'Asertif'], ''],
      [projCollab, 'Diskusi Komunitas & Berbagi Insight', 'Sesi kontribusi sosial / mentoring sebaya sesuai nilai Universalisme (29) & Social (20).', dayAfter, '19:30', '20:30', 'medium', 'todo', 'Personal', ['Universalisme', 'Social'], 'https://meet.google.com'],
    ];

    for (const t of seedTasks) {
      insertTask.run(
        crypto.randomUUID(),
        req.user.id,
        t[0], t[1], t[2], t[3], t[4], t[5], t[6], t[7], t[8],
        JSON.stringify(t[9]),
        t[10],
        now,
        now
      );
    }
  }

  // 4. Seed goals if user has no goals yet
  const goalCount = Number(db.prepare('SELECT COUNT(*) AS cnt FROM goals WHERE user_id = ?').get(req.user.id)?.cnt || 0);
  if (goalCount === 0) {
    const insertGoal = db.prepare(`
      INSERT INTO goals (id, user_id, title, description, category, target_date, color, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertMs = db.prepare(`
      INSERT INTO goal_milestones (id, goal_id, title, completed, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `);

    const g1 = crypto.randomUUID();
    insertGoal.run(g1, req.user.id, 'Kuasai Analisis Data & Sistem Kerja (CSR)', 'Memaksimalkan minat Conventional (23), Realistic (17), dan IQ 110 melalui pembelajaran Read/Write.', 'Career', formatDateOffset(30), '#8B5CF6', 'active', now);
    insertMs.run(crypto.randomUUID(), g1, 'Pilih 1 kursus atau sertifikasi analisis data / pemrograman', 1, 1);
    insertMs.run(crypto.randomUUID(), g1, 'Buat ringkasan tertulis (Read/Write) untuk tiap modul inti', 1, 2);
    insertMs.run(crypto.randomUUID(), g1, 'Selesaikan 1 proyek praktis berbasis data nyata (Realistic)', 0, 3);
    insertMs.run(crypto.randomUUID(), g1, 'Minta feedback konstruktif dari mentor atau rekan tim', 0, 4);

    const g2 = crypto.randomUUID();
    insertGoal.run(g2, req.user.id, 'Tingkatkan English Formal & Asertivitas (DISC S)', 'Membangun kepercayaan diri berbahasa Inggris di forum formal serta berani menyuarakan pendapat.', 'Personal', formatDateOffset(45), '#C7E869', 'active', now);
    insertMs.run(crypto.randomUUID(), g2, 'Latihan speaking & ringkasan Inggris formal 2x seminggu', 1, 1);
    insertMs.run(crypto.randomUUID(), g2, 'Praktik menyampaikan opini berbeda saat diskusi tim', 0, 2);
    insertMs.run(crypto.randomUUID(), g2, 'Evaluasi feedback komunikasi setiap akhir pekan', 0, 3);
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
