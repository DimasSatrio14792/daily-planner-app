import React, { useEffect, useState } from 'react';
import { X, Sparkles, Lock, Mail, User as UserIcon, Briefcase, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onSuccess: () => void;
}

export function AuthModal({ open, initialMode = 'login', onClose, onSuccess }: AuthModalProps) {
  const { login, register, loginDemo } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError('');
    }
  }, [open, initialMode]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password, roleTitle);
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemo() {
    setError('');
    setSubmitting(true);
    try {
      await loginDemo();
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start demo');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/40 backdrop-blur-sm p-3 sm:p-4">
      <div className="min-h-full flex items-center justify-center">
        <div className="w-full max-w-md rounded-[32px] mesh-bg p-5 sm:p-6 shadow-2xl border border-white/80 relative my-2">
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center text-zinc-700 shadow-sm transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="mb-4 pr-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 text-[#C7E869] text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Planify Workspace
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900">
              {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 mt-1">
              {mode === 'login'
                ? 'Sign in to access your daily planner, goals, and schedule.'
                : 'Start organizing your tasks, schedules, and long-term goals.'}
            </p>
          </div>

          <div className="flex p-1 rounded-full bg-white/70 border border-white mb-4">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`flex-1 py-2 rounded-full text-sm font-semibold transition ${
              mode === 'login' ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`flex-1 py-2 rounded-full text-sm font-semibold transition ${
              mode === 'register' ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 px-4 py-2.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1 ml-2">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Dimas Satrio Wibowo"
                    className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white/95 border border-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1 ml-2">Role / Title (Optional)</label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    placeholder="Structured Collaborator"
                    className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white/95 border border-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1 ml-2">
              {mode === 'login' ? 'Email or ID' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={mode === 'login' ? 'text' : 'email'}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={mode === 'login' ? 'you@example.com or mariasantaclarista' : 'you@example.com'}
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white/95 border border-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1 ml-2">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full pl-11 pr-11 py-2.5 rounded-full bg-white/95 border border-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm shadow-lg transition disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-3.5 pt-3.5 border-t border-zinc-900/10">
          <button
            type="button"
            disabled={submitting}
            onClick={handleDemo}
            className="w-full py-2.5 rounded-full bg-[#C7E869] hover:bg-[#bce057] text-zinc-900 font-semibold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Open Personal Planner (Dimas S. Wibowo)
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
