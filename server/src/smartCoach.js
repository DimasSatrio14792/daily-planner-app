function daysBetween(fromISO, toISO) {
  const start = new Date(`${fromISO}T00:00:00`);
  const end = new Date(`${toISO}T00:00:00`);
  return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

function detectDomain(text, category) {
  const lower = text.toLowerCase();
  if (/(data|coding|program|python|sql|web|app|ai|sistem|sertifikasi|analisis|it|tech)/.test(lower)) {
    return 'tech';
  }
  if (/(english|inggris|toefl|ielts|speaking|bahasa|komunikasi|presentasi|public speaking)/.test(lower)) {
    return 'language';
  }
  if (/(lari|run|gym|olahraga|berat|diet|tidur|sehat|kesehatan|workout|fitness)/.test(lower) || category === 'Health') {
    return 'health';
  }
  if (/(nabung|tabung|uang|invest|gaji|hutang|budget|bisnis|jualan|omzet|income)/.test(lower) || category === 'Finance') {
    return 'finance';
  }
  if (/(kreatif|desain|design|tulis|buku|baca|konten|portofolio|belajar|skripsi|kuliah)/.test(lower) || category === 'Learning') {
    return 'learning';
  }
  if (/(komunitas|sosial|relawan|tim|kerja|karier|karir|promosi|interview|cv)/.test(lower) || category === 'Career') {
    return 'career';
  }
  return 'personal';
}

export function generateSmartCoaching({ title, description = '', category = 'Career', target_date, profileData = null }) {
  const today = new Date().toISOString().slice(0, 10);
  const cleanTitle = (title || '').trim();
  const cleanDesc = (description || '').trim();
  const combined = `${cleanTitle} ${cleanDesc}`.trim();
  const daysLeft = target_date ? daysBetween(today, target_date) : 30;
  const weeksLeft = Math.max(1, Math.round(daysLeft / 7));
  const domain = detectDomain(combined, category);

  // 1. Specific check
  const words = cleanTitle.split(/\s+/).filter(Boolean);
  const hasSpecific = words.length >= 4 || cleanDesc.length >= 25;
  const specificFeedback = hasSpecific
    ? 'Target sudah cukup jelas menggambarkan objek atau hasil yang ingin dicapai.'
    : 'Judul masih terlalu singkat/umum. Perjelas "apa" hasil akhirnya, "di bidang apa", dan "bagaimana" cara mencapainya.';

  // 2. Measurable check
  const hasNumber = /\d+/.test(combined) || /(%|jam|menit|hari|minggu|kali|modul|bab|halaman|proyek|project|kg|km|rp)/i.test(combined);
  const measurableFeedback = hasNumber
    ? 'Sudah memiliki angka atau indikator terukur untuk memantau progres.'
    : 'Belum ada angka/indikator terukur. Tambahkan target kuantitatif (misal: jumlah modul, jam latihan/minggu, skor, atau jumlah output).';

  // 3. Achievable check
  let achievableOk = true;
  let achievableFeedback = `Dalam ${Math.max(1, daysLeft)} hari (~${weeksLeft} minggu), target ini realistis jika dipecah menjadi langkah mingguan yang konsisten.`;
  if (daysLeft < 3) {
    achievableOk = false;
    achievableFeedback = `Tenggat waktu hanya ${daysLeft} hari — cukup berisiko jika targetnya besar. Pertimbangkan memperpanjang deadline atau memperkecil cakupan agar tetap realistis.`;
  } else if (daysLeft > 365) {
    achievableFeedback = `Rentang waktu cukup panjang (${daysLeft} hari). Pastikan dibagi ke checkpoint per 30 hari agar momentum tidak turun.`;
  }

  // 4. Relevant check (enriched with Minat.pdf psychometric profile if available)
  let relevantSummary = `Selaras dengan fokus kategori ${category} dan prioritas pengembangan jangka menengah Anda.`;
  let personalTip = 'Pecah target ke blok waktu terstruktur dan evaluasi progres setiap akhir pekan.';

  if (profileData) {
    const riasecCode = profileData.riasec?.code || 'C - S - R';
    const learning = profileData.workStyle?.learningStyle || 'Membaca / Menulis';
    const disc = profileData.workStyle?.disc || 'Steadiness (S)';
    const workStyle = profileData.workStyle?.dominant || 'Kolaborator';

    if (domain === 'tech' || domain === 'learning') {
      relevantSummary = `Sangat relevan dengan profil RIASEC ${riasecCode} (Conventional tinggi) & IQ High Average. Gunakan gaya belajar utama Anda (${learning}) dengan membuat ringkasan tertulis tiap sesi.`;
    } else if (domain === 'language' || domain === 'career') {
      relevantSummary = `Selaras dengan gaya kerja ${workStyle} & perilaku ${disc}. Fokus pada latihan bertahap yang terstruktur untuk membangun kepercayaan diri tanpa tekanan berlebih.`;
    } else if (domain === 'health') {
      relevantSummary = `Mendukung kestabilan energi (Extraversion Rendah & ${disc}) agar performa harian tetap tenang dan konsisten.`;
    } else {
      relevantSummary = `Terhubung dengan profil ${riasecCode} dan kebutuhan stabilitas (Security) — konsistensi bertahap jauh lebih efektif daripada target mendadak.`;
    }
    personalTip = `Tips sesuai profil Anda (${learning} · ${disc}): catat progres dalam daftar terstruktur dan jadwalkan sesi fokus tenang tanpa distraksi.`;
  }

  // 5. Time-bound check
  const timeBoundOk = Boolean(target_date) && daysLeft >= 1;
  const timeBoundFeedback = timeBoundOk
    ? `Memiliki batas waktu tegas pada ${target_date} (${daysLeft} hari dari sekarang).`
    : 'Tanggal target belum valid atau sudah lewat. Tetapkan tenggat waktu tegas di masa depan.';

  const score = [hasSpecific, hasNumber, achievableOk, true, timeBoundOk].filter(Boolean).length;

  // Build refined SMART title & description
  const metricSuggestionMap = {
    tech: 'selesaikan 4 modul inti + 1 proyek praktik terstruktur',
    language: 'latihan 3x/minggu (30 menit/sesi) + 4 ringkasan topik formal',
    health: 'rutin 3-4x/minggu dengan durasi terukur & log harian',
    finance: 'capai target nominal bulanan & audit catatan tiap minggu',
    learning: 'tuntaskan 100% materi + buat catatan ringkasan tertulis tiap bab',
    career: 'selesaikan 3 deliverable terukur & minta feedback 2 rekan/mentor',
    personal: 'jalani checklist mingguan minimal 80% konsistensi',
  };

  const refinedTitle = hasNumber
    ? cleanTitle
    : `${cleanTitle} (Target terukur hingga ${target_date})`;

  const refinedDescription = [
    cleanDesc || `Mencapai "${cleanTitle}" secara terstruktur dan terukur.`,
    `Indikator: ${metricSuggestionMap[domain]}.`,
    `Batas waktu: ${target_date} (${daysLeft} hari). ${personalTip}`,
  ].join(' ');

  // Domain-specific actionable milestones
  const milestoneTemplates = {
    tech: [
      `Susun silabus & target mingguan untuk "${cleanTitle}" (Specific & Time-bound)`,
      'Pelajari materi inti dan buat ringkasan tertulis/tabel (gaya Read/Write)',
      'Bangun 1 mini-proyek atau latihan praktik nyata untuk validasi pemahaman',
      'Review hasil, perbaiki kekurangan, dan finalkan sebelum tenggat',
    ],
    language: [
      `Tetapkan baseline level & jadwal latihan rutin 3x/minggu untuk "${cleanTitle}"`,
      'Buat daftar kosakata & struktur kalimat kunci secara tertulis',
      'Praktik berbicara/presentasi 15-20 menit dan rekam atau minta feedback',
      'Lakukan simulasi evaluasi akhir sebelum tanggal target',
    ],
    health: [
      'Tentukan jadwal rutin mingguan (hari & jam tetap) yang realistis',
      'Capai 50% target konsistensi di paruh pertama periode',
      'Catat progres fisik & energi harian untuk menjaga ritme stabil',
      'Evaluasi pencapaian target penuh menjelang batas waktu',
    ],
    finance: [
      'Hitung angka target pasti dan alokasi mingguan/bulanan',
      'Catat seluruh arus keluar-masuk secara rapi setiap minggu',
      'Capai 50% akumulasi target di pertengahan periode',
      'Audit akhir & kunci pencapaian sebelum tenggat waktu',
    ],
    learning: [
      `Pecah materi "${cleanTitle}" menjadi bagian kecil per minggu`,
      'Tulis ringkasan konsep dengan kata-kata sendiri (Read/Write)',
      'Uji pemahaman lewat latihan soal, studi kasus, atau diskusi',
      'Review menyeluruh semua catatan sebelum deadline',
    ],
    career: [
      `Definisikan 3 output nyata yang membuktikan "${cleanTitle}" tercapai`,
      'Eksekusi langkah pertama dan dokumentasikan progres mingguan',
      'Minta umpan balik konstruktif dari mentor/rekan kolaborasi',
      'Finalisasi hasil & evaluasi pencapaian target',
    ],
    personal: [
      `Rumuskan indikator sukses harian/mingguan untuk "${cleanTitle}"`,
      'Jalankan rutinitas inti secara konsisten di minggu ke-1 & ke-2',
      'Tinjau hambatan di tengah jalan dan sesuaikan jadwal bila perlu',
      'Selesaikan target dan dokumentasikan pembelajaran pribadi',
    ],
  };

  const suggestedMilestones = milestoneTemplates[domain] || milestoneTemplates.personal;

  const suggestedTasks = [
    {
      title: `Langkah 1: Rencana & Checklist "${cleanTitle.slice(0, 45)}"`,
      description: `Pecah target menjadi indikator terukur dan tulis ringkasan langkah awal (${personalTip}).`,
      start_time: '08:30',
      end_time: '09:15',
      priority: 'high',
      category: category === 'Finance' ? 'Personal' : category,
      tags: ['SMART', 'Planning'],
    },
    {
      title: `Sesi Fokus: Eksekusi Progres "${cleanTitle.slice(0, 40)}"`,
      description: `Blok waktu fokus tanpa distraksi untuk menyelesaikan milestone pertama sebelum ${target_date}.`,
      start_time: '14:00',
      end_time: '15:00',
      priority: 'medium',
      category: category === 'Finance' ? 'Personal' : category,
      tags: ['DeepWork', 'Milestone'],
    },
    {
      title: `Review Mingguan & Catat Progres Goal`,
      description: `Evaluasi indikator terukur dan perbarui status milestone agar tetap on-track.`,
      start_time: '17:00',
      end_time: '17:30',
      priority: 'low',
      category: 'Personal',
      tags: ['Review', 'SMART'],
    },
  ];

  return {
    score,
    criteria: [
      { key: 'S', name: 'Specific (Spesifik)', passed: hasSpecific, feedback: specificFeedback },
      { key: 'M', name: 'Measurable (Terukur)', passed: hasNumber, feedback: measurableFeedback },
      { key: 'A', name: 'Achievable (Dapat Dicapai)', passed: achievableOk, feedback: achievableFeedback },
      { key: 'R', name: 'Relevant (Relevan)', passed: true, feedback: relevantSummary },
      { key: 'T', name: 'Time-bound (Batas Waktu)', passed: timeBoundOk, feedback: timeBoundFeedback },
    ],
    refinedTitle,
    refinedDescription,
    personalTip,
    suggestedMilestones,
    suggestedTasks,
  };
}
