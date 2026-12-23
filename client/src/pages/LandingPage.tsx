import React, { useState } from 'react';
import {
  Sparkles,
  Calendar,
  Target,
  CheckCircle2,
  ArrowUpRight,
  Clock,
  Layers,
  ShieldCheck,
  Video,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { AuthModal } from '../components/AuthModal';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { loginDemo } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [demoLoading, setDemoLoading] = useState(false);

  async function handleInstantDemo() {
    setDemoLoading(true);
    try {
      await loginDemo();
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="min-h-screen mesh-bg text-zinc-900 flex flex-col">
      {/* Top Navbar */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-zinc-900 text-[#C7E869] flex items-center justify-center shadow-md shrink-0">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <span className="text-lg sm:text-xl font-extrabold tracking-tight text-zinc-900">Planify</span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-zinc-600">
          <a href="#features" className="hover:text-zinc-900 transition">Features</a>
          <a href="#workflow" className="hover:text-zinc-900 transition">Workflow</a>
          <a href="#security" className="hover:text-zinc-900 transition">Security</a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { setAuthMode('login'); setAuthOpen(true); }}
            className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full bg-white/85 hover:bg-white text-xs sm:text-sm font-semibold text-zinc-800 border border-white transition cursor-pointer whitespace-nowrap"
          >
            Sign In
          </button>
          <button
            onClick={() => { setAuthMode('register'); setAuthOpen(true); }}
            className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-xs sm:text-sm font-semibold text-white shadow-lg transition cursor-pointer whitespace-nowrap"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 pt-3 sm:pt-6 pb-16 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-white text-xs font-bold text-zinc-800 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#98C918]" />
              Daily Planner · Goal Tracker · Task Schedule
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-zinc-900">
              Let’s Make Every Day{' '}
              <span className="relative inline-block">
                <span className="relative z-10">Productive.</span>
                <span className="absolute bottom-1.5 left-0 right-0 h-3.5 bg-[#C7E869]/80 -z-0 rounded-full" />
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
              Organize your daily tasks, block your time on a visual schedule, and break big goals into achievable milestones — all inside one calm, pastel-inspired workspace.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
              <button
                onClick={() => { setAuthMode('register'); setAuthOpen(true); }}
                className="px-6 py-3.5 sm:py-4 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-sm shadow-xl transition flex items-center justify-center gap-2 cursor-pointer"
              >
                Start Planning Free
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleInstantDemo}
                disabled={demoLoading}
                className="px-6 py-3.5 sm:py-4 rounded-full bg-[#C7E869] hover:bg-[#bce057] text-zinc-900 font-bold text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                {demoLoading ? 'Opening Demo...' : 'Try Live Demo'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs sm:text-sm font-medium text-zinc-600">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Time-blocked schedule
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Milestone goal tracking
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Private &amp; encrypted auth
              </span>
            </div>
          </div>

          {/* Right Visual Preview (Inspired by Reference Screens) */}
          <div className="lg:col-span-6 relative">
            <div className="glass-card rounded-[38px] p-5 sm:p-6 space-y-4 max-w-md mx-auto">
              {/* Mini header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-200 to-violet-300 flex items-center justify-center font-bold text-zinc-800 text-sm">
                    DS
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500 font-medium">Good Morning</p>
                    <p className="text-sm font-bold text-zinc-900">Dimas Satrio Wibowo</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-9 h-9 rounded-full bg-zinc-900 text-white flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </span>
                </div>
              </div>

              {/* Dark Today's Progress Card */}
              <div className="dark-card rounded-[28px] p-5">
                <p className="text-sm font-semibold text-zinc-200 mb-3">Today’s Progress</p>
                <div className="flex items-center justify-between gap-4">
                  <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                    <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.12)" strokeWidth="10" fill="none" />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#C7E869"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray="251.2"
                        strokeDashoffset="70.3"
                        fill="none"
                      />
                    </svg>
                    <span className="absolute text-lg font-bold text-white">72%</span>
                  </div>

                  <div className="flex-1 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between text-zinc-300">
                      <span>Total Task</span>
                      <span className="font-bold text-white">12</span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-300">
                      <span>Completed</span>
                      <span className="font-bold text-[#C7E869]">9</span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-300">
                      <span>Pending</span>
                      <span className="font-bold text-zinc-400">3</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C7E869] text-zinc-900 text-xs font-bold">
                  <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center text-[11px]">4</span>
                  To Do
                </span>
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-zinc-700 text-xs font-semibold">
                  <span className="w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[11px]">2</span>
                  In Progress
                </span>
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-zinc-700 text-xs font-semibold">
                  <span className="w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[11px]">3</span>
                  In Review
                </span>
              </div>

              {/* Sample Task Card */}
              <div className="bg-white/95 rounded-[24px] p-4 shadow-sm space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-[11px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    High Priority
                  </span>
                  <span className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-600">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
                <p className="font-bold text-zinc-900 text-sm">Deep Work: Analisis Data &amp; SOP</p>
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    08:30 AM - 09:30 AM
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-700 font-semibold text-[11px]">
                    Read/Write
                  </span>
                </div>
              </div>

              {/* Mini Schedule Preview */}
              <div className="bg-white/90 rounded-[22px] p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="text-center pr-3 border-r border-zinc-200">
                    <p className="text-xs font-bold text-zinc-900">9:00</p>
                    <p className="text-[10px] text-zinc-500">AM</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-900">Sinkronisasi Tim Kolaboratif</p>
                    <p className="text-[11px] text-zinc-500">C–S–R · Kolaborator &amp; Demokratis</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0066FF] text-white text-[11px] font-bold">
                  <Video className="w-3 h-3" />
                  Meet
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="mt-24">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900">
              Everything you need to stay in flow
            </h2>
            <p className="text-zinc-600 mt-3 text-sm sm:text-base">
              Built for focus without clutter. Switch seamlessly between your daily dashboard, time-blocked schedule, and long-term goal milestones.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="glass-card rounded-[28px] p-6 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-zinc-900 text-[#C7E869] flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-zinc-900">Daily Planner</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Track daily progress at a glance, set your daily intention, log your mood, and filter tasks by status.
              </p>
            </div>

            <div className="glass-card rounded-[28px] p-6 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-violet-600 text-white flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-zinc-900">Task Schedule</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Visual weekly strip and Morning / Afternoon / Evening timeline with one-click meeting links.
              </p>
            </div>

            <div className="glass-card rounded-[28px] p-6 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#C7E869] text-zinc-900 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-zinc-900">Goal Planner</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Turn ambitious goals into concrete milestones and watch your completion percentage grow automatically.
              </p>
            </div>

            <div id="security" className="glass-card rounded-[28px] p-6 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-zinc-900">Projects &amp; Security</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Organize tasks by project with color tags. Protected by scrypt password hashing, JWT cookies, and rate limiting.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section id="workflow" className="mt-20">
          <div className="dark-card rounded-[36px] p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#C7E869] uppercase tracking-wider">
                <Layers className="w-4 h-4" />
                Ready to start?
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                Plan your day with clarity and calm.
              </h3>
              <p className="text-zinc-400 text-sm sm:text-base">
                Create your free account in seconds or open Dimas’s personalized workspace powered by his Minat &amp; Bakat profile.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                onClick={handleInstantDemo}
                className="px-6 py-3.5 rounded-full bg-[#C7E869] hover:bg-[#bce057] text-zinc-900 font-bold text-sm transition cursor-pointer"
              >
                Open Personal Planner
              </button>
              <button
                onClick={() => { setAuthMode('register'); setAuthOpen(true); }}
                className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 transition cursor-pointer"
              >
                Create Account
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 border-t border-zinc-900/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
        <span>© {new Date().getFullYear()} Planify. Built for focused daily planning.</span>
        <span>Daily Planner · Goal Planner · Task Schedule</span>
      </footer>

      <AuthModal
        open={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => setAuthOpen(false)}
      />
    </div>
  );
}
