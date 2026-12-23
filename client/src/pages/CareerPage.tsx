import { useState } from 'react';
import { Briefcase, GraduationCap, Compass, Sparkles, PlusCircle, Award } from 'lucide-react';
import { CareerRecommendation, PsychometricProfile } from '../types';

interface CareerPageProps {
  insights: PsychometricProfile | null;
  onApplyBlueprint: () => Promise<void>;
  onCreateCareerGoal: (career: CareerRecommendation) => void;
}

export function CareerPage({
  insights,
  onApplyBlueprint,
  onCreateCareerGoal,
}: CareerPageProps) {
  const [selectedKey, setSelectedKey] = useState<'ALL' | string>('ALL');
  const [applying, setApplying] = useState(false);

  const bp = insights?.data;
  const careers = bp?.careerRecommendations || [];

  const visibleCareers =
    selectedKey === 'ALL' ? careers : careers.filter((c) => c.key === selectedKey);

  async function handleApply() {
    setApplying(true);
    try {
      await onApplyBlueprint();
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="space-y-6 pb-28">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Berdasarkan Psikotes Minat Bakat (Minat.pdf)
          </p>
          <h1 className="text-3xl font-extrabold text-zinc-900">Kecocokan Karir &amp; Jurusan</h1>
        </div>
        {bp && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-950 text-[#C7E869] text-xs font-extrabold shadow-md">
            <Compass className="w-4 h-4" />
            Kode Minat: {bp.riasec.code}
          </div>
        )}
      </header>

      {!bp || careers.length === 0 ? (
        <div className="dark-card rounded-[30px] p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C7E869]">
              <Sparkles className="w-4 h-4" />
              Blueprint Karir Minat.pdf
            </span>
            <h2 className="text-xl font-extrabold text-white">
              Muat Rekomendasi Karir RIASEC C–S–R Anda
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Terapkan data Psikotes Minat Bakat untuk menampilkan bidang pekerjaan dan jurusan kuliah yang paling sesuai.
            </p>
          </div>
          <button
            type="button"
            disabled={applying}
            onClick={handleApply}
            className="px-6 py-3 rounded-full bg-[#C7E869] hover:bg-[#bce057] text-zinc-900 font-extrabold text-xs sm:text-sm shrink-0 cursor-pointer"
          >
            {applying ? 'Memuat...' : 'Muat Data Karir'}
          </button>
        </div>
      ) : (
        <>
          {/* Summary Banner */}
          <section className="dark-card rounded-[30px] p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="md:col-span-2 space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#C7E869] text-xs font-bold">
                <Award className="w-3.5 h-3.5" />
                {bp.workStyle.dominant} · {bp.workStyle.leadership}
              </div>
              <h2 className="text-xl font-extrabold text-white">
                Kombinasi Ideal: Terstruktur, Kolaboratif &amp; Praktis
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                Dengan skor tertinggi pada <strong>Conventional (23)</strong>, <strong>Social (20)</strong>, dan <strong>Realistic (17)</strong>, Anda paling bersinar di peran yang menggabungkan sistem/data rapi, pelayanan atau kerja tim harmonis, dan eksekusi nyata.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {careers.map((c) => (
                <div key={c.key} className="rounded-2xl bg-white/10 p-3 text-center">
                  <p className="text-xs font-bold text-[#C7E869]">{c.key}</p>
                  <p className="text-xl font-extrabold text-white">{c.score}</p>
                  <p className="text-[10px] text-zinc-300 truncate">{c.archetype}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedKey('ALL')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition cursor-pointer ${
                selectedKey === 'ALL'
                  ? 'bg-zinc-950 text-white shadow-md'
                  : 'bg-white/90 hover:bg-white text-zinc-700 border border-white'
              }`}
            >
              Semua Bidang (C–S–R)
            </button>
            {careers.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setSelectedKey(c.key)}
                className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition cursor-pointer ${
                  selectedKey === c.key
                    ? 'bg-[#C7E869] text-zinc-900 shadow-sm'
                    : 'bg-white/90 hover:bg-white text-zinc-700 border border-white'
                }`}
              >
                {c.title} · {c.score}
              </button>
            ))}
          </div>

          {/* Career Pillars */}
          <div className="space-y-5">
            {visibleCareers.map((career) => (
              <section key={career.key} className="glass-card rounded-[30px] p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-zinc-950 text-[#C7E869] text-xs font-extrabold">
                        {career.title}
                      </span>
                      <span className="text-sm font-extrabold text-violet-700">
                        {career.archetype}
                      </span>
                      <span className="text-xs font-bold text-zinc-500">
                        Skor Minat: {career.score}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed pt-1">
                      {career.matchReason}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onCreateCareerGoal(career)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold shadow-sm transition cursor-pointer shrink-0"
                  >
                    <PlusCircle className="w-4 h-4 text-[#C7E869]" />
                    Jadikan SMART Goal
                  </button>
                </div>

                {/* Job Clusters */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {career.clusters.map((cluster) => (
                    <div
                      key={cluster.field}
                      className="rounded-[24px] bg-white/90 border border-white p-4 space-y-2.5"
                    >
                      <div className="flex items-center gap-2 text-xs font-extrabold text-zinc-900">
                        <Briefcase className="w-4 h-4 text-violet-600 shrink-0" />
                        <span>{cluster.field}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {cluster.roles.map((role) => (
                          <span
                            key={role}
                            className="px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-800 text-[11px] font-semibold"
                          >
                            {role}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* College Majors */}
                <div className="rounded-[22px] bg-white/75 border border-white p-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-zinc-800 mr-1">
                    <GraduationCap className="w-4 h-4 text-emerald-600" />
                    Rekomendasi Jurusan:
                  </span>
                  {career.majors.map((major) => (
                    <span
                      key={major}
                      className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/70 text-[11px] font-bold"
                    >
                      {major}
                    </span>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
