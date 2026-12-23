import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Sun,
  Sunset,
  Moon,
  Video,
  Briefcase,
  User as UserIcon,
  Heart,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { Task, TaskCategory, TaskStatus } from '../types';
import {
  formatReadableDate,
  formatTime12h,
  formatTimeRange,
  getTimeOfDayBucket,
  getWeekDays,
  todayISO,
} from '../lib/date';
import { isSafeHttpUrl, nextTaskStatus, STATUS_META } from '../lib/taskMeta';

interface SchedulePageProps {
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  tasks: Task[];
  onBackHome: () => void;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
}

const CATEGORIES: { id: 'All' | TaskCategory; label: string; Icon: typeof Sparkles }[] = [
  { id: 'All', label: 'All', Icon: Sparkles },
  { id: 'Work', label: 'Work', Icon: Briefcase },
  { id: 'Personal', label: 'Personal', Icon: UserIcon },
  { id: 'Health', label: 'Health', Icon: Heart },
  { id: 'Learning', label: 'Learning', Icon: BookOpen },
];

export function SchedulePage({
  selectedDate,
  onSelectDate,
  tasks,
  onBackHome,
  onAddTask,
  onEditTask,
  onUpdateTaskStatus,
}: SchedulePageProps) {
  const [category, setCategory] = useState<'All' | TaskCategory>('All');
  const [showDatePicker, setShowDatePicker] = useState(false);

  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate]);
  const today = todayISO();

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((t) => t.due_date === selectedDate)
      .filter((t) => category === 'All' || t.category === category)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  }, [tasks, selectedDate, category]);

  const buckets = useMemo(() => {
    const groups: {
      key: 'Morning' | 'Afternoon' | 'Evening';
      Icon: typeof Sun;
      items: Task[];
    }[] = [
      { key: 'Morning', Icon: Sun, items: [] },
      { key: 'Afternoon', Icon: Sunset, items: [] },
      { key: 'Evening', Icon: Moon, items: [] },
    ];
    for (const t of filteredTasks) {
      const b = getTimeOfDayBucket(t.start_time);
      groups.find((g) => g.key === b)?.items.push(t);
    }
    return groups;
  }, [filteredTasks]);

  return (
    <div className="space-y-6 pb-28">
      {/* Top Bar matching reference screen 2 */}
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          aria-label="Back to Home"
          className="w-11 h-11 rounded-full bg-white/90 hover:bg-white flex items-center justify-center text-zinc-800 shadow-sm border border-white transition cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <span className="text-sm sm:text-base font-semibold text-zinc-800">
          {formatReadableDate(selectedDate)}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAddTask}
            aria-label="Add task"
            className="w-11 h-11 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white flex items-center justify-center shadow-lg transition cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(today)}
            className="px-3.5 h-11 rounded-full bg-white/90 hover:bg-white text-xs font-bold text-zinc-800 shadow-sm border border-white transition cursor-pointer"
          >
            Today
          </button>
        </div>
      </header>

      {/* Title & Calendar Button */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Timeline</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">
            Task Schedule
          </h1>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowDatePicker((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/95 hover:bg-white border border-white shadow-sm text-xs sm:text-sm font-semibold text-zinc-800 cursor-pointer"
          >
            <CalendarIcon className="w-4 h-4 text-zinc-700" />
            Calendar
          </button>
          {showDatePicker && (
            <div className="absolute right-0 mt-2 p-3 rounded-2xl bg-white shadow-xl border border-zinc-100 z-30">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) onSelectDate(e.target.value);
                  setShowDatePicker(false);
                }}
                className="text-sm px-3 py-1.5 rounded-xl border border-zinc-200 focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* Weekly Date Strip */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {weekDays.map((d) => {
          const active = d.iso === selectedDate;
          return (
            <button
              key={d.iso}
              type="button"
              onClick={() => onSelectDate(d.iso)}
              className={`py-2.5 sm:py-3 rounded-[18px] sm:rounded-[24px] flex flex-col items-center justify-center gap-0.5 sm:gap-1 transition cursor-pointer ${
                active
                  ? 'bg-zinc-950 text-white shadow-lg'
                  : 'bg-white/85 hover:bg-white text-zinc-700 border border-white'
              }`}
            >
              <span className={`text-[10px] sm:text-[11px] font-medium ${active ? 'text-zinc-300' : 'text-zinc-500'}`}>
                {d.dayShort}
              </span>
              <span className="text-xs sm:text-base font-extrabold">{d.dayNum}</span>
            </button>
          );
        })}
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map(({ id, label, Icon }) => {
          const active = category === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setCategory(id)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition cursor-pointer ${
                active
                  ? 'bg-zinc-950 text-white shadow-md'
                  : 'bg-white/90 hover:bg-white text-zinc-700 border border-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Timeline */}
      {filteredTasks.length === 0 ? (
        <div className="glass-card rounded-[28px] p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-zinc-700">
            No scheduled tasks for {formatReadableDate(selectedDate)}.
          </p>
          <button
            type="button"
            onClick={onAddTask}
            className="px-5 py-2.5 rounded-full bg-zinc-950 text-white text-xs sm:text-sm font-bold cursor-pointer"
          >
            + Schedule a Task
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {buckets
            .filter((b) => b.items.length > 0)
            .map(({ key, Icon, items }) => (
              <section key={key} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-zinc-800">
                    <Icon className="w-4 h-4 text-zinc-600" />
                    {key}
                  </div>
                  {selectedDate === today && (
                    <span className="text-xs font-semibold text-zinc-500">Today</span>
                  )}
                </div>

                <div className="space-y-3">
                  {items.map((task) => {
                    const start12 = formatTime12h(task.start_time);
                    const sMeta = STATUS_META[task.status];
                    const hasMeet = isSafeHttpUrl(task.meeting_url);

                    return (
                      <div
                        key={task.id}
                        className="bg-white/92 backdrop-blur-md rounded-[22px] sm:rounded-[26px] p-3.5 sm:p-5 border border-white shadow-sm flex items-stretch gap-2.5 sm:gap-4"
                      >
                        {/* Left Time Track */}
                        <div className="w-11 sm:w-14 shrink-0 flex flex-col items-center">
                          <div className="text-center">
                            <p className="text-sm font-extrabold text-zinc-900 leading-tight">
                              {start12.time}
                            </p>
                            <p className="text-[10px] font-semibold text-zinc-500">
                              {start12.period}
                            </p>
                          </div>
                          <div className="flex-1 w-px bg-zinc-200 my-2 relative">
                            <span className="w-2 h-2 rounded-full bg-zinc-900 absolute -bottom-0.5 -left-[3.5px]" />
                          </div>
                        </div>

                        {/* Middle Content */}
                        <div
                          onClick={() => onEditTask(task)}
                          className="flex-1 min-w-0 cursor-pointer space-y-1.5"
                        >
                          <h3
                            className={`font-bold text-sm sm:text-base ${
                              task.status === 'done'
                                ? 'line-through text-zinc-400'
                                : 'text-zinc-900'
                            }`}
                          >
                            {task.title}
                          </h3>
                          {task.description && (
                            <p className="text-xs text-zinc-500 line-clamp-2">
                              {task.description}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-zinc-500 font-medium">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatTimeRange(task.start_time, task.end_time)}
                            </span>
                            {task.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 font-semibold"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Right Action Button: Blue Meet OR Status Pill */}
                        <div className="flex flex-col items-end justify-end shrink-0 gap-2">
                          {hasMeet && (
                            <a
                              href={task.meeting_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0066FF] hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition"
                            >
                              <Video className="w-3.5 h-3.5" />
                              Meet
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => onUpdateTaskStatus(task.id, nextTaskStatus(task.status))}
                            className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer transition ${sMeta.pillClass}`}
                          >
                            {sMeta.label}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
        </div>
      )}
    </div>
  );
}
