import { TaskPriority, TaskStatus } from '../types';

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; bg: string; text: string; dot: string }
> = {
  high: {
    label: 'High Priority',
    bg: 'bg-rose-50',
    text: 'text-rose-600',
    dot: 'bg-rose-500',
  },
  medium: {
    label: 'Medium Priority',
    bg: 'bg-amber-50',
    text: 'text-amber-600',
    dot: 'bg-amber-500',
  },
  low: {
    label: 'Low Priority',
    bg: 'bg-emerald-50',
    text: 'text-emerald-600',
    dot: 'bg-emerald-500',
  },
};

export const STATUS_META: Record<
  TaskStatus,
  { label: string; pillClass: string }
> = {
  todo: {
    label: 'To Do',
    pillClass: 'bg-zinc-100 text-zinc-700',
  },
  in_progress: {
    label: 'In Progress',
    pillClass: 'bg-violet-100 text-violet-700',
  },
  in_review: {
    label: 'In Review',
    pillClass: 'bg-amber-100 text-amber-700',
  },
  done: {
    label: 'Done',
    pillClass: 'bg-[#C7E869]/60 text-zinc-900',
  },
};

export const STATUS_ORDER: TaskStatus[] = ['todo', 'in_progress', 'in_review', 'done'];

export function nextTaskStatus(current: TaskStatus): TaskStatus {
  const idx = STATUS_ORDER.indexOf(current);
  return STATUS_ORDER[(idx + 1) % STATUS_ORDER.length];
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getInitials(name: string): string {
  const parts = (name || 'U').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
