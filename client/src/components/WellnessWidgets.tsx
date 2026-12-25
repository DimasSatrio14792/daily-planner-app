import { useEffect, useState } from 'react';
import { Droplets, Moon, Wind, Trees, Plus, Minus, Play, Pause, RotateCcw } from 'lucide-react';

interface WaterTrackerProps {
  glasses: number;
  goal: number;
  onChange: (nextGlasses: number) => void;
}

export function WaterTrackerCard({ glasses, goal, onChange }: WaterTrackerProps) {
  const pct = Math.min(100, Math.round((glasses / Math.max(1, goal)) * 100));

  return (
    <div className="glass-card rounded-[28px] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center">
            <Droplets className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-zinc-900">Drink Water</h3>
            <p className="text-[11px] text-zinc-500">
              {glasses} of {goal} glasses ({pct}%)
            </p>
          </div>
        </div>
      </div>

      {/* Animated Water Glass SVG */}
      <div className="flex items-center justify-center py-1">
        <div className="relative w-24 h-28">
          <svg viewBox="0 0 100 120" className="w-full h-full">
            <defs>
              <clipPath id="glass-clip">
                <path d="M16 12 L84 12 L76 108 Q75 114 68 114 L32 114 Q25 114 24 108 Z" />
              </clipPath>
            </defs>

            {/* Water fill */}
            <g clipPath="url(#glass-clip)">
              <rect
                x="10"
                y={114 - (pct / 100) * 96}
                width="80"
                height={(pct / 100) * 96 + 10}
                fill="#60A5FA"
                opacity="0.85"
                className="transition-all duration-500"
              />
              {/* Ice cubes when water > 0 */}
              {glasses > 0 && (
                <>
                  <rect
                    x="32"
                    y={Math.max(24, 114 - (pct / 100) * 96 + 4)}
                    width="14"
                    height="14"
                    rx="3"
                    fill="rgba(255,255,255,0.65)"
                    transform="rotate(-8 39 40)"
                  />
                  <rect
                    x="53"
                    y={Math.max(26, 114 - (pct / 100) * 96 + 7)}
                    width="14"
                    height="14"
                    rx="3"
                    fill="rgba(255,255,255,0.55)"
                    transform="rotate(12 60 44)"
                  />
                </>
              )}
            </g>

            {/* Glass outline */}
            <path
              d="M16 12 L84 12 L76 108 Q75 114 68 114 L32 114 Q25 114 24 108 Z"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, glasses - 1))}
          aria-label="Remove glass"
          className="w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-white flex items-center justify-center text-zinc-700 cursor-pointer shrink-0"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onChange(Math.min(20, glasses + 1))}
          className="flex-1 py-2.5 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#C7E869]" />
          Pour a glass
        </button>
      </div>
    </div>
  );
}

interface SleepEnergyCardProps {
  sleepHours: number;
  energyLevel: number;
  onChangeSleep: (hours: number) => void;
  onChangeEnergy: (energy: number) => void;
}

export function SleepEnergyCard({
  sleepHours,
  energyLevel,
  onChangeSleep,
  onChangeEnergy,
}: SleepEnergyCardProps) {
  const sleepLabel =
    sleepHours >= 7.5 ? 'Well rested' : sleepHours >= 6 ? 'Okay' : 'Need rest';

  return (
    <div className="dark-card rounded-[28px] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-2xl bg-indigo-500/25 text-indigo-200 flex items-center justify-center">
            <Moon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">Sleep &amp; Energy</h3>
            <p className="text-[11px] text-zinc-400">{sleepLabel}</p>
          </div>
        </div>
        <span className="text-lg font-extrabold text-[#C7E869]">{sleepHours}h</span>
      </div>

      {/* Sleep slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-[11px] text-zinc-300">
          <span>Durasi Tidur</span>
          <span>{sleepHours} jam</span>
        </div>
        <input
          type="range"
          min={3}
          max={12}
          step={0.5}
          value={sleepHours}
          onChange={(e) => onChangeSleep(Number(e.target.value))}
          className="w-full accent-[#C7E869] cursor-pointer"
        />
      </div>

      {/* Energy slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-[11px] text-zinc-300">
          <span>Level Energi</span>
          <span className="font-bold text-white">{energyLevel}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={energyLevel}
          onChange={(e) => onChangeEnergy(Number(e.target.value))}
          className="w-full accent-violet-400 cursor-pointer"
        />
      </div>
    </div>
  );
}

export function BreatheCard() {
  const [minutes, setMinutes] = useState<1 | 3 | 5>(1);
  const [running, setRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return minutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, minutes]);

  const elapsed = minutes * 60 - secondsLeft;
  const cyclePos = elapsed % 12; // 4s in, 4s hold, 4s out
  const phase = !running
    ? 'Ready'
    : cyclePos < 4
      ? 'Breathe in'
      : cyclePos < 8
        ? 'Hold'
        : 'Breathe out';

  const scaleClass = !running
    ? 'scale-95'
    : cyclePos < 4
      ? 'scale-110'
      : cyclePos < 8
        ? 'scale-110'
        : 'scale-90';

  const mm = Math.floor(secondsLeft / 60);
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="glass-card rounded-[28px] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Wind className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-extrabold text-zinc-900">Breathe</h3>
        </div>
        <span className="text-xs font-extrabold text-zinc-600">
          {mm}:{ss}
        </span>
      </div>

      {/* Breathing Circle */}
      <div className="flex items-center justify-center py-2">
        <div
          className={`w-28 h-28 rounded-full bg-gradient-to-br from-emerald-200/80 via-sky-200/80 to-violet-200/80 border-2 border-white shadow-inner flex items-center justify-center transition-transform duration-1000 ${scaleClass}`}
        >
          <span className="text-xs font-extrabold text-zinc-800">{phase}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1">
          {([1, 3, 5] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setRunning(false);
                setMinutes(m);
                setSecondsLeft(m * 60);
              }}
              className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                minutes === m
                  ? 'bg-zinc-950 text-[#C7E869]'
                  : 'bg-white/90 text-zinc-600'
              }`}
            >
              {m}m
            </button>
          ))}
        </div>

        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="px-3.5 py-1.5 rounded-full bg-zinc-950 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            {running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {running ? 'Pause' : 'Start'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(minutes * 60);
            }}
            aria-label="Reset breathing timer"
            className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-zinc-600 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function GrowthTreeCard({ xp }: { xp: number }) {
  const level = Math.floor(xp / 100) + 1;
  const currentLevelXp = xp % 100;
  const stageName =
    level >= 5 ? 'Blossom Forest' : level >= 3 ? 'Young Tree' : level >= 2 ? 'Sapling' : 'Sprout';

  return (
    <div className="glass-card rounded-[28px] p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-2xl bg-[#C7E869]/60 text-zinc-900 flex items-center justify-center">
            <Trees className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-zinc-900">{stageName}</h3>
            <p className="text-[11px] text-zinc-500">Level {level} · {xp} XP total</p>
          </div>
        </div>
      </div>

      {/* Growing Tree SVG */}
      <div className="flex justify-center py-1">
        <svg viewBox="0 0 120 90" className="w-28 h-20">
          <ellipse cx="60" cy="82" rx="34" ry="6" fill="#D1FAE5" />
          <path d="M57 80 L58 46 L62 46 L63 80 Z" fill="#78350F" />
          {level === 1 && (
            <>
              <ellipse cx="50" cy="48" rx="10" ry="6" fill="#4ADE80" transform="rotate(-20 50 48)" />
              <ellipse cx="70" cy="48" rx="10" ry="6" fill="#22C55E" transform="rotate(20 70 48)" />
            </>
          )}
          {level >= 2 && (
            <>
              <circle cx="60" cy="36" r="20" fill="#4ADE80" opacity="0.9" />
              <circle cx="46" cy="44" r="14" fill="#22C55E" opacity="0.85" />
              <circle cx="74" cy="44" r="14" fill="#86EFAC" opacity="0.9" />
              {level >= 4 && (
                <>
                  <circle cx="54" cy="30" r="3" fill="#F472B6" />
                  <circle cx="68" cy="38" r="3" fill="#F472B6" />
                  <circle cx="45" cy="42" r="2.5" fill="#FDE047" />
                </>
              )}
            </>
          )}
        </svg>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-bold text-zinc-600">
          <span>Progress ke Level {level + 1}</span>
          <span>{currentLevelXp}/100 XP</span>
        </div>
        <div className="h-2 rounded-full bg-zinc-200/80 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${currentLevelXp}%` }}
          />
        </div>
      </div>
    </div>
  );
}
