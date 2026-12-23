import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types';
import { apiFetch, getStoredToken, setStoredToken } from '../lib/api';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, roleTitle?: string) => Promise<void>;
  loginDemo: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: {
    name?: string;
    email?: string;
    role_title?: string;
    new_password?: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch<{ user: User }>('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => {
        setStoredToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const res = await apiFetch<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.token);
    setUser(res.user);
  }

  async function register(name: string, email: string, password: string, roleTitle?: string) {
    const res = await apiFetch<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role_title: roleTitle }),
    });
    setStoredToken(res.token);
    setUser(res.user);
  }

  async function loginDemo() {
    const res = await apiFetch<{ user: User; token: string }>('/auth/demo', {
      method: 'POST',
    });
    setStoredToken(res.token);
    setUser(res.user);
  }

  async function logout() {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    setStoredToken(null);
    setUser(null);
  }

  async function updateProfile(data: {
    name?: string;
    email?: string;
    role_title?: string;
    new_password?: string;
  }) {
    const res = await apiFetch<{ user: User }>('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    setUser(res.user);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginDemo, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
