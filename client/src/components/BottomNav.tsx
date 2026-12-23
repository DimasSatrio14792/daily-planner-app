import { Home, FolderKanban, Calendar, Target, Briefcase, User as UserIcon } from 'lucide-react';

export type NavTab = 'home' | 'projects' | 'calendar' | 'goals' | 'career' | 'profile';

interface BottomNavProps {
  active: NavTab;
  onChange: (tab: NavTab) => void;
}

const ITEMS: { id: NavTab; label: string; Icon: typeof Home }[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'projects', label: 'Projects', Icon: FolderKanban },
  { id: 'calendar', label: 'Calendar', Icon: Calendar },
  { id: 'goals', label: 'Goals', Icon: Target },
  { id: 'career', label: 'Karir', Icon: Briefcase },
  { id: 'profile', label: 'Profile', Icon: UserIcon },
];

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <div className="fixed bottom-4 left-0 right-0 z-40 flex justify-center px-3 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto bg-white/90 backdrop-blur-xl border border-white rounded-full p-1.5 shadow-[0_18px_40px_-10px_rgba(24,24,27,0.22)] flex items-center gap-0.5 sm:gap-1.5"
      >
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-zinc-950 text-white shadow-md'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/70'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#C7E869]' : ''}`} />
              <span className={isActive ? 'inline' : 'hidden md:inline'}>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
