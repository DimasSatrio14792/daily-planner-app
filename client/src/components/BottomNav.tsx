import {
  Home,
  FolderKanban,
  Calendar,
  Target,
  BookHeart,
  Briefcase,
  User as UserIcon,
} from 'lucide-react';

export type NavTab = 'home' | 'projects' | 'calendar' | 'goals' | 'diary' | 'career' | 'profile';

interface BottomNavProps {
  active: NavTab;
  onChange: (tab: NavTab) => void;
}

const ITEMS: { id: NavTab; label: string; Icon: typeof Home }[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'projects', label: 'Projects', Icon: FolderKanban },
  { id: 'calendar', label: 'Calendar', Icon: Calendar },
  { id: 'goals', label: 'Goals', Icon: Target },
  { id: 'diary', label: 'Diary', Icon: BookHeart },
  { id: 'career', label: 'Karir', Icon: Briefcase },
  { id: 'profile', label: 'Profile', Icon: UserIcon },
];

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <div className="fixed bottom-3 sm:bottom-4 left-0 right-0 z-40 flex justify-center px-3 pb-[env(safe-area-inset-bottom)] pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto max-w-[calc(100vw-1.5rem)] overflow-x-auto no-scrollbar bg-white/92 backdrop-blur-xl border border-white rounded-full p-1.5 shadow-[0_18px_40px_-10px_rgba(24,24,27,0.24)] flex items-center gap-0.5 sm:gap-1"
      >
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`shrink-0 flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-sm font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-zinc-950 text-white shadow-md'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/70'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#C7E869]' : ''}`} />
              <span className={isActive ? 'inline whitespace-nowrap' : 'hidden md:inline whitespace-nowrap'}>
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
