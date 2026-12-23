import { useEffect, useMemo, useState } from 'react';
import {
  BookHeart,
  Sparkles,
  Search,
  Pin,
  Trash2,
  Edit3,
  Save,
  X,
  Calendar,
  History,
  CheckCircle2,
  Target,
  HeartHandshake,
  Smile,
  BarChart3,
} from 'lucide-react';
import { DiaryEntry, DiaryMood, YearReviewData } from '../types';
import { todayISO } from '../lib/date';
import { apiFetch } from '../lib/api';

interface DiaryPageProps {
  entries: DiaryEntry[];
  onCreateEntry: (payload: {
    entry_date: string;
    title: string;
    content: string;
    mood: DiaryMood;
    reflection_prompt: string;
    tags: string[];
    is_pinned: boolean;
  }) => Promise<void>;
  onUpdateEntry: (
    id: string,
    payload: Partial<{
      entry_date: string;
      title: string;
      content: string;
      mood: DiaryMood;
      reflection_prompt: string;
      tags: string[];
      is_pinned: boolean;
    }>
  ) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
}

const DIARY_MOODS: { id: DiaryMood; label: string; badgeClass: string }[] = [
  { id: 'calm', label: 'Tenang', badgeClass: 'bg-sky-100 text-sky-800' },
  { id: 'focused', label: 'Fokus', badgeClass: 'bg-violet-100 text-violet-800' },
  { id: 'energized', label: 'Semangat', badgeClass: 'bg-[#C7E869]/70 text-zinc-900' },
  { id: 'grateful', label: 'Bersyukur', badgeClass: 'bg-emerald-100 text-emerald-800' },
  { id: 'tired', label: 'Lelah', badgeClass: 'bg-amber-100 text-amber-800' },
  { id: 'overwhelmed', label: 'Overthinking', badgeClass: 'bg-rose-100 text-rose-800' },
];

const REFLECTION_PROMPTS = [
  'Apa yang paling memenuhi pikiranku hari ini?',
  'Hal kecil apa yang paling aku syukuri hari ini?',
  'Apa yang membuatku lelah dan perlu kulepaskan?',
  'Satu pelajaran berharga yang kudapat hari ini...',
  'Apa yang ingin kukatakan pada diriku sendiri malam ini?',
];

export function DiaryPage({
  entries,
  onCreateEntry,
  onUpdateEntry,
  onDeleteEntry,
}: DiaryPageProps) {
  const [sectionMode, setSectionMode] = useState<'diary' | 'year'>('diary');

  // Diary editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [entryDate, setEntryDate] = useState(todayISO());
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<DiaryMood>('calm');
  const [prompt, setPrompt] = useState(REFLECTION_PROMPTS[0]);
  const [tagsText, setTagsText] = useState('Pikiran, Refleksi');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [moodFilter, setMoodFilter] = useState<'all' | DiaryMood>('all');

  // Year-in-review state
  const [yearReview, setYearReview] = useState<YearReviewData | null>(null);
  const [loadingYear, setLoadingYear] = useState(false);
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('ALL');
  const [annualLesson, setAnnualLesson] = useState('');
  const [annualProud, setAnnualProud] = useState('');
  const [annualNext, setAnnualNext] = useState('');
  const [savingAnnual, setSavingAnnual] = useState(false);
  const [annualSaved, setAnnualSaved] = useState(false);

  useEffect(() => {
    if (sectionMode === 'year') {
      setLoadingYear(true);
      apiFetch<YearReviewData>('/diary/year-review')
        .then((res) => setYearReview(res))
        .catch(() => {})
        .finally(() => setLoadingYear(false));
    }
  }, [sectionMode, entries.length]);

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (moodFilter !== 'all' && e.mood !== moodFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          e.reflection_prompt.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [entries, moodFilter, search]);

  function resetForm() {
    setEditingId(null);
    setEntryDate(todayISO());
    setTitle('');
    setContent('');
    setMood('calm');
    setPrompt(REFLECTION_PROMPTS[0]);
    setTagsText('Pikiran, Refleksi');
    setError('');
  }

  function startEdit(entry: DiaryEntry) {
    setSectionMode('diary');
    setEditingId(entry.id);
    setEntryDate(entry.entry_date);
    setTitle(entry.title);
    setContent(entry.content);
    setMood(entry.mood);
    setPrompt(entry.reflection_prompt || '');
    setTagsText((entry.tags || []).join(', '));
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Tulis judul dan isi pikiran Anda terlebih dahulu.');
      return;
    }
    setSaving(true);
    setError('');
    const parsedTags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8);

    try {
      if (editingId) {
        await onUpdateEntry(editingId, {
          entry_date: entryDate,
          title: title.trim(),
          content: content.trim(),
          mood,
          reflection_prompt: prompt.trim(),
          tags: parsedTags,
        });
      } else {
        await onCreateEntry({
          entry_date: entryDate,
          title: title.trim(),
          content: content.trim(),
          mood,
          reflection_prompt: prompt.trim(),
          tags: parsedTags,
          is_pinned: false,
        });
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan catatan');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAnnualReflection(e: React.FormEvent) {
    e.preventDefault();
    if (!annualLesson.trim() && !annualProud.trim() && !annualNext.trim()) return;
    setSavingAnnual(true);
    try {
      const combined = [
        annualProud.trim() ? `Momen Paling Berkesan:\n${annualProud.trim()}` : '',
        annualLesson.trim() ? `Pelajaran Terbesar 1 Tahun Ini:\n${annualLesson.trim()}` : '',
        annualNext.trim() ? `Yang Ingin Diubah / Harapan Ke Depan:\n${annualNext.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      await onCreateEntry({
        entry_date: todayISO(),
        title: `Refleksi 1 Tahun (${new Date().getFullYear()})`,
        content: combined,
        mood: 'grateful',
        reflection_prompt: 'Kilas Balik Pengalaman 1 Tahun Kebelakang',
        tags: ['Refleksi1Tahun', 'KilasBalik'],
        is_pinned: true,
      });
      setAnnualLesson('');
      setAnnualProud('');
      setAnnualNext('');
      setAnnualSaved(true);
      setTimeout(() => setAnnualSaved(false), 2500);
    } finally {
      setSavingAnnual(false);
    }
  }

  return (
    <div className="space-y-6 pb-28">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Ruang Aman · Pikiran &amp; Kilas Balik
          </p>
          <h1 className="text-3xl font-extrabold text-zinc-900">Buku Diary &amp; Refleksi</h1>
        </div>

        {/* 2-Mode Switcher: Buku Diary vs Kilas Balik 1 Tahun */}
        <div className="inline-flex p-1 rounded-full bg-white/85 border border-white shadow-xs">
          <button
            type="button"
            onClick={() => setSectionMode('diary')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              sectionMode === 'diary'
                ? 'bg-zinc-950 text-white shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <BookHeart className="w-3.5 h-3.5" />
            Buku Diary
          </button>
          <button
            type="button"
            onClick={() => setSectionMode('year')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              sectionMode === 'year'
                ? 'bg-zinc-950 text-[#C7E869] shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Refleksi 1 Tahun
          </button>
        </div>
      </header>

      {sectionMode === 'diary' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Cozy Diary Editor */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 glass-card rounded-[28px] p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-zinc-950 text-[#C7E869] flex items-center justify-center">
                  <BookHeart className="w-4 h-4" />
                </div>
                <h2 className="text-base font-extrabold text-zinc-900">
                  {editingId ? 'Edit Catatan Diary' : 'Tulis Isi Pikiranmu'}
                </h2>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-xs font-bold text-zinc-600 hover:text-zinc-900 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Batal
                </button>
              )}
            </div>

            {error && (
              <div className="px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Bagaimana perasaanmu saat ini?
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {DIARY_MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    className={`py-2 px-2 rounded-full text-[11px] font-bold transition cursor-pointer ${
                      mood === m.id
                        ? 'bg-zinc-950 text-[#C7E869] shadow-sm'
                        : 'bg-white/90 hover:bg-white text-zinc-700 border border-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                Pemantik Refleksi (opsional)
              </label>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {REFLECTION_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPrompt(prompt === p ? '' : p)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                      prompt === p
                        ? 'bg-violet-600 text-white'
                        : 'bg-white/90 hover:bg-white text-zinc-600 border border-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-zinc-700 mb-1">Judul</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Apa yang ada di pikiranmu hari ini?"
                  className="w-full px-4 py-2.5 rounded-full bg-white/95 border border-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Tanggal</label>
                <input
                  type="date"
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-full bg-white/95 border border-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Curhatan / Isi Pikiran
              </label>
              <textarea
                rows={6}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Tulis bebas apa saja yang sedang kamu rasakan, pikirkan, khawatirkan, atau syukuri hari ini..."
                className="w-full px-4 py-3 rounded-[22px] bg-white/95 border border-white text-sm text-zinc-800 leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Tag (pisahkan dengan koma)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Pikiran, Syukur, Refleksi"
                className="w-full px-4 py-2.5 rounded-full bg-white/95 border border-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4 text-[#C7E869]" />
              {saving
                ? 'Menyimpan...'
                : editingId
                  ? 'Simpan Perubahan'
                  : 'Simpan ke Buku Diary'}
            </button>
          </form>

          {/* Right: Diary Timeline & Search */}
          <div className="lg:col-span-7 space-y-4">
            <div className="glass-card rounded-[24px] p-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari catatan atau kata kunci di buku diary..."
                  className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white/95 border border-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={() => setMoodFilter('all')}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    moodFilter === 'all'
                      ? 'bg-zinc-950 text-white'
                      : 'bg-white/90 text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  Semua
                </button>
                {DIARY_MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMoodFilter(m.id)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                      moodFilter === m.id
                        ? 'bg-[#C7E869] text-zinc-900'
                        : 'bg-white/90 text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredEntries.length === 0 ? (
              <div className="glass-card rounded-[28px] p-10 text-center space-y-2">
                <BookHeart className="w-10 h-10 text-zinc-300 mx-auto" />
                <p className="text-sm font-bold text-zinc-700">
                  Belum ada catatan diary di sini.
                </p>
                <p className="text-xs text-zinc-500">
                  Mulai tuangkan apa yang ada di pikiranmu lewat form di samping.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEntries.map((entry) => {
                  const moodMeta =
                    DIARY_MOODS.find((m) => m.id === entry.mood) || DIARY_MOODS[0];
                  return (
                    <article
                      key={entry.id}
                      className="bg-white/92 backdrop-blur-md rounded-[28px] p-5 sm:p-6 border border-white shadow-sm space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] font-bold ${moodMeta.badgeClass}`}
                          >
                            {moodMeta.label}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
                            <Calendar className="w-3.5 h-3.5" />
                            {entry.entry_date}
                          </span>
                          {entry.is_pinned && (
                            <span className="px-2.5 py-0.5 rounded-full bg-zinc-950 text-[#C7E869] text-[10px] font-bold">
                              Pinned
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateEntry(entry.id, { is_pinned: !entry.is_pinned })
                            }
                            title={entry.is_pinned ? 'Unpin' : 'Pin catatan'}
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer ${
                              entry.is_pinned
                                ? 'bg-zinc-950 text-[#C7E869]'
                                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-500'
                            }`}
                          >
                            <Pin className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(entry)}
                            title="Edit catatan"
                            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-950 hover:text-white text-zinc-600 flex items-center justify-center transition cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteEntry(entry.id)}
                            title="Hapus catatan"
                            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-rose-100 hover:text-rose-600 text-zinc-500 flex items-center justify-center transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {entry.reflection_prompt && (
                        <p className="text-[11px] font-semibold text-violet-700 bg-violet-50/80 px-3 py-1.5 rounded-xl inline-block">
                          Refleksi: {entry.reflection_prompt}
                        </p>
                      )}

                      <h3 className="text-base sm:text-lg font-extrabold text-zinc-900">
                        {entry.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed whitespace-pre-wrap">
                        {entry.content}
                      </p>

                      {entry.tags && entry.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {entry.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-semibold"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* SECTION 2: KILAS BALIK & REFLEKSI 1 TAHUN KEBELAKANG */
        <div className="space-y-5">
          {loadingYear || !yearReview ? (
            <div className="glass-card rounded-[28px] p-10 text-center text-sm font-semibold text-zinc-600">
              Memuat kilas balik pengalaman 1 tahun terakhir...
            </div>
          ) : (
            <>
              {/* Dark 1-Year Summary Hero */}
              <section className="dark-card rounded-[28px] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#C7E869] text-xs font-bold">
                    <History className="w-4 h-4" />
                    Kilas Balik 1 Tahun ({yearReview.range.start} s/d {yearReview.range.end})
                  </div>
                  {yearReview.summary.topMood && (
                    <span className="text-xs font-semibold text-zinc-300">
                      Mood Dominan:{' '}
                      <strong className="text-[#C7E869]">
                        {DIARY_MOODS.find((m) => m.id === yearReview.summary.topMood)?.label ||
                          yearReview.summary.topMood}
                      </strong>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-2xl bg-white/8 p-4">
                    <p className="text-[11px] text-zinc-400">Catatan Diary</p>
                    <p className="text-2xl font-extrabold text-white mt-0.5">
                      {yearReview.summary.totalEntries}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/8 p-4">
                    <p className="text-[11px] text-zinc-400">Task Selesai</p>
                    <p className="text-2xl font-extrabold text-[#C7E869] mt-0.5">
                      {yearReview.summary.completedTasks}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/8 p-4">
                    <p className="text-[11px] text-zinc-400">Indeks Happy</p>
                    <p className="text-2xl font-extrabold text-[#C7E869] mt-0.5">
                      {yearReview.summary.overallHappiness !== null
                        ? `${yearReview.summary.overallHappiness}%`
                        : '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/8 p-4">
                    <p className="text-[11px] text-zinc-400">Milestone Tercapai</p>
                    <p className="text-2xl font-extrabold text-white mt-0.5">
                      {yearReview.summary.milestonesDone}/{yearReview.summary.milestonesTotal}
                    </p>
                  </div>
                </div>
              </section>

              {/* GRAFIK MOOD BULANAN (HAPPY / TIDAK DI TEMPAT KERJA) */}
              <section className="glass-card rounded-[28px] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-zinc-950 text-[#C7E869] flex items-center justify-center shrink-0">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-zinc-900">
                        Grafik Mood Bulanan (Indikator Happy Kerja)
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Dihitung dari mood Diary &amp; Daily Mood Check-in per bulan (klik batang bulan untuk filter).
                      </p>
                    </div>
                  </div>

                  <div
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold ${
                      yearReview.summary.overallHappiness === null
                        ? 'bg-zinc-100 text-zinc-600'
                        : yearReview.summary.overallHappiness >= 75
                          ? 'bg-[#C7E869] text-zinc-950'
                          : yearReview.summary.overallHappiness >= 55
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    <Smile className="w-3.5 h-3.5" />
                    {yearReview.summary.overallStatus}
                  </div>
                </div>

                {/* 12-Bar Chart */}
                <div className="rounded-[24px] bg-white/85 border border-white p-4 sm:p-5">
                  <div className="grid grid-cols-12 gap-1.5 sm:gap-3 items-end h-44 pt-4">
                    {yearReview.months.map((m) => {
                      const score = m.happinessScore;
                      const heightPct = score !== null ? Math.max(14, score) : 10;
                      const active = selectedMonthKey === m.key;
                      const barColor =
                        score === null
                          ? 'bg-zinc-200/70'
                          : score >= 75
                            ? 'bg-gradient-to-t from-emerald-500 to-[#C7E869]'
                            : score >= 55
                              ? 'bg-gradient-to-t from-amber-500 to-amber-300'
                              : 'bg-gradient-to-t from-rose-500 to-rose-300';

                      return (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => setSelectedMonthKey(active ? 'ALL' : m.key)}
                          title={`${m.label}: ${score !== null ? `${score}% (${m.statusLabel})` : 'Belum ada data'} · ${m.moodLogCount} log`}
                          className="h-full flex flex-col items-center justify-end gap-1.5 group cursor-pointer"
                        >
                          <span className="text-[10px] font-bold text-zinc-600 group-hover:text-zinc-950">
                            {score !== null ? `${score}%` : '—'}
                          </span>
                          <div className="w-full flex-1 flex items-end justify-center">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full max-w-[28px] rounded-t-xl transition-all duration-500 ${barColor} ${
                                active ? 'ring-2 ring-zinc-950 ring-offset-2' : 'opacity-90 group-hover:opacity-100'
                              }`}
                            />
                          </div>
                          <span
                            className={`text-[10px] sm:text-[11px] font-bold ${
                              active ? 'text-zinc-950 underline' : 'text-zinc-500'
                            }`}
                          >
                            {m.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Legend */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-3 border-t border-zinc-200/70 text-[11px] text-zinc-600">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        Happy (≥75%)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        Stabil (55–74%)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                        Kurang Happy (&lt;55%)
                      </span>
                    </div>
                    <span className="font-semibold text-zinc-500">
                      Total {yearReview.summary.totalMoodLogs} catatan mood tercatat
                    </span>
                  </div>
                </div>

                {/* Overall Mood Breakdown Pills */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {DIARY_MOODS.map((m) => {
                    const cnt = yearReview.summary.moodCounts[m.id] || 0;
                    const pct =
                      yearReview.summary.totalMoodLogs > 0
                        ? Math.round((cnt / yearReview.summary.totalMoodLogs) * 100)
                        : 0;
                    return (
                      <div
                        key={m.id}
                        className="rounded-2xl bg-white/85 border border-white p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${m.badgeClass}`}>
                            {m.label}
                          </span>
                          <span className="font-extrabold text-zinc-900">{cnt}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-zinc-200/80 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-zinc-900"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left: 12-Month Timeline */}
                <div className="lg:col-span-7 space-y-4">
                  <section className="glass-card rounded-[28px] p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-extrabold text-zinc-900">
                        Perjalanan 12 Bulan Kebelakang
                      </h2>
                      <button
                        type="button"
                        onClick={() => setSelectedMonthKey('ALL')}
                        className="text-xs font-bold text-violet-700 hover:underline cursor-pointer"
                      >
                        Lihat Semua
                      </button>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {yearReview.months.map((m) => {
                        const active = selectedMonthKey === m.key;
                        return (
                          <button
                            key={m.key}
                            type="button"
                            onClick={() => setSelectedMonthKey(active ? 'ALL' : m.key)}
                            className={`p-3 rounded-2xl text-left transition cursor-pointer border ${
                              active
                                ? 'bg-zinc-950 text-white border-zinc-950 shadow-md'
                                : 'bg-white/85 hover:bg-white text-zinc-800 border-white'
                            }`}
                          >
                            <p className="text-[11px] font-bold">{m.label}</p>
                            <p
                              className={`text-[10px] mt-1 ${
                                active ? 'text-[#C7E869]' : 'text-zinc-500'
                              }`}
                            >
                              {m.entryCount} diary · {m.completedTasks} task
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Filtered Monthly Memories */}
                    <div className="space-y-2.5 pt-2">
                      {yearReview.months
                        .filter((m) => selectedMonthKey === 'ALL' || m.key === selectedMonthKey)
                        .flatMap((m) => m.entries)
                        .slice(0, 6)
                        .map((e) => (
                          <div
                            key={e.id}
                            className="p-4 rounded-2xl bg-white/90 border border-white space-y-1"
                          >
                            <div className="flex items-center justify-between text-[11px] text-zinc-500">
                              <span className="font-bold text-violet-700">{e.entry_date}</span>
                              <span>
                                {DIARY_MOODS.find((m) => m.id === e.mood)?.label || e.mood}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-zinc-900">{e.title}</p>
                            <p className="text-xs text-zinc-600 line-clamp-2">{e.content}</p>
                          </div>
                        ))}
                    </div>
                  </section>

                  {/* Goal Reflections Archive */}
                  {yearReview.goalReflections.length > 0 && (
                    <section className="glass-card rounded-[28px] p-5 sm:p-6 space-y-3">
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-violet-600" />
                        <h3 className="text-base font-extrabold text-zinc-900">
                          Catatan Evaluasi Goal
                        </h3>
                      </div>
                      <div className="space-y-2.5">
                        {yearReview.goalReflections.map((gr) => (
                          <div
                            key={gr.id}
                            className="p-4 rounded-2xl bg-white/90 border border-white space-y-1.5 text-xs"
                          >
                            <p className="font-extrabold text-zinc-900">{gr.title}</p>
                            {gr.unachieved && (
                              <p className="text-zinc-600">
                                <strong>Belum tercapai:</strong> {gr.unachieved}
                              </p>
                            )}
                            {gr.adjustment && (
                              <p className="text-emerald-700">
                                <strong>Perubahan plan:</strong> {gr.adjustment}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {/* Right: Annual Reflection Form */}
                <form
                  onSubmit={handleSaveAnnualReflection}
                  className="lg:col-span-5 glass-card rounded-[28px] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <HeartHandshake className="w-5 h-5 text-rose-500" />
                      <h2 className="text-base font-extrabold text-zinc-900">
                        Tulis Refleksi 1 Tahun
                      </h2>
                    </div>
                    {annualSaved && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Tersimpan!
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Momen paling berkesan selama 1 tahun terakhir
                    </label>
                    <textarea
                      rows={3}
                      value={annualProud}
                      onChange={(e) => setAnnualProud(e.target.value)}
                      placeholder="Pencapaian kecil atau besar yang paling kamu syukuri..."
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/95 border border-white text-xs sm:text-sm resize-none focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Pelajaran terbesar dari tantangan yang lewat
                    </label>
                    <textarea
                      rows={3}
                      value={annualLesson}
                      onChange={(e) => setAnnualLesson(e.target.value)}
                      placeholder="Hal apa yang membuatmu bertumbuh tahun ini..."
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/95 border border-white text-xs sm:text-sm resize-none focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Yang ingin diubah &amp; harapan ke depan
                    </label>
                    <textarea
                      rows={3}
                      value={annualNext}
                      onChange={(e) => setAnnualNext(e.target.value)}
                      placeholder="Kebiasaan atau rencana baru yang ingin kamu bawa..."
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/95 border border-white text-xs sm:text-sm resize-none focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingAnnual}
                    className="w-full py-3 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4 text-[#C7E869]" />
                    {savingAnnual ? 'Menyimpan...' : 'Simpan & Pin Refleksi Tahunan'}
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
