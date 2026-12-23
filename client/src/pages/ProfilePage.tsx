import { useState } from 'react';
import {
  Brain,
  Compass,
  BookOpen,
  ShieldCheck,
  Award,
  Sparkles,
  LogOut,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Save,
} from 'lucide-react';
import { PsychometricProfile, TaskCategory, TaskPriority, User } from '../types';
import { getInitials } from '../lib/taskMeta';

interface ProfilePageProps {
  user: User;
  insights: PsychometricProfile | null;
  today: string;
  onUpdateProfile: (data: {
    name?: string;
    email?: string;
    role_title?: string;
    new_password?: string;
  }) => Promise<void>;
  onApplyBlueprint: () => Promise<void>;
  onQuickAddRoutine: (routine: {
    title: string;
    description: string;
    start_time: string;
    end_time: string;
    priority: TaskPriority;
    category: TaskCategory;
    tags: string[];
  }) => Promise<void>;
  onLogout: () => Promise<void>;
}

export function ProfilePage({
  user,
  insights,
  today,
  onUpdateProfile,
  onApplyBlueprint,
  onQuickAddRoutine,
  onLogout,
}: ProfilePageProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [roleTitle, setRoleTitle] = useState(user.role_title);
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [saveError, setSaveError] = useState('');
  const [applying, setApplying] = useState(false);
  const [addedRoutine, setAddedRoutine] = useState<string | null>(null);

  async function handleSaveAccount(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setSaveError('');
    try {
      await onUpdateProfile({
        name: name.trim(),
        email: email.trim(),
        role_title: roleTitle.trim(),
        ...(newPassword.trim() ? { new_password: newPassword.trim() } : {}),
      });
      setNewPassword('');
      setSavedMsg('Profile updated');
      setTimeout(() => setSavedMsg(''), 2500);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  }

  async function handleApply() {
    setApplying(true);
    try {
      await onApplyBlueprint();
    } finally {
      setApplying(false);
    }
  }

  async function handleAddRoutine(r: NonNullable<PsychometricProfile['data']>['recommendedRoutines'][number]) {
    await onQuickAddRoutine(r);
    setAddedRoutine(r.title);
    setTimeout(() => setAddedRoutine(null), 2000);
  }

  const bp = insights?.data;

  return (
    <div className="space-y-6 pb-28">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-200 via-rose-200 to-violet-300 flex items-center justify-center font-extrabold text-xl text-zinc-900 border-2 border-white shadow-md">
            {getInitials(user.name)}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900">{user.name}</h1>
            <p className="text-xs sm:text-sm text-zinc-600">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/90 hover:bg-rose-50 text-rose-600 border border-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </header>

      {/* Account Settings Form */}
      <form onSubmit={handleSaveAccount} className="glass-card rounded-[28px] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-zinc-900">Account, ID &amp; Password</h2>
          {savedMsg && (
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
              {savedMsg}
            </span>
          )}
        </div>

        {saveError && (
          <div className="px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {saveError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-full bg-white/95 border border-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">Email / Login ID</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-full bg-white/95 border border-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">Headline / Role</label>
            <input
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-full bg-white/95 border border-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">
              New Password <span className="font-normal text-zinc-500">(optional, min 8 chars)</span>
            </label>
            <input
              type="password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Leave blank to keep current"
              className="w-full px-4 py-3 rounded-full bg-white/95 border border-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
        >
          <Save className="w-4 h-4 text-[#C7E869]" />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      {/* Psychometric Minat & Bakat Section */}
      {!bp ? (
        <div className="dark-card rounded-[30px] p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C7E869]">
              <Sparkles className="w-4 h-4" />
              Minat.pdf Psychometric Blueprint
            </span>
            <h2 className="text-xl font-extrabold text-white">
              Load Dimas Satrio Wibowo’s Minat &amp; Bakat Blueprint
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Terapkan hasil olahan Psikotes Minat Bakat (RIASEC C-S-R, OCEAN, DISC Steadiness, Gaya Belajar Read/Write, IQ/EQ) ke workspace ini.
            </p>
          </div>
          <button
            type="button"
            disabled={applying}
            onClick={handleApply}
            className="px-6 py-3 rounded-full bg-[#C7E869] hover:bg-[#bce057] text-zinc-900 font-extrabold text-xs sm:text-sm shrink-0 cursor-pointer"
          >
            {applying ? 'Applying...' : 'Apply Blueprint'}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Dark Overview Card */}
          <section className="dark-card rounded-[30px] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#C7E869] text-xs font-bold">
                <Brain className="w-4 h-4" />
                {bp.sourceName} · {bp.assessedDate}
              </div>
              <span className="text-xs font-semibold text-zinc-400">{bp.personName}</span>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">{bp.headline}</h2>
              <p className="text-xs sm:text-sm text-zinc-300 mt-1.5 leading-relaxed">
                {bp.summary}
              </p>
            </div>

            {/* Key Stats Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="rounded-2xl bg-white/8 p-3.5">
                <p className="text-[11px] text-zinc-400">Kode RIASEC</p>
                <p className="text-lg font-extrabold text-[#C7E869]">{bp.riasec.code}</p>
              </div>
              <div className="rounded-2xl bg-white/8 p-3.5">
                <p className="text-[11px] text-zinc-400">IQ (High Average)</p>
                <p className="text-lg font-extrabold text-white">{bp.potentials.iq.score}.00</p>
              </div>
              <div className="rounded-2xl bg-white/8 p-3.5">
                <p className="text-[11px] text-zinc-400">EQ ({bp.potentials.eq.label})</p>
                <p className="text-lg font-extrabold text-white">
                  {bp.potentials.eq.score}/{bp.potentials.eq.max}
                </p>
              </div>
              <div className="rounded-2xl bg-white/8 p-3.5">
                <p className="text-[11px] text-zinc-400">Gaya Belajar</p>
                <p className="text-sm font-extrabold text-white mt-0.5">Membaca / Menulis</p>
              </div>
            </div>
          </section>

          {/* RIASEC & Work Style Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="glass-card rounded-[28px] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-violet-600" />
                <h3 className="text-base font-extrabold text-zinc-900">
                  Minat Karier RIASEC ({bp.riasec.code})
                </h3>
              </div>
              <div className="space-y-3">
                {bp.riasec.top.map((item) => (
                  <div key={item.key} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-zinc-800">
                      <span>
                        {item.label} ({item.key})
                      </span>
                      <span>{item.score}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-zinc-200/80 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-violet-600"
                        style={{ width: `${Math.min(100, (item.score / 25) * 100)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-zinc-500">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass-card rounded-[28px] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-extrabold text-zinc-900">
                  Gaya Bekerja, Perilaku &amp; Kepemimpinan
                </h3>
              </div>
              <div className="space-y-2.5 text-xs sm:text-sm">
                <div className="p-3 rounded-2xl bg-white/85 flex justify-between items-center">
                  <span className="text-zinc-500 font-medium">Gaya Bekerja</span>
                  <span className="font-bold text-zinc-900">{bp.workStyle.dominant}</span>
                </div>
                <div className="p-3 rounded-2xl bg-white/85 flex justify-between items-center">
                  <span className="text-zinc-500 font-medium">Kepemimpinan</span>
                  <span className="font-bold text-zinc-900">{bp.workStyle.leadership}</span>
                </div>
                <div className="p-3 rounded-2xl bg-white/85 flex justify-between items-center">
                  <span className="text-zinc-500 font-medium">Peta Perilaku (DISC)</span>
                  <span className="font-bold text-zinc-900">{bp.workStyle.disc}</span>
                </div>
                <div className="p-3 rounded-2xl bg-white/85 flex justify-between items-center">
                  <span className="text-zinc-500 font-medium">English &amp; Kreativitas</span>
                  <span className="font-bold text-zinc-900">
                    English {bp.potentials.english.level} · Kreativitas {bp.potentials.creativity.score}/{bp.potentials.creativity.max}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* OCEAN + Values */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="glass-card rounded-[28px] p-6 space-y-3.5">
              <h3 className="text-base font-extrabold text-zinc-900">Kepribadian (OCEAN)</h3>
              <div className="space-y-2.5">
                {bp.ocean.map((o) => (
                  <div key={o.trait} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-zinc-800">
                      <span>{o.trait}</span>
                      <span className="text-violet-700">{o.level}</span>
                    </div>
                    <div className="h-2 rounded-full bg-zinc-200/75 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-zinc-900"
                        style={{ width: `${o.score}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-zinc-500">{o.note}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass-card rounded-[28px] p-6 space-y-3.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-extrabold text-zinc-900">
                  Kompas Nilai &amp; Pendorong Motivasi
                </h3>
              </div>
              <div className="space-y-2">
                {bp.values.map((v) => (
                  <div
                    key={v.name}
                    className="p-3 rounded-2xl bg-white/85 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-bold text-zinc-900">{v.name}</p>
                      <p className="text-[11px] text-zinc-500">{v.note}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#C7E869]/70 text-zinc-900 text-xs font-extrabold shrink-0">
                      {v.score}/{v.max}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Strengths & Growth Areas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="glass-card rounded-[28px] p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-5 h-5" />
                <h3 className="text-base font-extrabold text-zinc-900">Kekuatan Utama</h3>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-zinc-700">
                {bp.strengths.map((s) => (
                  <li key={s} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="glass-card rounded-[28px] p-6 space-y-3">
              <div className="flex items-center gap-2 text-amber-700">
                <AlertCircle className="w-5 h-5" />
                <h3 className="text-base font-extrabold text-zinc-900">Fokus Pengembangan</h3>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-zinc-700">
                {bp.growthAreas.map((g) => (
                  <li key={g} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Quick-Add Recommended Routines into Planner */}
          <section className="glass-card rounded-[28px] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-zinc-900" />
                <div>
                  <h3 className="text-base font-extrabold text-zinc-900">
                    Rekomendasi Rutinitas Harian (Dari Psikotes)
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Klik untuk langsung menjadwalkan ke hari ini ({today}).
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {bp.recommendedRoutines.map((r) => {
                const justAdded = addedRoutine === r.title;
                return (
                  <div
                    key={r.title}
                    className="p-4 rounded-2xl bg-white/90 border border-white flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-bold text-violet-700 mb-1">
                        <span>{r.category}</span>
                        <span>
                          {r.start_time} - {r.end_time}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-zinc-900">{r.title}</h4>
                      <p className="text-xs text-zinc-500 mt-1">{r.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddRoutine(r)}
                      className={`w-full py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        justAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-zinc-950 hover:bg-zinc-800 text-white'
                      }`}
                    >
                      <PlusCircle className="w-3.5 h-3.5 text-[#C7E869]" />
                      {justAdded ? 'Ditambahkan ke Hari Ini!' : 'Tambahkan ke Jadwal Hari Ini'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
