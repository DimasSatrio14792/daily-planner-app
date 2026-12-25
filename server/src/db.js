import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { getDimasBlueprintData } from './blueprint.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'planify-data')
  : path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'planner.db');
export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role_title TEXT DEFAULT 'Structured Collaborator',
    avatar_url TEXT DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    color TEXT DEFAULT '#8B5CF6',
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    project_id TEXT,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    due_date TEXT NOT NULL,
    start_time TEXT DEFAULT '09:00',
    end_time TEXT DEFAULT '10:00',
    priority TEXT NOT NULL DEFAULT 'medium',
    status TEXT NOT NULL DEFAULT 'todo',
    category TEXT NOT NULL DEFAULT 'Work',
    tags_json TEXT NOT NULL DEFAULT '[]',
    meeting_url TEXT DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS goals (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    category TEXT NOT NULL DEFAULT 'Career',
    target_date TEXT NOT NULL,
    color TEXT DEFAULT '#C7E869',
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS goal_milestones (
    id TEXT PRIMARY KEY,
    goal_id TEXT NOT NULL,
    title TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS daily_notes (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    date TEXT NOT NULL,
    mood TEXT DEFAULT 'focused',
    focus_intention TEXT DEFAULT '',
    gratitude TEXT DEFAULT '',
    updated_at TEXT NOT NULL,
    UNIQUE(user_id, date),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS psychometric_profiles (
    user_id TEXT PRIMARY KEY,
    source_name TEXT DEFAULT 'Minat.pdf',
    assessed_date TEXT DEFAULT '2026-12-06',
    headline TEXT DEFAULT '',
    profile_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS diary_entries (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    entry_date TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    mood TEXT DEFAULT 'calm',
    reflection_prompt TEXT DEFAULT '',
    tags_json TEXT NOT NULL DEFAULT '[]',
    is_pinned INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_tasks_user_date ON tasks(user_id, due_date);
  CREATE INDEX IF NOT EXISTS idx_projects_user ON projects(user_id);
  CREATE INDEX IF NOT EXISTS idx_goals_user ON goals(user_id);
  CREATE INDEX IF NOT EXISTS idx_diary_user_date ON diary_entries(user_id, entry_date);
`);

// Safely add smart_json and reflection columns to existing goals table if upgrading from earlier schema
try {
  const cols = db.prepare('PRAGMA table_info(goals)').all();
  const colNames = new Set(cols.map((c) => c.name));
  if (!colNames.has('smart_json')) {
    db.exec("ALTER TABLE goals ADD COLUMN smart_json TEXT DEFAULT ''");
  }
  if (!colNames.has('reflection_unachieved')) {
    db.exec("ALTER TABLE goals ADD COLUMN reflection_unachieved TEXT DEFAULT ''");
  }
  if (!colNames.has('reflection_adjustment')) {
    db.exec("ALTER TABLE goals ADD COLUMN reflection_adjustment TEXT DEFAULT ''");
  }
  if (!colNames.has('reflection_updated_at')) {
    db.exec("ALTER TABLE goals ADD COLUMN reflection_updated_at TEXT DEFAULT ''");
  }
} catch {
  // Ignore if already exists
}

// Safely add wellness & vibe columns to daily_notes table
try {
  const dCols = db.prepare('PRAGMA table_info(daily_notes)').all();
  const dNames = new Set(dCols.map((c) => c.name));
  if (!dNames.has('water_glasses')) {
    db.exec('ALTER TABLE daily_notes ADD COLUMN water_glasses INTEGER NOT NULL DEFAULT 0');
  }
  if (!dNames.has('water_goal')) {
    db.exec('ALTER TABLE daily_notes ADD COLUMN water_goal INTEGER NOT NULL DEFAULT 8');
  }
  if (!dNames.has('sleep_hours')) {
    db.exec('ALTER TABLE daily_notes ADD COLUMN sleep_hours REAL NOT NULL DEFAULT 7.5');
  }
  if (!dNames.has('energy_level')) {
    db.exec('ALTER TABLE daily_notes ADD COLUMN energy_level INTEGER NOT NULL DEFAULT 70');
  }
  if (!dNames.has('scene_vibe')) {
    db.exec("ALTER TABLE daily_notes ADD COLUMN scene_vibe TEXT DEFAULT 'auto'");
  }
} catch {
  // Ignore if already exists
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derived);
}

function formatDateOffset(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function seedDemoUser() {
  const now = new Date().toISOString();

  // Seed empty personal account for mariasantaclarista if not present
  const existingMaria = db.prepare('SELECT id FROM users WHERE email = ?').get('mariasantaclarista@planner.app');
  if (!existingMaria) {
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role_title, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      'maria-santa-clarista-001',
      'mariasantaclarista',
      'mariasantaclarista@planner.app',
      hashPassword('Maria12345!'),
      'Personal Planner',
      now
    );
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get('dimas@planner.app');
  if (existing) return existing.id;

  const userId = 'dimas-satrio-wibowo-001';
  const today = formatDateOffset(0);
  const tomorrow = formatDateOffset(1);
  const dayAfter = formatDateOffset(2);
  const blueprint = getDimasBlueprintData();

  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role_title, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    blueprint.personName,
    'dimas@planner.app',
    hashPassword('Planner123!'),
    blueprint.headline,
    now
  );

  db.prepare(`
    INSERT INTO psychometric_profiles (user_id, source_name, assessed_date, headline, profile_json, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    blueprint.sourceName,
    blueprint.assessedDate,
    blueprint.headline,
    JSON.stringify(blueprint),
    now
  );

  const projData = crypto.randomUUID();
  const projCollab = crypto.randomUUID();
  const projGrowth = crypto.randomUUID();

  const insertProject = db.prepare(`
    INSERT INTO projects (id, user_id, name, description, color, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertProject.run(
    projData,
    userId,
    'Sistem & Analisis Data',
    'Menyalurkan kekuatan Conventional (23) & IQ High Average melalui skill analisis & SOP terstruktur.',
    '#8B5CF6',
    now
  );
  insertProject.run(
    projCollab,
    userId,
    'Kolaborasi Sosial & Komunitas',
    'Wujudkan nilai Universalisme (29), Social (20), & peran Kolaborator (The People Champion).',
    '#C7E869',
    now
  );
  insertProject.run(
    projGrowth,
    userId,
    'Pengembangan Diri & Skill',
    'Latihan English formal, kreativitas 30 Lingkaran, & komunikasi asertif (DISC Steadiness).',
    '#F59E0B',
    now
  );

  const insertTask = db.prepare(`
    INSERT INTO tasks (id, user_id, project_id, title, description, due_date, start_time, end_time, priority, status, category, tags_json, meeting_url, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const personalTasks = [
    [
      projData,
      'Deep Work: Ringkas Materi Analisis Data',
      'Belajar & menulis ulang poin kunci dalam tabel/bullet (sesuai gaya belajar Read/Write & IQ High Average).',
      today,
      '08:30',
      '09:30',
      'high',
      'done',
      'Learning',
      ['Read/Write', 'Conventional', 'Data'],
      '',
    ],
    [
      projCollab,
      'Sinkronisasi Tim Kolaboratif',
      'Fasilitasi diskusi tim secara demokratis untuk menyelaraskan milestone & menjaga harmoni kerja.',
      today,
      '10:00',
      '11:00',
      'high',
      'todo',
      'Work',
      ['Kolaborator', 'Demokratis', 'Tim'],
      'https://meet.google.com',
    ],
    [
      projData,
      'Rapikan Checklist & SOP Mingguan',
      'Susun jadwal stabil dan prioritas terukur untuk menjaga bahan bakar Security (15) & Conscientiousness Tinggi.',
      today,
      '11:30',
      '12:15',
      'medium',
      'in_progress',
      'Work',
      ['Security', 'Terstruktur'],
      '',
    ],
    [
      projGrowth,
      'Latihan Bahasa Inggris Konteks Formal',
      'Susun ringkasan presentasi singkat dalam bahasa Inggris untuk tingkatkan percaya diri dari level Sedang.',
      today,
      '13:30',
      '14:15',
      'medium',
      'in_review',
      'Learning',
      ['English', 'Feedback'],
      '',
    ],
    [
      projGrowth,
      'Latihan Kreativitas: 30 Lingkaran',
      'Latihan 3 menit ubah 30 lingkaran menjadi objek berbeda guna melatih Kelancaran Berpikir (Fluency 0/2).',
      today,
      '15:30',
      '16:00',
      'low',
      'todo',
      'Personal',
      ['Kreativitas', 'Fluency'],
      '',
    ],
    [
      projGrowth,
      'Solo Recharge & Jurnal Emosi Harian',
      'Waktu tenang mandiri (Extraversion Rendah) untuk recharge & refleksi pengelolaan emosi (EQ 7/10).',
      today,
      '17:00',
      '17:45',
      'medium',
      'done',
      'Health',
      ['Steadiness', 'EQ', 'Recharge'],
      '',
    ],
    [
      projGrowth,
      'Praktik Asertif: Susun Batasan ("Say No")',
      'Latihan menyuarakan pendapat berbeda secara tenang & konstruktif tanpa mengorbankan harmoni (DISC S).',
      tomorrow,
      '09:30',
      '10:15',
      'high',
      'todo',
      'Personal',
      ['DISC-S', 'Asertif'],
      '',
    ],
    [
      projCollab,
      'Diskusi Komunitas & Berbagi Insight',
      'Sesi kontribusi sosial / mentoring sebaya yang selaras dengan nilai Universalisme (29) & Social (20).',
      tomorrow,
      '19:30',
      '20:30',
      'medium',
      'todo',
      'Personal',
      ['Universalisme', 'Social'],
      'https://meet.google.com',
    ],
    [
      projData,
      'Latihan Logika: Catur / Studi Kasus Data',
      'Aktivitas menantang kognitif untuk menjaga ketajaman analisis & pengambilan keputusan (IQ 110).',
      dayAfter,
      '10:00',
      '11:00',
      'low',
      'todo',
      'Learning',
      ['Analitis', 'Realistic'],
      '',
    ],
  ];

  for (const t of personalTasks) {
    insertTask.run(
      crypto.randomUUID(),
      userId,
      t[0],
      t[1],
      t[2],
      t[3],
      t[4],
      t[5],
      t[6],
      t[7],
      t[8],
      JSON.stringify(t[9]),
      t[10],
      now,
      now
    );
  }

  const insertGoal = db.prepare(`
    INSERT INTO goals (id, user_id, title, description, category, target_date, color, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertMilestone = db.prepare(`
    INSERT INTO goal_milestones (id, goal_id, title, completed, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);

  const g1 = crypto.randomUUID();
  insertGoal.run(
    g1,
    userId,
    'Kuasai Analisis Data & Sistem Kerja (CSR)',
    'Memaksimalkan minat Conventional (23), Realistic (17), dan IQ 110 melalui pembelajaran Read/Write terstruktur.',
    'Career',
    formatDateOffset(30),
    '#8B5CF6',
    'active',
    now
  );
  insertMilestone.run(crypto.randomUUID(), g1, 'Pilih 1 kursus atau sertifikasi analisis data / pemrograman', 1, 1);
  insertMilestone.run(crypto.randomUUID(), g1, 'Buat ringkasan tertulis (Read/Write) untuk tiap modul inti', 1, 2);
  insertMilestone.run(crypto.randomUUID(), g1, 'Selesaikan 1 proyek praktis berbasis data nyata (Realistic)', 0, 3);
  insertMilestone.run(crypto.randomUUID(), g1, 'Minta feedback konstruktif dari mentor atau rekan tim', 0, 4);

  const g2 = crypto.randomUUID();
  insertGoal.run(
    g2,
    userId,
    'Tingkatkan English Formal & Asertivitas (DISC S)',
    'Membangun kepercayaan diri berbahasa Inggris di forum formal serta berani menyuarakan pendapat secara santun.',
    'Personal',
    formatDateOffset(45),
    '#C7E869',
    'active',
    now
  );
  insertMilestone.run(crypto.randomUUID(), g2, 'Latihan speaking & ringkasan Inggris formal 2x seminggu', 1, 1);
  insertMilestone.run(crypto.randomUUID(), g2, 'Praktik menyampaikan opini berbeda saat diskusi tim', 0, 2);
  insertMilestone.run(crypto.randomUUID(), g2, 'Evaluasi feedback komunikasi setiap akhir pekan', 0, 3);

  const g3 = crypto.randomUUID();
  insertGoal.run(
    g3,
    userId,
    'Asah Kreativitas (3/8 → 6/8) & EQ (7/10 → 9/10)',
    'Latihan kelancaran ide (30 Lingkaran, Trio Perspektif) dan regulasi emosi di bawah tekanan.',
    'Learning',
    formatDateOffset(60),
    '#F59E0B',
    'active',
    now
  );
  insertMilestone.run(crypto.randomUUID(), g3, 'Rutin latihan 30 Lingkaran selama 7 hari untuk Fluency', 1, 1);
  insertMilestone.run(crypto.randomUUID(), g3, 'Terapkan Trio Perspektif pada 3 problem kerja nyata', 0, 2);
  insertMilestone.run(crypto.randomUUID(), g3, 'Catat pemicu stres & terapkan jeda sadar saat tekanan', 0, 3);

  const g4 = crypto.randomUUID();
  insertGoal.run(
    g4,
    userId,
    'Kontribusi Sosial & Proyek Komunitas',
    'Menyalurkan nilai Universalisme (29) dan gaya kepemimpinan Demokratis dalam kegiatan berdampak.',
    'Career',
    formatDateOffset(90),
    '#3B82F6',
    'active',
    now
  );
  insertMilestone.run(crypto.randomUUID(), g4, 'Bergabung di 1 komunitas atau kegiatan sosial yang selaras nilai', 1, 1);
  insertMilestone.run(crypto.randomUUID(), g4, 'Fasilitasi 1 sesi diskusi kolaboratif antar anggota', 0, 2);
  insertMilestone.run(crypto.randomUUID(), g4, 'Dokumentasikan pembelajaran & dampak sosial yang tercapai', 0, 3);

  db.prepare(`
    INSERT INTO daily_notes (id, user_id, date, mood, focus_intention, gratitude, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    crypto.randomUUID(),
    userId,
    today,
    'focused',
    'Jaga alur kerja terstruktur (Security & Conscientiousness), ringkas poin kunci secara tertulis (Read/Write), dan sisihkan waktu solo recharge sore ini.',
    'Bersyukur atas ketenangan emosi, empati tim yang harmonis, serta kejelasan peta minat C-S-R.',
    now
  );

  const insertDiary = db.prepare(`
    INSERT INTO diary_entries (id, user_id, entry_date, title, content, mood, reflection_prompt, tags_json, is_pinned, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertDiary.run(
    crypto.randomUUID(),
    userId,
    today,
    'Menjaga Ritme Tenang di Tengah Target',
    'Hari ini saya belajar untuk tidak terburu-buru mengejar banyak hal sekaligus. Saat pikiran mulai penuh, menulis ulang prioritas membantu kepala terasa lebih jernih dan terstruktur. Saya ingin menjaga batas waktu istirahat sore nanti agar energi tetap stabil.',
    'calm',
    'Apa yang paling memenuhi pikiranku hari ini?',
    JSON.stringify(['Pikiran', 'Ketenangan', 'Ritme']),
    1,
    now,
    now
  );

  return userId;
}
