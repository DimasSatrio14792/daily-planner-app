export function getDimasBlueprintData() {
  return {
    personName: 'Dimas Satrio Wibowo',
    assessedDate: '2026-12-06',
    sourceName: 'Psikotes Minat Bakat (Satu Persen)',
    headline: 'Structured Collaborator · CSR (Conventional · Social · Realistic)',
    summary:
      'Teratur, teliti, dan berempati tinggi. Nyaman dalam lingkungan kerja yang stabil, harmonis, dan kolaboratif, dengan gaya belajar utama Membaca/Menulis dan kemampuan analitis High Average (IQ 110).',
    riasec: {
      code: 'C - S - R',
      top: [
        { key: 'C', label: 'Conventional', score: 23, desc: 'Sistematis, terstruktur, rapi dalam data & prosedur' },
        { key: 'S', label: 'Social', score: 20, desc: 'Peduli, suportif, kolaboratif & berorientasi manusia' },
        { key: 'R', label: 'Realistic', score: 17, desc: 'Praktis, nyata, nyaman eksekusi langsung & teknis' },
      ],
    },
    ocean: [
      { trait: 'Conscientiousness', level: 'Tinggi', score: 88, note: 'Sangat teratur, teliti, dan berkomitmen tinggi' },
      { trait: 'Agreeableness', level: 'Tinggi', score: 85, note: 'Hangat, empatik, menjaga keharmonisan tim' },
      { trait: 'Openness to Experience', level: 'Sedang', score: 58, note: 'Terbuka hal baru yang relevan & stabil' },
      { trait: 'Extraversion', level: 'Rendah', score: 30, note: 'Recharge energi melalui waktu tenang & fokus mandiri' },
      { trait: 'Neuroticism', level: 'Rendah', score: 24, note: 'Tenang, stabil secara emosional, tahan tekanan' },
    ],
    values: [
      { name: 'Universalisme', score: 29, max: 30, note: 'Keadilan sosial, toleransi, dan dampak luas' },
      { name: 'Keamanan (Security)', score: 29, max: 30, note: 'Stabilitas, keteraturan, dan rasa aman jangka panjang' },
      { name: 'Konformitas', score: 24, max: 30, note: 'Menghargai aturan, kesopanan, dan harmoni kelompok' },
      { name: 'Kebaikan Hati', score: 22, max: 30, note: 'Menjaga kesejahteraan orang terdekat' },
      { name: 'Prestasi & Kemandirian', score: 20, max: 30, note: 'Kompetensi personal & kebebasan berpikir' },
    ],
    motivations: [
      { name: 'Keamanan (Stabilitas)', score: 15, max: 20, fuel: 'Prediktabilitas, rencana jelas, & struktur kerja' },
      { name: 'Prestasi (Kesuksesan)', score: 13, max: 20, fuel: 'Target terukur & penguasaan skill baru' },
      { name: 'Afiliasi (Harmoni)', score: 13, max: 20, fuel: 'Hubungan hangat & kerja sama tim solid' },
      { name: 'Kemandirian', score: 12, max: 20, fuel: 'Kontrol diri & otonomi cara kerja' },
      { name: 'Pengaruh', score: 9, max: 20, fuel: 'Memberi kontribusi positif dalam keputusan' },
    ],
    workStyle: {
      dominant: 'Kolaborator (The People Champion)',
      scores: [
        { label: 'Kolaborator', score: 8 },
        { label: 'Analis', score: 4 },
        { label: 'Inisiator', score: 0 },
      ],
      leadership: 'Demokratis (Democratic / Facilitative)',
      disc: 'Steadiness (S)',
      learningStyle: 'Membaca / Menulis (Read/Write)',
    },
    potentials: {
      iq: { score: 110, label: 'High Average', scaleMax: 189, note: 'Logika kuat, cocok untuk analisis data & pemrograman' },
      eq: {
        score: 7,
        max: 10,
        label: 'Berkembang',
        pillars: [
          { name: 'Mengenali Emosi', level: '2 (Sangat Peka)' },
          { name: 'Memahami Emosi', level: '1 (Cukup Memahami)' },
          { name: 'Mengelola Emosi', level: '1 (Cukup Terkelola)' },
          { name: 'Menggunakan Emosi', level: '3 (Cukup Produktif)' },
        ],
      },
      creativity: {
        score: 3,
        max: 8,
        label: 'Perlu Dikembangkan',
        pillars: [
          { name: 'Kelancaran (Fluency)', score: '0/2', note: 'Fokus kualitas dibanding kuantitas ide' },
          { name: 'Fleksibilitas', score: '2/3', note: 'Sangat fleksibel melihat sudut pandang' },
          { name: 'Orisinalitas', score: '1/2', note: 'Kuat menyempurnakan ide yang ada' },
        ],
      },
      english: {
        level: 'Sedang',
        note: 'Nyaman di komunikasi sehari-hari/semi-formal; perlu latihan konteks formal & percaya diri',
      },
    },
    strengths: [
      'Perencana cermat & sangat dapat diandalkan (Conscientiousness Tinggi + Security 29)',
      'Pendengar empatik & perekat keharmonisan tim (DISC S + Kolaborator 8 + Agreeableness Tinggi)',
      'Kuat menyerap materi lewat ringkasan tertulis, tabel, dan catatan terstruktur (Read/Write)',
      'Kapasitas analitis & pemecahan masalah di atas rata-rata (IQ 110 High Average)',
    ],
    growthAreas: [
      'Latih asertivitas: berani berkata "tidak" & menyuarakan opini berbeda secara santun',
      'Asah kelancaran ide kreatif lewat latihan 30 Lingkaran, Trio Perspektif, & Koneksi Acak',
      'Tingkatkan kepercayaan diri English di situasi presentasi & diskusi formal',
      'Jaga energi sosial (Extraversion Rendah) dengan jadwal solo recharge harian',
    ],
    recommendedRoutines: [
      {
        title: 'Ringkas Materi Sistem / Analisis Data (Read/Write)',
        description: 'Gunakan teknik menulis ulang poin penting ke tabel atau bullet point agar sesuai gaya belajar utama.',
        start_time: '08:30',
        end_time: '09:30',
        priority: 'high',
        category: 'Learning',
        tags: ['Read/Write', 'IQ-110', 'Data'],
      },
      {
        title: 'Latihan Kreativitas: 30 Lingkaran (3 Menit)',
        description: 'Ubah 30 lingkaran menjadi objek berbeda secara cepat untuk melatih Fluency (0/2 -> naik).',
        start_time: '15:30',
        end_time: '16:00',
        priority: 'low',
        category: 'Personal',
        tags: ['Kreativitas', 'Fluency'],
      },
      {
        title: 'Latihan English Formal & Catatan Kosakata',
        description: 'Tulis & ucapkan 1 ringkasan topik kerja dalam bahasa Inggris formal untuk tingkatkan kepercayaan diri.',
        start_time: '13:30',
        end_time: '14:15',
        priority: 'medium',
        category: 'Learning',
        tags: ['English', 'Komunikasi'],
      },
      {
        title: 'Solo Recharge & Jurnal Emosi (Steadiness S)',
        description: 'Waktu tenang tanpa distraksi untuk mengisi energi (Extraversion Rendah) dan refleksi pemicu emosi.',
        start_time: '17:00',
        end_time: '17:45',
        priority: 'medium',
        category: 'Health',
        tags: ['Recharge', 'EQ', 'Steadiness'],
      },
    ],
    careerRecommendations: [
      {
        key: 'C',
        title: 'Conventional (C)',
        archetype: 'Si Paling Teratur',
        score: 23,
        matchReason:
          'Pilar stabilitas dan efisiensi. Teliti, terorganisir, menyukai prosedur jelas, data akurat, serta lingkungan kerja terstruktur.',
        clusters: [
          {
            field: 'Keuangan & Akuntansi',
            roles: ['Akuntan', 'Analis Keuangan', 'Aktuaris', 'Auditor', 'Analis Anggaran'],
          },
          {
            field: 'Administrasi & Data',
            roles: ['Staf Administrasi', 'Manajer Kantor', 'Pustakawan', 'Arsiparis', 'Analis Data', 'Spesialis Entri Data'],
          },
          {
            field: 'Logistik & Kepatuhan',
            roles: ['Manajer Rantai Pasokan (Supply Chain)', 'Spesialis Kepatuhan (Compliance)'],
          },
        ],
        majors: [
          'Akuntansi',
          'Manajemen Keuangan',
          'Administrasi Bisnis / Perkantoran',
          'Sistem Informasi',
          'Manajemen Informasi',
          'Perpustakaan & Sains Informasi',
          'Statistika',
        ],
      },
      {
        key: 'S',
        title: 'Social (S)',
        archetype: 'Si Penolong',
        score: 20,
        matchReason:
          'Empati tinggi dan komunikator suportif. Berkembang di lingkungan kolaboratif yang berorientasi pada pelayanan dan membantu orang lain.',
        clusters: [
          {
            field: 'Pendidikan & Pelatihan',
            roles: ['Guru', 'Dosen', 'Konselor Sekolah', 'Pelatih Korporat (Corporate Trainer)'],
          },
          {
            field: 'Kesehatan & Kesejahteraan',
            roles: ['Perawat', 'Terapis (Okupasi, Wicara)', 'Pekerja Sosial', 'Konselor Kesehatan Mental'],
          },
          {
            field: 'Sumber Daya Manusia & Jasa',
            roles: ['Manajer HR', 'Spesialis Rekrutmen', 'Manajer Layanan Pelanggan', 'Perencana Acara (Event Planner)'],
          },
        ],
        majors: [
          'Psikologi',
          'Sosiologi',
          'Ilmu Kesejahteraan Sosial',
          'Bimbingan & Konseling',
          'Ilmu Pendidikan',
          'Kesehatan Masyarakat',
          'Ilmu Keperawatan',
        ],
      },
      {
        key: 'R',
        title: 'Realistic (R)',
        archetype: 'Si Jago Praktek',
        score: 17,
        matchReason:
          'Praktis dan berorientasi tindakan nyata. Menghargai hasil konkret yang bisa diukur dan belajar efektif melalui praktik langsung.',
        clusters: [
          {
            field: 'Teknik & Konstruksi',
            roles: ['Insinyur Mesin', 'Arsitek Lanskap', 'Teknisi Listrik', 'Operator Alat Berat', 'Surveyor'],
          },
          {
            field: 'Alam & Agrikultur',
            roles: ['Ahli Hortikultura', 'Petugas Konservasi Hutan', 'Dokter Hewan', 'Teknisi Pertanian'],
          },
          {
            field: 'Jasa & Keamanan',
            roles: ['Pilot', 'Koki Profesional', 'Mekanik', 'Pemadam Kebakaran', 'Polisi', 'Teknisi Medis Darurat'],
          },
        ],
        majors: [
          'Teknik Mesin',
          'Teknik Sipil',
          'Teknik Elektro',
          'Teknik Perkapalan',
          'Desain Produk Industri',
          'Agroteknologi & Kehutanan',
          'Fisioterapi & Gizi',
        ],
      },
    ],
  };
}
