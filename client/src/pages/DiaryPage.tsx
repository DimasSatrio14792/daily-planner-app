import { useMemo, useState } from 'react';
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
} from 'lucide-react';
import { DiaryEntry, DiaryMood } from '../types';
import { todayISO } from '../lib/date';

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

  return (
    <div className="space-y-6 pb-28">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Ruang Aman · Pikiran &amp; Perasaan
          </p>
          <h1 className="text-3xl font-extrabold text-zinc-900">Buku Diary &amp; Refleksi</h1>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 border border-white text-xs font-bold text-zinc-700 shadow-xs">
          <BookHeart className="w-4 h-4 text-rose-500" />
          {entries.length} Catatan Tersimpan
        </div>
      </header>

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

          {/* Mood Pills */}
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

          {/* Reflection Prompt Chips */}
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
    </div>
  );
}
