import React, { useEffect, useState } from 'react';
import { X, Check, Calendar, Clock, Folder, Plus, Video } from 'lucide-react';
import { Project, Task, TaskCategory, TaskPriority, TaskStatus } from '../types';
import { todayISO } from '../lib/date';

interface TaskModalProps {
  open: boolean;
  initialTask?: Task | null;
  defaultDate?: string;
  defaultProjectId?: string | null;
  projects: Project[];
  onClose: () => void;
  onSave: (payload: {
    title: string;
    description: string;
    due_date: string;
    start_time: string;
    end_time: string;
    priority: TaskPriority;
    status: TaskStatus;
    category: TaskCategory;
    project_id: string | null;
    tags: string[];
    meeting_url: string;
  }) => Promise<void>;
}

export function TaskModal({
  open,
  initialTask,
  defaultDate,
  defaultProjectId,
  projects,
  onClose,
  onSave,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(defaultDate || todayISO());
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [category, setCategory] = useState<TaskCategory>('Work');
  const [projectId, setProjectId] = useState<string>('');
  const [tags, setTags] = useState<string[]>(['Design', 'Work']);
  const [newTag, setNewTag] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [meetingUrl, setMeetingUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setDueDate(initialTask.due_date);
      setStartTime(initialTask.start_time);
      setEndTime(initialTask.end_time);
      setPriority(initialTask.priority);
      setStatus(initialTask.status);
      setCategory(initialTask.category);
      setProjectId(initialTask.project_id || '');
      setTags(initialTask.tags || []);
      setMeetingUrl(initialTask.meeting_url || '');
    } else {
      setTitle('');
      setDescription('');
      setDueDate(defaultDate || todayISO());
      setStartTime('10:00');
      setEndTime('11:00');
      setPriority('medium');
      setStatus('todo');
      setCategory('Work');
      setProjectId(defaultProjectId ?? projects[0]?.id ?? '');
      setTags(['Design', 'UI/UX', 'Work']);
      setMeetingUrl('');
    }
    setError('');
    setShowTagInput(false);
    setNewTag('');
  }, [open, initialTask, defaultDate, defaultProjectId, projects]);

  if (!open) return null;

  function addTag() {
    const clean = newTag.trim();
    if (clean && !tags.includes(clean) && tags.length < 10) {
      setTags([...tags, clean]);
    }
    setNewTag('');
    setShowTagInput(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        due_date: dueDate,
        start_time: startTime,
        end_time: endTime,
        priority,
        status,
        category,
        project_id: projectId || null,
        tags,
        meeting_url: meetingUrl.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save task');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/45 backdrop-blur-sm p-3 sm:p-4">
      <div className="min-h-full flex items-center justify-center">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-lg rounded-[34px] mesh-bg p-5 sm:p-7 shadow-2xl border border-white/85 my-2"
        >
        {/* Top Header matching reference */}
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full bg-white/95 hover:bg-white flex items-center justify-center text-zinc-800 shadow-sm transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-bold text-zinc-900">
            {initialTask ? 'Edit Task' : 'Add New Task'}
          </h2>
          <button
            type="submit"
            disabled={saving}
            className="w-11 h-11 rounded-full bg-white/95 hover:bg-zinc-900 hover:text-white flex items-center justify-center text-zinc-800 shadow-sm transition cursor-pointer"
          >
            <Check className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 px-4 py-2.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {/* Task Title */}
          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Task Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Finish landing page design"
              className="w-full px-5 py-3.5 rounded-full bg-white/95 border border-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 shadow-xs"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Design the new landing page for the product launch."
              className="w-full px-5 py-3.5 rounded-[22px] bg-white/95 border border-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 shadow-xs resize-none"
            />
          </div>

          {/* Due Date & Time */}
          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Due Date & Time</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="relative">
                <Calendar className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full pl-10 pr-3 py-3 rounded-full bg-white/95 border border-white text-xs sm:text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
              <div className="relative">
                <Clock className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full pl-10 pr-3 py-3 rounded-full bg-white/95 border border-white text-xs sm:text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
              <div className="relative">
                <Clock className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full pl-10 pr-3 py-3 rounded-full bg-white/95 border border-white text-xs sm:text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Priority</label>
            <div className="grid grid-cols-3 gap-2.5">
              {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => {
                const active = priority === p;
                const styles = {
                  low: active
                    ? 'bg-emerald-200/90 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/30'
                    : 'bg-emerald-100/70 border-emerald-300/60 text-emerald-800 hover:bg-emerald-100',
                  medium: active
                    ? 'bg-amber-200/90 border-amber-500 text-amber-900 ring-2 ring-amber-500/30'
                    : 'bg-amber-100/70 border-amber-300/60 text-amber-800 hover:bg-amber-100',
                  high: active
                    ? 'bg-rose-200/90 border-rose-500 text-rose-900 ring-2 ring-rose-500/30'
                    : 'bg-rose-100/70 border-rose-300/60 text-rose-800 hover:bg-rose-100',
                }[p];
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`py-2.5 rounded-full border text-sm font-semibold capitalize transition cursor-pointer ${styles}`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category & Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full px-4 py-3 rounded-full bg-white/95 border border-white text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              >
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Health">Health</option>
                <option value="Learning">Learning</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full px-4 py-3 rounded-full bg-white/95 border border-white text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="in_review">In Review</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>

          {/* Project */}
          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Project</label>
            <div className="relative">
              <Folder className="w-4 h-4 text-violet-600 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-full bg-white/95 border border-white text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              >
                <option value="">No Project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Meeting Link (optional) */}
          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Meeting Link (Optional)</label>
            <div className="relative">
              <Video className="w-4 h-4 text-blue-600 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="url"
                value={meetingUrl}
                onChange={(e) => setMeetingUrl(e.target.value)}
                placeholder="https://meet.google.com/..."
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white/95 border border-white text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Tags</label>
            <div className="flex flex-wrap items-center gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-violet-200/80 border border-violet-300 text-violet-800 text-xs font-semibold"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => setTags(tags.filter((t) => t !== tag))}
                    className="hover:text-violet-950 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
              {showTagInput ? (
                <div className="inline-flex items-center gap-1">
                  <input
                    type="text"
                    autoFocus
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="Tag..."
                    className="w-24 px-3 py-1.5 rounded-full bg-white text-xs border border-zinc-300 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-2.5 py-1.5 rounded-full bg-zinc-900 text-white text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowTagInput(true)}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white border border-zinc-200 text-zinc-700 text-xs font-semibold transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Full-width dark CTA button */}
        <button
          type="submit"
          disabled={saving}
          className="mt-6 w-full py-4 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-sm shadow-xl transition disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Saving...' : initialTask ? 'Save Changes' : 'Create Task'}
        </button>
        </form>
      </div>
    </div>
  );
}
