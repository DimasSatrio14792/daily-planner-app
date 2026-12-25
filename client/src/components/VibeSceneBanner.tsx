import { Sparkles, Sun, Waves, Flower2, Moon } from 'lucide-react';
import { SceneVibe } from '../types';

interface VibeSceneBannerProps {
  firstName: string;
  greeting: string;
  readableDate: string;
  completedCount: number;
  totalCount: number;
  xp: number;
  vibe: SceneVibe;
  onChangeVibe: (vibe: SceneVibe) => void;
}

function resolveVibe(vibe: SceneVibe): Exclude<SceneVibe, 'auto'> {
  if (vibe !== 'auto') return vibe;
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'meadow';
  if (h >= 11 && h < 16) return 'coral';
  if (h >= 16 && h < 19) return 'koi';
  return 'night';
}

const VIBE_CONFIG: Record<
  Exclude<SceneVibe, 'auto'>,
  {
    bgClass: string;
    textClass: string;
    subTextClass: string;
    unitLabel: string;
  }
> = {
  meadow: {
    bgClass: 'from-sky-200 via-amber-100 to-emerald-200',
    textClass: 'text-zinc-900',
    subTextClass: 'text-zinc-700',
    unitLabel: 'in bloom',
  },
  coral: {
    bgClass: 'from-cyan-900 via-sky-800 to-indigo-950',
    textClass: 'text-white',
    subTextClass: 'text-cyan-100/80',
    unitLabel: 'pearls',
  },
  koi: {
    bgClass: 'from-emerald-900 via-teal-800 to-emerald-950',
    textClass: 'text-white',
    subTextClass: 'text-emerald-100/85',
    unitLabel: 'lotuses',
  },
  night: {
    bgClass: 'from-indigo-950 via-slate-900 to-zinc-950',
    textClass: 'text-white',
    subTextClass: 'text-indigo-200/80',
    unitLabel: 'stars',
  },
};

export function VibeSceneBanner({
  firstName,
  greeting,
  readableDate,
  completedCount,
  totalCount,
  xp,
  vibe,
  onChangeVibe,
}: VibeSceneBannerProps) {
  const activeScene = resolveVibe(vibe);
  const cfg = VIBE_CONFIG[activeScene];

  const vibeButtons: { id: SceneVibe; label: string; Icon: typeof Sun }[] = [
    { id: 'auto', label: 'Auto', Icon: Sparkles },
    { id: 'meadow', label: 'Meadow', Icon: Sun },
    { id: 'coral', label: 'Coral', Icon: Waves },
    { id: 'koi', label: 'Koi', Icon: Flower2 },
    { id: 'night', label: 'Night', Icon: Moon },
  ];

  return (
    <section
      className={`relative overflow-hidden rounded-[28px] bg-gradient-to-br ${cfg.bgClass} p-5 sm:p-6 shadow-md border border-white/60`}
    >
      {/* Decorative SVG Scenery */}
      <svg
        viewBox="0 0 600 180"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
      >
        {activeScene === 'meadow' && (
          <>
            <circle cx="485" cy="44" r="24" fill="#FDE68A" opacity="0.9" />
            <path d="M0 140 Q150 95 310 132 T600 120 L600 180 L0 180 Z" fill="#86EFAC" opacity="0.55" />
            <path d="M0 155 Q200 118 410 148 T600 140 L600 180 L0 180 Z" fill="#4ADE80" opacity="0.45" />
            <circle cx="90" cy="148" r="5" fill="#F472B6" />
            <circle cx="155" cy="154" r="4" fill="#FACC15" />
            <circle cx="430" cy="146" r="5" fill="#A78BFA" />
          </>
        )}

        {activeScene === 'coral' && (
          <>
            <circle cx="110" cy="40" r="3" fill="rgba(255,255,255,0.4)" />
            <circle cx="130" cy="65" r="5" fill="rgba(255,255,255,0.3)" />
            <circle cx="490" cy="45" r="4" fill="rgba(255,255,255,0.35)" />
            <path d="M40 180 Q50 130 35 110 M45 145 Q65 130 70 115" stroke="#FB7185" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.6" />
            <path d="M520 180 Q510 125 530 105 M515 145 Q495 132 490 118" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.5" />
            <circle cx="460" cy="155" r="6" fill="#FDE047" opacity="0.8" />
          </>
        )}

        {activeScene === 'koi' && (
          <>
            <circle cx="120" cy="128" r="18" fill="#34D399" opacity="0.45" />
            <circle cx="470" cy="115" r="22" fill="#10B981" opacity="0.45" />
            <circle cx="470" cy="115" r="7" fill="#F472B6" opacity="0.85" />
            <ellipse cx="320" cy="135" rx="18" ry="7" fill="#FB923C" opacity="0.8" />
            <ellipse cx="280" cy="95" rx="14" ry="5" fill="#F8FAFC" opacity="0.7" />
          </>
        )}

        {activeScene === 'night' && (
          <>
            <circle cx="80" cy="34" r="1.8" fill="#FEF08A" />
            <circle cx="180" cy="24" r="1.4" fill="#FFFFFF" opacity="0.8" />
            <circle cx="290" cy="42" r="1.8" fill="#C7E869" />
            <circle cx="410" cy="22" r="1.5" fill="#FFFFFF" opacity="0.7" />
            <circle cx="520" cy="44" r="20" fill="#FEF9C3" opacity="0.9" />
            <circle cx="528" cy="40" r="18" fill="#0f172a" />
            <path d="M0 150 L140 110 L280 142 L430 105 L600 145 L600 180 L0 180 Z" fill="rgba(15,23,42,0.55)" />
          </>
        )}
      </svg>

      {/* Content Overlay */}
      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className={`text-xs font-semibold ${cfg.subTextClass}`}>{readableDate}</p>
            <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${cfg.textClass}`}>
              {greeting}, {firstName}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-950/85 text-[#C7E869] text-xs font-extrabold shadow-sm backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" />
              {xp} XP
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/90 text-zinc-900 text-xs font-extrabold shadow-sm">
              {completedCount}/{totalCount} {cfg.unitLabel}
            </span>
          </div>
        </div>

        {/* Vibe Picker */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {vibeButtons.map(({ id, label, Icon }) => {
            const active = vibe === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeVibe(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  active
                    ? 'bg-zinc-950 text-[#C7E869] shadow-sm'
                    : 'bg-white/80 hover:bg-white text-zinc-800 backdrop-blur-sm'
                }`}
              >
                <Icon className="w-3 h-3" />
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
