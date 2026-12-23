import React, { useEffect, useState } from 'react';
import { X, Plus, Target, Sparkles, CheckCircle2, AlertTriangle, Wand2 } from 'lucide-react';
import { Goal, SmartCoaching } from '../types';
import { todayISO } from '../lib/date';
import { apiFetch } from '../lib/api';

interface GoalModalProps {
  open: boolean;
  initialPreset?: {
    title: string;
    description: string;
    category: Goal['category'];
  } | null;
  onClose: () => void;
  onSave: (payload: {
    title: string;
    description: string;
    category: Goal['category'];
    target_date: string;
    color: string;
    milestones: string[];
    smart?: SmartCoaching | null;
  }) => Promise<void>;
}

const COLORS = ['#8B5CF6', '#C7E869', '#F59E0B', '#EC4899', '#3B82F6'];

export function GoalModal({ open, initialPreset, onClose, onSave }: GoalModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Goal['category']>('Career');
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [color, setColor] = useState('#8B5CF6');
  const [milestones, setMilestones] = useState<string[]>(['Define clear action plan', 'Complete first milestone']);
  const [newMilestone, setNewMilestone] = useState('');
  const [saving, setSaving] = useState(false);

  const [coaching, setCoaching] = useState<SmartCoaching | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [coachError, setCoachError] = useState('');

  useEffect(() => {
    if (open && initialPreset) {
      setTitle(initialPreset.title);
      setDescription(initialPreset.description);
      setCategory(initialPreset.category);
      setCoaching(null);
      setCoachError('');
    }
  }, [open, initialPreset]);

  if (!open) return null;

  function addMilestone() {
    const m = newMilestone.trim();
    if (m) {
      setMilestones([...milestones, m]);
      setNewMilestone('');
    }
  }

  async function handleSmartCoach() {
    if (!title.trim()) {
      setCoachError('Tulis judul goal terlebih dahulu agar AI bisa mengevaluasi aturan SMART.');
      return;
    }
    setAnalyzing(true);
    setCoachError('');
    try {
      const res = await apiFetch<{ coaching: SmartCoaching }>('/goals/smart-coach', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          target_date: targetDate || todayISO(),
        }),
      });
      setCoaching(res.coaching);
    } catch (err) {
      setCoachError(err instanceof Error ? err.message : 'Gagal menganalisis goal');
    } finally {
      setAnalyzing(false);
    }
  }

  function applySmartSuggestions() {
    if (!coaching) return;
    setTitle(coaching.refinedTitle);
    setDescription(coaching.refinedDescription);
    if (coaching.suggestedMilestones.length > 0) {
      setMilestones(coaching.suggestedMilestones);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        category,
        target_date: targetDate || todayISO(),
        color,
        milestones,
        smart: coaching,
      });
      setTitle('');
      setDescription('');
      setMilestones(['Define clear action plan', 'Complete first milestone']);
      setCoaching(null);
      setCoachError('');
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/45 backdrop-blur-sm p-3 sm:p-4">
      <div className="min-h-full flex items-center justify-center">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-xl rounded-[34px] mesh-bg p-5 sm:p-7 shadow-2xl border border-white/85 my-2"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-zinc-900 text-[#C7E869] flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-zinc-900">Create New SMART Goal</h2>
                <p className="text-[11px] text-zinc-500">Specific · Measurable · Achievable · Relevant · Time-bound</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/95 flex items-center justify-center text-zinc-700 hover:bg-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Goal Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Kuasai analisis data Python dan selesaikan 2 proyek portofolio"
                className="w-full px-5 py-3 rounded-full bg-white/95 border border-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Why This Matters &amp; Target Metrics</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan indikator angka/progres yang ingin Anda capai..."
                className="w-full px-5 py-3 rounded-[20px] bg-white/95 border border-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Goal['category'])}
                  className="w-full px-4 py-3 rounded-full bg-white/95 border border-white text-sm focus:outline-none"
                >
                  <option value="Career">Career</option>
                  <option value="Health">Health</option>
                  <option value="Learning">Learning</option>
                  <option value="Finance">Finance</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Target Date (Time-bound)</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-full bg-white/95 border border-white text-sm focus:outline-none"
                />
              </div>
            </div>

            {/* SMART AI Coach Trigger */}
            <div className="rounded-[24px] bg-zinc-950 text-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C7E869]" />
                  <span className="text-xs sm:text-sm font-bold">SMART AI Goal Coach</span>
                </div>
                <button
                  type="button"
                  onClick={handleSmartCoach}
                  disabled={analyzing}
                  className="px-4 py-1.5 rounded-full bg-[#C7E869] hover:bg-[#bce057] text-zinc-900 text-xs font-extrabold transition cursor-pointer disabled:opacity-60"
                >
                  {analyzing ? 'Menganalisis...' : coaching ? 'Analisis Ulang SMART' : '✨ Cek & Buat Arahan SMART'}
                </button>
              </div>

              {coachError && (
                <p className="text-xs text-rose-300">{coachError}</p>
              )}

              {!coaching && !coachError && (
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Klik tombol di atas agar AI mengevaluasi goal Anda berdasarkan aturan <strong>SMART</strong> (Specific, Measurable, Achievable, Relevant, Time-bound) sekaligus menyusun milestone otomatis.
                </p>
              )}

              {coaching && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-300">Skor SMART Anda:</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#C7E869]/20 text-[#C7E869] font-extrabold">
                      {coaching.score}/5 Terpenuhi
                    </span>
                  </div>

                  <div className="space-y-2">
                    {coaching.criteria.map((c) => (
                      <div key={c.key} className="rounded-2xl bg-white/8 p-2.5 flex items-start gap-2.5">
                        {c.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#C7E869] shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div className="text-xs">
                          <p className="font-bold text-white">{c.name}</p>
                          <p className="text-zinc-300 leading-snug mt-0.5">{c.feedback}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={applySmartSuggestions}
                    className="w-full py-2.5 rounded-full bg-white text-zinc-950 hover:bg-[#C7E869] text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    Terapkan Rumusan SMART &amp; Milestones AI
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Accent Color</label>
              <div className="flex gap-2.5">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-8 h-8 rounded-full transition cursor-pointer ${
                      color === c ? 'ring-2 ring-offset-2 ring-zinc-900 scale-110' : 'opacity-80 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Key Milestones</label>
              <div className="space-y-2 mb-2">
                {milestones.map((m, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-2 rounded-full bg-white/85 text-sm">
                    <span className="truncate">{m}</span>
                    <button
                      type="button"
                      onClick={() => setMilestones(milestones.filter((_, idx) => idx !== i))}
                      className="text-zinc-400 hover:text-red-500 ml-2 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMilestone}
                  onChange={(e) => setNewMilestone(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addMilestone();
                    }
                  }}
                  placeholder="Add a milestone step..."
                  className="flex-1 px-4 py-2.5 rounded-full bg-white/95 border border-white text-sm focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addMilestone}
                  className="px-4 py-2.5 rounded-full bg-zinc-900 text-white text-sm font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-6 w-full py-3.5 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-sm shadow-xl transition cursor-pointer"
          >
            {saving ? 'Creating...' : 'Create SMART Goal'}
          </button>
        </form>
      </div>
    </div>
  );
}
