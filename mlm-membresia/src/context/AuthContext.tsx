'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { demoStore, DemoUser } from '@/lib/demoStore';

interface AuthContextValue {
  user: DemoUser | null;
  ready: boolean;
  login: (email: string, password: string) => DemoUser;
  logout: () => void;
  refreshUser: () => void;
  updateCurrentUser: (updated: DemoUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(demoStore.getSessionUser());
    setReady(true);
  }, []);

  const login = (email: string, password: string) => {
    const users = demoStore.getUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      throw new Error('Correo o contraseña incorrectos.');
    }
    demoStore.setSession(found.id);
    setUser(found);
    return found;
  };

  const logout = () => {
    demoStore.setSession(null);
    setUser(null);
  };

  const refreshUser = () => {
    setUser(demoStore.getSessionUser());
  };

  const updateCurrentUser = (updated: DemoUser) => {
    const users = demoStore.getUsers().map((u) => (u.id === updated.id ? updated : u));
    demoStore.saveUsers(users);
    setUser(updated);
  };

  return (
    <AuthContext.Provider value={{ user, ready, login, logout, refreshUser, updateCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
