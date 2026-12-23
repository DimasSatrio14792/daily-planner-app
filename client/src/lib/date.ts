export function toISODate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
  });
}

export function formatTime12h(hhmm: string): { time: string; period: string } {
  const [hStr, mStr] = (hhmm || '09:00').split(':');
  const h = Number(hStr);
  const m = mStr || '00';
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { time: `${h12}:${m}`, period };
}

export function formatTimeRange(start: string, end: string): string {
  const s = formatTime12h(start);
  const e = formatTime12h(end);
  return `${s.time} ${s.period} - ${e.time} ${e.period}`;
}

export function getWeekDays(anchorISO: string): { iso: string; dayShort: string; dayNum: number }[] {
  const [y, m, d] = anchorISO.split('-').map(Number);
  const base = new Date(y, (m || 1) - 1, d || 1);
  const dayOfWeek = base.getDay(); // 0 Sun .. 6 Sat
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(base);
  monday.setDate(base.getDate() + mondayOffset);

  const result: { iso: string; dayShort: string; dayNum: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(monday);
    cur.setDate(monday.getDate() + i);
    result.push({
      iso: toISODate(cur),
      dayShort: cur.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: cur.getDate(),
    });
  }
  return result;
}

export function getTimeOfDayBucket(hhmm: string): 'Morning' | 'Afternoon' | 'Evening' {
  const hour = Number((hhmm || '09:00').split(':')[0]);
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
}
