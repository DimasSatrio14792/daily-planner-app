import { Flag, Mountain, Sparkles } from 'lucide-react';
import { GoalMilestone } from '../types';

interface MountainClimbProps {
  goalTitle: string;
  progress: number;
  milestones: GoalMilestone[];
  accentColor: string;
}

const WAYPOINTS = [
  { x: 36, y: 146 },
  { x: 112, y: 118 },
  { x: 188, y: 92 },
  { x: 266, y: 62 },
  { x: 356, y: 26 },
];

function interpolateTrailPoint(pct: number): { x: number; y: number } {
  const clamped = Math.max(0, Math.min(100, pct));
  if (clamped === 0) return WAYPOINTS[0];
  if (clamped === 100) return WAYPOINTS[WAYPOINTS.length - 1];

  const segments = WAYPOINTS.length - 1;
  const scaled = (clamped / 100) * segments;
  const idx = Math.min(segments - 1, Math.floor(scaled));
  const t = scaled - idx;

  const p0 = WAYPOINTS[idx];
  const p1 = WAYPOINTS[idx + 1];
  return {
    x: p0.x + (p1.x - p0.x) * t,
    y: p0.y + (p1.y - p0.y) * t,
  };
}

export function MountainClimb({
  goalTitle,
  progress,
  milestones,
  accentColor,
}: MountainClimbProps) {
  const totalMs = milestones.length;
  const doneMs = milestones.filter((m) => m.completed).length;
  const climber = interpolateTrailPoint(progress);
  const reachedSummit = progress >= 100;

  const stageLabel = reachedSummit
    ? 'Puncak Tercapai!'
    : progress === 0
      ? 'Base Camp (Mulai Pendakian)'
      : `Tahap ${doneMs}/${totalMs} Menuju Puncak`;

  // Build completed polyline points up to climber
  const segments = WAYPOINTS.length - 1;
  const scaled = (Math.max(0, Math.min(100, progress)) / 100) * segments;
  const completedPoints: string[] = [`${WAYPOINTS[0].x},${WAYPOINTS[0].y}`];
  for (let i = 1; i <= Math.floor(scaled); i++) {
    completedPoints.push(`${WAYPOINTS[i].x},${WAYPOINTS[i].y}`);
  }
  completedPoints.push(`${climber.x.toFixed(1)},${climber.y.toFixed(1)}`);

  return (
    <div className="rounded-[24px] bg-zinc-950 text-white p-4 space-y-2.5 overflow-hidden relative">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-full bg-white/10 text-[#C7E869] flex items-center justify-center shrink-0">
            <Mountain className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#C7E869] truncate">{stageLabel}</p>
            <p className="text-[10px] text-zinc-400 truncate">Puncak: {goalTitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {reachedSummit && <Sparkles className="w-4 h-4 text-[#C7E869] animate-pulse" />}
          <span className="px-3 py-1 rounded-full bg-[#C7E869] text-zinc-950 text-xs font-extrabold">
            {progress}%
          </span>
        </div>
      </div>

      {/* Interactive SVG Mountain & Climber */}
      <div className="relative w-full aspect-[420/165] select-none">
        <svg viewBox="0 0 420 165" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`sky-${accentColor.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b2e" />
              <stop offset="100%" stopColor="#141417" />
            </linearGradient>
          </defs>

          {/* Subtle Sky Backdrop */}
          <rect
            x="0"
            y="0"
            width="420"
            height="165"
            rx="16"
            fill={`url(#sky-${accentColor.replace('#', '')})`}
          />

          {/* Stars */}
          <circle cx="52" cy="24" r="1.3" fill="rgba(255,255,255,0.45)" />
          <circle cx="135" cy="18" r="1.1" fill="rgba(255,255,255,0.35)" />
          <circle cx="225" cy="26" r="1.4" fill="rgba(255,255,255,0.5)" />
          <circle cx="290" cy="16" r="1" fill="rgba(255,255,255,0.35)" />

          {/* Back Mountain Silhouette */}
          <path
            d="M0 165 L95 82 L175 128 L272 52 L356 26 L420 112 L420 165 Z"
            fill="rgba(139, 92, 246, 0.16)"
          />

          {/* Main Mountain Slope */}
          <path
            d="M0 165 L36 146 L112 118 L188 92 L266 62 L356 26 L420 138 L420 165 Z"
            fill="#27272d"
          />

          {/* Snow / Summit Highlight */}
          <path
            d="M322 40 L356 26 L382 70 L358 58 L340 66 Z"
            fill={reachedSummit ? '#C7E869' : 'rgba(255,255,255,0.18)'}
            className="transition-colors duration-500"
          />

          {/* Base Dashed Trail */}
          <polyline
            points={WAYPOINTS.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="3"
            strokeDasharray="5 5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Completed Glowing Trail */}
          <polyline
            points={completedPoints.join(' ')}
            fill="none"
            stroke="#C7E869"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-all duration-700"
          />

          {/* Milestone Camp Dots */}
          {milestones.map((ms, idx) => {
            const pct = totalMs > 0 ? ((idx + 1) / totalMs) * 100 : 100;
            const pt = interpolateTrailPoint(pct);
            return (
              <g key={ms.id}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={ms.completed ? 5.5 : 4.5}
                  fill={ms.completed ? '#C7E869' : '#18181b'}
                  stroke={ms.completed ? '#ffffff' : 'rgba(255,255,255,0.45)'}
                  strokeWidth="2"
                  className="transition-all duration-500"
                />
              </g>
            );
          })}

          {/* Summit Flag */}
          <g transform="translate(356, 26)">
            <line x1="0" y1="0" x2="0" y2="-20" stroke="#ffffff" strokeWidth="2" />
            <path
              d="M0 -20 L16 -15 L0 -10 Z"
              fill={reachedSummit ? '#C7E869' : '#8B5CF6'}
              className="transition-colors duration-500"
            />
          </g>
        </svg>

        {/* Animated Climber Avatar */}
        <div
          style={{
            left: `${(climber.x / 420) * 100}%`,
            top: `${(climber.y / 165) * 100}%`,
          }}
          className="absolute -translate-x-1/2 -translate-y-[85%] transition-all duration-700 ease-out pointer-events-none"
        >
          <div
            className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shadow-lg border-2 border-white text-[11px] sm:text-xs font-extrabold ${
              reachedSummit
                ? 'bg-[#C7E869] text-zinc-950 scale-110 animate-bounce'
                : 'bg-violet-600 text-white'
            }`}
            title={`Progress ${progress}%`}
          >
            {reachedSummit ? <Flag className="w-3.5 h-3.5" /> : '🧗'}
          </div>
        </div>
      </div>
    </div>
  );
}
