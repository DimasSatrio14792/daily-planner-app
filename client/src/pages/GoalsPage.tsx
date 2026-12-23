import { useState } from 'react';
import {
  Target,
  Plus,
  Check,
  Trash2,
  Calendar,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  MessageSquare,
  Save,
} from 'lucide-react';
import { Goal, SmartCoaching, SmartSuggestedTask } from '../types';
import { apiFetch } from '../lib/api';
import { MountainClimb } from '../components/MountainClimb';

interface GoalsPageProps {
  goals: Goal[];
  onNewGoal: () => void;
  onToggleMilestone: (goalId: string, milestoneId: string, completed: boolean) => Promise<void>;
  onAddMilestone: (goalId: string, title: string) => Promise<void>;
  onScheduleSmartTask: (task: SmartSuggestedTask) => Promise<void>;
  onSaveReflection: (goalId: string, unachieved: string, adjustment: string) => Promise<void>;
  onDeleteGoal: (goalId: string) => Promise<void>;
}

export function GoalsPage({
  goals,
  onNewGoal,
  onToggleMilestone,
  onAddMilestone,
  onScheduleSmartTask,
  onSaveReflection,
  onDeleteGoal,
}: GoalsPageProps) {
  const [draftMilestones, setDraftMilestones] = useState<Record<string, string>>({});
  const [coachMap, setCoachMap] = useState<Record<string, SmartCoaching>>({});
  const [loadingCoachId, setLoadingCoachId] = useState<string | null>(null);
  const [expandedSmartId, setExpandedSmartId] = useState<string | null>(null);
  const [addedTaskKey, setAddedTaskKey] = useState<string | null>(null);

  const [openReflectId, setOpenReflectId] = useState<string | null>(null);
  const [reflectDrafts, setReflectDrafts] = useState<
    Record<string, { unachieved: string; adjustment: string }>
  >({});
  const [savingReflectId, setSavingReflectId] = useState<string | null>(null);
  const [savedReflectId, setSavedReflectId] = useState<string | null>(null);

  async function handleAddMs(goalId: string) {
    const val = (draftMilestones[goalId] || '').trim();
    if (!val) return;
    await onAddMilestone(goalId, val);
    setDraftMilestones((prev) => ({ ...prev, [goalId]: '' }));
  }

  async function handleRequestCoach(goal: Goal) {
    if (expandedSmartId === goal.id && (coachMap[goal.id] || goal.smart)) {
      setExpandedSmartId(null);
      return;
    }
    if (goal.smart && !coachMap[goal.id]) {
      setCoachMap((prev) => ({ ...prev, [goal.id]: goal.smart! }));
      setExpandedSmartId(goal.id);
      return;
    }
    setLoadingCoachId(goal.id);
    try {
      const res = await apiFetch<{ coaching: SmartCoaching }>('/goals/smart-coach', {
        method: 'POST',
        body: JSON.stringify({
          title: goal.title,
          description: goal.description,
          category: goal.category,
          target_date: goal.target_date,
        }),
      });
      setCoachMap((prev) => ({ ...prev, [goal.id]: res.coaching }));
      setExpandedSmartId(goal.id);
    } finally {
      setLoadingCoachId(null);
    }
  }

  async function handleAddSuggestedTask(goalId: string, task: SmartSuggestedTask) {
    const key = `${goalId}:${task.title}`;
    await onScheduleSmartTask(task);
    setAddedTaskKey(key);
    setTimeout(() => setAddedTaskKey(null), 2000);
  }

  function toggleReflectionPanel(goal: Goal) {
    if (openReflectId === goal.id) {
      setOpenReflectId(null);
      return;
    }
    setReflectDrafts((prev) => ({
      ...prev,
      [goal.id]: prev[goal.id] || {
        unachieved: goal.reflection?.unachieved || '',
        adjustment: goal.reflection?.adjustment || '',
      },
    }));
    setOpenReflectId(goal.id);
  }

  async function handleSaveReflect(goalId: string) {
    const draft = reflectDrafts[goalId] || { unachieved: '', adjustment: '' };
    setSavingReflectId(goalId);
    try {
      await onSaveReflection(goalId, draft.unachieved, draft.adjustment);
      setSavedReflectId(goalId);
      setTimeout(() => setSavedReflectId(null), 2000);
    } finally {
      setSavingReflectId(null);
    }
  }

  return (
    <div className="space-y-6 pb-28">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            SMART Framework · Mountain Climb &amp; Reflection
          </p>
          <h1 className="text-3xl font-extrabold text-zinc-900">Goal Planner</h1>
        </div>
        <button
          type="button"
          onClick={onNewGoal}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-bold shadow-lg transition cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#C7E869]" />
          New SMART Goal
        </button>
      </header>

      {goals.length === 0 ? (
        <div className="glass-card rounded-[28px] p-10 text-center space-y-3">
          <Target className="w-10 h-10 text-zinc-400 mx-auto" />
          <p className="text-sm font-semibold text-zinc-700">No goals created yet.</p>
          <button
            type="button"
            onClick={onNewGoal}
            className="px-5 py-2.5 rounded-full bg-zinc-950 text-white text-xs font-bold cursor-pointer"
          >
            Set First SMART Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {goals.map((goal) => {
            const activeCoach = coachMap[goal.id] || goal.smart || null;
            const isExpanded = expandedSmartId === goal.id && activeCoach;
            const isReflectOpen = openReflectId === goal.id;
            const pendingMilestones = goal.milestones.filter((m) => !m.completed);
            const draft = reflectDrafts[goal.id] || {
              unachieved: goal.reflection?.unachieved || '',
              adjustment: goal.reflection?.adjustment || '',
            };

            return (
              <div key={goal.id} className="glass-card rounded-[30px] p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="px-3 py-1 rounded-full text-[11px] font-bold text-zinc-900"
                        style={{ backgroundColor: `${goal.color}33` }}
                      >
                        {goal.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
                        <Calendar className="w-3.5 h-3.5" />
                        Target: {goal.target_date}
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold text-zinc-900">{goal.title}</h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteGoal(goal.id)}
                    aria-label="Delete goal"
                    className="w-9 h-9 rounded-full bg-white/85 hover:bg-rose-100 text-zinc-400 hover:text-rose-600 flex items-center justify-center transition cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {goal.description && (
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                    {goal.description}
                  </p>
                )}

                {/* Animated Mountain Climb Progress */}
                <MountainClimb
                  goalTitle={goal.title}
                  progress={goal.progress}
                  milestones={goal.milestones}
                  accentColor={goal.color}
                />

                {/* Milestones Checklist */}
                <div className="space-y-2 pt-1">
                  {goal.milestones.map((ms) => (
                    <button
                      key={ms.id}
                      type="button"
                      onClick={() => onToggleMilestone(goal.id, ms.id, !ms.completed)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/85 hover:bg-white text-left transition cursor-pointer"
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition ${
                          ms.completed
                            ? 'bg-zinc-950 border-zinc-950 text-[#C7E869]'
                            : 'border-zinc-300 bg-white'
                        }`}
                      >
                        {ms.completed && <Check className="w-3 h-3" />}
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-medium ${
                          ms.completed ? 'line-through text-zinc-400' : 'text-zinc-800'
                        }`}
                      >
                        {ms.title}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Inline Add Milestone */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={draftMilestones[goal.id] || ''}
                    onChange={(e) =>
                      setDraftMilestones((prev) => ({ ...prev, [goal.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddMs(goal.id);
                      }
                    }}
                    placeholder="Add milestone step..."
                    className="flex-1 px-4 py-2 rounded-full bg-white/90 border border-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddMs(goal.id)}
                    className="px-4 py-2 rounded-full bg-zinc-950 text-white text-xs font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {/* Action Buttons: SMART AI & Masa Refleksi */}
                <div className="pt-2 border-t border-zinc-900/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleRequestCoach(goal)}
                    disabled={loadingCoachId === goal.id}
                    className="py-2.5 px-4 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#C7E869]" />
                    {loadingCoachId === goal.id
                      ? 'Menganalisis...'
                      : isExpanded
                        ? 'Tutup SMART AI'
                        : '✨ Arahan SMART AI'}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleReflectionPanel(goal)}
                    className={`py-2.5 px-4 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border ${
                      isReflectOpen
                        ? 'bg-[#C7E869] border-[#C7E869] text-zinc-950'
                        : 'bg-white/90 hover:bg-white border-white text-zinc-800'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {isReflectOpen ? 'Tutup Refleksi' : 'Masa Refleksi & Plan'}
                  </button>
                </div>

                {/* Masa Refleksi Panel */}
                {isReflectOpen && (
                  <div className="rounded-[24px] bg-white/90 border border-white p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs sm:text-sm font-extrabold text-zinc-900">
                        Masa Refleksi &amp; Penyesuaian Plan
                      </h3>
                      {savedReflectId === goal.id && (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          Tersimpan
                        </span>
                      )}
                    </div>

                    {/* Auto-summary of unachieved milestones */}
                    {pendingMilestones.length > 0 ? (
                      <div className="rounded-2xl bg-amber-50/90 border border-amber-200/70 p-3 space-y-1.5">
                        <p className="text-[11px] font-bold text-amber-800">
                          Tahap yang belum tercapai ({pendingMilestones.length}):
                        </p>
                        <ul className="space-y-1 text-[11px] text-amber-900">
                          {pendingMilestones.map((pm) => (
                            <li key={pm.id} className="flex items-start gap-1.5">
                              <span>•</span>
                              <span>{pm.title}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-[11px] font-bold text-emerald-800">
                        Semua milestone sudah tercapai! Catat pembelajaran utama Anda di bawah.
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                        Apa yang belum tercapai &amp; kendalanya?
                      </label>
                      <textarea
                        rows={2}
                        value={draft.unachieved}
                        onChange={(e) =>
                          setReflectDrafts((prev) => ({
                            ...prev,
                            [goal.id]: { ...draft, unachieved: e.target.value },
                          }))
                        }
                        placeholder="Misal: Minggu ini masih kurang konsisten latihan sore karena lelah..."
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-zinc-200 text-xs text-zinc-800 resize-none focus:outline-none focus:ring-2 focus:ring-zinc-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                        Apa yang harus diubah dari plan-nya?
                      </label>
                      <textarea
                        rows={2}
                        value={draft.adjustment}
                        onChange={(e) =>
                          setReflectDrafts((prev) => ({
                            ...prev,
                            [goal.id]: { ...draft, adjustment: e.target.value },
                          }))
                        }
                        placeholder="Misal: Pindahkan sesi latihan ke pagi jam 08:30 dan pecah tugas jadi 25 menit..."
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-zinc-200 text-xs text-zinc-800 resize-none focus:outline-none focus:ring-2 focus:ring-zinc-900"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={savingReflectId === goal.id}
                      onClick={() => handleSaveReflect(goal.id)}
                      className="w-full py-2.5 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                    >
                      <Save className="w-3.5 h-3.5 text-[#C7E869]" />
                      {savingReflectId === goal.id ? 'Menyimpan...' : 'Simpan Refleksi & Perubahan Plan'}
                    </button>
                  </div>
                )}

                {/* SMART AI Panel */}
                {isExpanded && activeCoach && (
                  <div className="rounded-[24px] bg-zinc-950 text-white p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#C7E869]">Evaluasi SMART AI</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white font-bold">
                        {activeCoach.score}/5
                      </span>
                    </div>

                    <div className="space-y-2">
                      {activeCoach.criteria.map((c) => (
                        <div key={c.key} className="flex items-start gap-2 text-xs">
                          {c.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#C7E869] shrink-0 mt-0.5" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <span className="font-bold">{c.name}: </span>
                            <span className="text-zinc-300">{c.feedback}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-white/10 space-y-2">
                      <p className="text-[11px] font-bold text-[#C7E869]">
                        Langkah Aksi Harian (Klik untuk jadwalkan ke hari ini):
                      </p>
                      {activeCoach.suggestedTasks.map((st) => {
                        const key = `${goal.id}:${st.title}`;
                        const added = addedTaskKey === key;
                        return (
                          <div
                            key={st.title}
                            className="rounded-2xl bg-white/8 p-3 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white truncate">{st.title}</p>
                              <p className="text-[11px] text-zinc-400 truncate">
                                {st.start_time} - {st.end_time} · {st.category}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleAddSuggestedTask(goal.id, st)}
                              className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
                                added
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-[#C7E869] hover:bg-[#bce057] text-zinc-900'
                              }`}
                            >
                              <PlusCircle className="w-3 h-3" />
                              {added ? 'Ditambah!' : 'Jadwalkan'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
