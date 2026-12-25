import { useEffect, useState } from 'react';
import {
  Plus,
  Bell,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Circle,
  Trash2,
  Sparkles,
  BookOpen,
  Save,
  Video,
  CheckSquare,
} from 'lucide-react';
import {
  DailyNote,
  PsychometricProfile,
  SceneVibe,
  Task,
  TaskStats,
  TaskStatus,
  User,
} from '../types';
import { formatReadableDate, formatTimeRange } from '../lib/date';
import {
  getInitials,
  isSafeHttpUrl,
  nextTaskStatus,
  PRIORITY_META,
  STATUS_META,
} from '../lib/taskMeta';
import { NavTab } from '../components/BottomNav';
import { VibeSceneBanner } from '../components/VibeSceneBanner';
import {
  BreatheCard,
  GrowthTreeCard,
  SleepEnergyCard,
  WaterTrackerCard,
} from '../components/WellnessWidgets';

interface DashboardPageProps {
  user: User;
  today: string;
  tasks: Task[];
  stats: TaskStats | null;
  dailyNote: DailyNote | null;
  insights: PsychometricProfile | null;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
  onSaveDailyNote: (note: Partial<Omit<DailyNote, 'date' | 'xp'>>) => Promise<void>;
  onNavigate: (tab: NavTab) => void;
}

const MOODS: { id: DailyNote['mood']; label: string }[] = [
  { id: 'focused', label: 'Focused' },
  { id: 'calm', label: 'Calm' },
  { id: 'energized', label: 'Energized' },
  { id: 'tired', label: 'Need Recharge' },
];

export function DashboardPage({
  user,
  today,
  tasks,
  stats,
  dailyNote,
  insights,
  onAddTask,
  onEditTask,
  onUpdateTaskStatus,
  onDeleteTask,
  onSaveDailyNote,
  onNavigate,
}: DashboardPageProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('todo');
  const [mood, setMood] = useState<DailyNote['mood']>('focused');
  const [intention, setIntention] = useState('');
  const [gratitude, setGratitude] = useState('');
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [sleepHours, setSleepHours] = useState(7.5);
  const [energyLevel, setEnergyLevel] = useState(70);
  const [sceneVibe, setSceneVibe] = useState<SceneVibe>('auto');
  const [savingNote, setSavingNote] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);

  useEffect(() => {
    if (dailyNote) {
      setMood(dailyNote.mood);
      setIntention(dailyNote.focus_intention || '');
      setGratitude(dailyNote.gratitude || '');
      setWaterGlasses(dailyNote.water_glasses ?? 0);
      setSleepHours(dailyNote.sleep_hours ?? 7.5);
      setEnergyLevel(dailyNote.energy_level ?? 70);
      setSceneVibe(dailyNote.scene_vibe ?? 'auto');
    }
  }, [dailyNote]);

  const total = stats?.total ?? tasks.length;
  const completed = stats?.completed ?? tasks.filter((t) => t.status === 'done').length;
  const pending = stats?.pending ?? total - completed;
  const percentage = stats?.percentage ?? (total > 0 ? Math.round((completed / total) * 100) : 0);

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percentage / 100) * circumference;

  const counts = {
    todo: stats?.todo ?? tasks.filter((t) => t.status === 'todo').length,
    in_progress: stats?.in_progress ?? tasks.filter((t) => t.status === 'in_progress').length,
    in_review: stats?.in_review ?? tasks.filter((t) => t.status === 'in_review').length,
    done: completed,
  };

  const visibleTasks =
    statusFilter === 'all' ? tasks : tasks.filter((t) => t.status === statusFilter);

  const greetingHour = new Date().getHours();
  const greeting =
    greetingHour < 12 ? 'Good Morning' : greetingHour < 17 ? 'Good Afternoon' : 'Good Evening';

  async function handleNoteSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavingNote(true);
    try {
      await onSaveDailyNote({
        mood,
        focus_intention: intention,
        gratitude,
      });
      setNoteSaved(true);
      setTimeout(() => setNoteSaved(false), 2000);
    } finally {
      setSavingNote(false);
    }
  }

  return (
    <div className="space-y-6 pb-28">
      {/* Top Bar matching reference */}
      <header className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-200 via-rose-200 to-violet-300 flex items-center justify-center font-extrabold text-zinc-900 text-sm shadow-sm border-2 border-white">
            {getInitials(user.name)}
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-500">{greeting}</p>
            <p className="text-sm sm:text-base font-bold text-zinc-900 group-hover:underline">
              {user.name}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onAddTask}
            aria-label="Add new task"
            className="w-11 h-11 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white flex items-center justify-center shadow-lg transition cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Personal insights"
            className="w-11 h-11 rounded-full bg-white/90 hover:bg-white text-zinc-800 flex items-center justify-center shadow-sm border border-white transition relative cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {insights?.data && (
              <span className="w-2.5 h-2.5 rounded-full bg-[#98C918] absolute top-2.5 right-2.5 ring-2 ring-white" />
            )}
          </button>
        </div>
      </header>

      {/* Dynamic Day-Changing Vibe Scene Banner */}
      <VibeSceneBanner
        firstName={user.name.split(' ')[0] || user.name}
        greeting={greeting}
        readableDate={formatReadableDate(today)}
        completedCount={completed}
        totalCount={total}
        xp={dailyNote?.xp ?? completed * 15}
        vibe={sceneVibe}
        onChangeVibe={(v) => {
          setSceneVibe(v);
          onSaveDailyNote({ scene_vibe: v }).catch(() => {});
        }}
      />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left / Main Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Dark Today's Progress Card (Exact reference style) */}
          <section className="dark-card rounded-[28px] p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white">Today’s Progress</h2>
              <span className="text-xs font-medium text-zinc-400">{today}</span>
            </div>

            <div className="flex items-center justify-between gap-6">
              {/* SVG Progress Circle */}
              <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="10"
                    fill="none"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke="#C7E869"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    fill="none"
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="absolute text-2xl font-extrabold text-white">{percentage}%</span>
              </div>

              {/* Metrics List */}
              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-zinc-300 text-xs sm:text-sm">
                    <span className="w-7 h-7 rounded-xl bg-white/10 flex items-center justify-center">
                      <CheckSquare className="w-3.5 h-3.5 text-zinc-200" />
                    </span>
                    <span>Total Task</span>
                  </div>
                  <span className="text-base font-bold text-white">{total}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-zinc-300 text-xs sm:text-sm">
                    <span className="w-7 h-7 rounded-xl bg-[#C7E869]/20 flex items-center justify-center">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#C7E869]" />
                    </span>
                    <span>Completed Task</span>
                  </div>
                  <span className="text-base font-bold text-[#C7E869]">{completed}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-zinc-300 text-xs sm:text-sm">
                    <span className="w-7 h-7 rounded-xl bg-white/10 flex items-center justify-center">
                      <Clock className="w-3.5 h-3.5 text-zinc-300" />
                    </span>
                    <span>Pending Task</span>
                  </div>
                  <span className="text-base font-bold text-zinc-200">{pending}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Today's Tasks Header + Status Pills */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-zinc-900">Today’s Tasks</h2>
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="text-xs sm:text-sm font-semibold text-zinc-600 hover:text-zinc-900 cursor-pointer"
              >
                View All ({tasks.length})
              </button>
            </div>

            {/* Status Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'todo', label: 'To Do', count: counts.todo },
                  { id: 'in_progress', label: 'In Progress', count: counts.in_progress },
                  { id: 'in_review', label: 'In Review', count: counts.in_review },
                  { id: 'done', label: 'Done', count: counts.done },
                ] as { id: TaskStatus; label: string; count: number }[]
              ).map((pill) => {
                const active = statusFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(active ? 'all' : pill.id)}
                    className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold transition cursor-pointer ${
                      active
                        ? 'bg-[#C7E869] text-zinc-900 shadow-sm'
                        : 'bg-white/90 hover:bg-white text-zinc-700 border border-white'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold ${
                        active ? 'bg-white text-zinc-900' : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {pill.count}
                    </span>
                    {pill.label}
                  </button>
                );
              })}
            </div>

            {/* Task List */}
            {visibleTasks.length === 0 ? (
              <div className="glass-card rounded-[26px] p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-zinc-700">
                  No tasks in this view for {today}.
                </p>
                <div className="flex justify-center gap-2">
                  {statusFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setStatusFilter('all')}
                      className="px-4 py-2 rounded-full bg-white text-xs font-semibold text-zinc-800 border border-zinc-200 cursor-pointer"
                    >
                      Show All Today
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onAddTask}
                    className="px-4 py-2 rounded-full bg-zinc-950 text-white text-xs font-semibold cursor-pointer"
                  >
                    + Add Task
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                {visibleTasks.map((task) => {
                  const pMeta = PRIORITY_META[task.priority];
                  const sMeta = STATUS_META[task.status];
                  const done = task.status === 'done';
                  return (
                    <div
                      key={task.id}
                      className="bg-white/92 backdrop-blur-md rounded-[26px] p-5 border border-white shadow-sm hover:shadow-md transition space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${pMeta.bg} ${pMeta.text}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${pMeta.dot}`} />
                            {pMeta.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateTaskStatus(task.id, nextTaskStatus(task.status))}
                            title="Click to advance status"
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${sMeta.pillClass}`}
                          >
                            {sMeta.label}
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateTaskStatus(task.id, done ? 'todo' : 'done')}
                            title={done ? 'Mark as To Do' : 'Mark as Done'}
                            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-[#C7E869] text-zinc-700 flex items-center justify-center transition cursor-pointer"
                          >
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                            ) : (
                              <Circle className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditTask(task)}
                            title="Edit task"
                            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-900 hover:text-white text-zinc-700 flex items-center justify-center transition cursor-pointer"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTask(task.id)}
                            title="Delete task"
                            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-rose-100 hover:text-rose-600 text-zinc-500 flex items-center justify-center transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h3
                          className={`font-bold text-base ${
                            done ? 'line-through text-zinc-400' : 'text-zinc-900'
                          }`}
                        >
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="text-xs sm:text-sm text-zinc-500 mt-1 line-clamp-2">
                            {task.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-3 text-xs text-zinc-500 font-medium">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            {formatTimeRange(task.start_time, task.end_time)}
                          </span>
                          {task.project_name && (
                            <span className="inline-flex items-center gap-1.5 text-zinc-700 font-semibold">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: task.project_color || '#8B5CF6' }}
                              />
                              {task.project_name}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          {isSafeHttpUrl(task.meeting_url) && (
                            <a
                              href={task.meeting_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0066FF] hover:bg-blue-700 text-white text-[11px] font-bold transition"
                            >
                              <Video className="w-3 h-3" />
                              Meet
                            </a>
                          )}
                          {task.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-0.5 rounded-full bg-violet-100/80 text-violet-700 text-[11px] font-semibold"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Hydration & Sleep/Energy Widgets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <WaterTrackerCard
              glasses={waterGlasses}
              goal={dailyNote?.water_goal ?? 8}
              onChange={(next) => {
                setWaterGlasses(next);
                onSaveDailyNote({ water_glasses: next }).catch(() => {});
              }}
            />
            <SleepEnergyCard
              sleepHours={sleepHours}
              energyLevel={energyLevel}
              onChangeSleep={(hrs) => {
                setSleepHours(hrs);
                onSaveDailyNote({ sleep_hours: hrs }).catch(() => {});
              }}
              onChangeEnergy={(en) => {
                setEnergyLevel(en);
                onSaveDailyNote({ energy_level: en }).catch(() => {});
              }}
            />
          </div>
        </div>

        {/* Right Column: Wellness, Breathe, Growth Tree, Blueprint & Daily Reflection */}
        <div className="lg:col-span-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
            <BreatheCard />
            <GrowthTreeCard xp={dailyNote?.xp ?? completed * 15} />
          </div>
          {insights?.data && (
            <section className="glass-card rounded-[28px] p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-2xl bg-zinc-900 text-[#C7E869] flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-zinc-900">Personal Blueprint</h3>
                    <p className="text-[11px] text-zinc-500">
                      RIASEC {insights.data.riasec.code} · {insights.data.workStyle.disc}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="px-3 py-1.5 rounded-full bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer"
                >
                  Detail
                </button>
              </div>

              <p className="text-xs text-zinc-600 leading-relaxed">{insights.data.summary}</p>

              <div className="grid grid-cols-3 gap-2 pt-1">
                {insights.data.riasec.top.map((item) => (
                  <div
                    key={item.key}
                    className="rounded-2xl bg-white/85 border border-white p-2.5 text-center"
                  >
                    <p className="text-[11px] font-bold text-violet-700">{item.label}</p>
                    <p className="text-lg font-extrabold text-zinc-900">{item.score}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Daily Reflection & Intention (Read/Write friendly) */}
          <form onSubmit={handleNoteSubmit} className="glass-card rounded-[28px] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-zinc-900">Daily Intention &amp; Mood</h3>
              <div className="flex items-center gap-2">
                {noteSaved && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    Saved
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('diary')}
                  className="text-xs font-bold text-violet-700 hover:underline cursor-pointer"
                >
                  Buka Buku Diary →
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMood(m.id)}
                  className={`px-3 py-2 rounded-full text-xs font-bold text-center transition cursor-pointer ${
                    mood === m.id
                      ? 'bg-zinc-950 text-[#C7E869]'
                      : 'bg-white/90 text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Focus Intention (Ringkasan Hari Ini)
              </label>
              <textarea
                rows={3}
                value={intention}
                onChange={(e) => setIntention(e.target.value)}
                placeholder="Write your main intention for today..."
                className="w-full px-4 py-3 rounded-[20px] bg-white/90 border border-white text-xs sm:text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Gratitude &amp; Reflection
              </label>
              <textarea
                rows={2}
                value={gratitude}
                onChange={(e) => setGratitude(e.target.value)}
                placeholder="One thing you appreciate today..."
                className="w-full px-4 py-3 rounded-[20px] bg-white/90 border border-white text-xs sm:text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingNote}
              className="w-full py-3 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4 text-[#C7E869]" />
              {savingNote ? 'Saving Note...' : 'Save Daily Note'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
