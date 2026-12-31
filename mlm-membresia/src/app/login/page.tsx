'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Mail, Lock, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const user = login(email, password);
      router.push(user.role === 'ADMIN' ? '/admin' : '/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
    }
  };

  const quickLogin = (demoEmail: string, demoPass: string) => {
    setError('');
    const user = login(demoEmail, demoPass);
    router.push(user.role === 'ADMIN' ? '/admin' : '/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-brand-surface px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-blue text-white">
              <ShieldCheck className="h-6 w-6 text-brand-gold" />
            </div>
            <span className="text-xl font-extrabold text-brand-dark">Red Protección</span>
          </Link>
          <p className="mt-2 text-sm text-slate-600">Acceso a Panel de Asociado y Backoffice</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Correo</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-blue"
                  placeholder="correo@ejemplo.com"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Contraseña</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-blue"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue py-3 text-sm font-bold text-white hover:bg-brand-dark"
            >
              Entrar
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-brand-amber/30 bg-brand-amber/5 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-brand-amber">
              <Sparkles className="h-3.5 w-3.5" />
              Cuentas Demo (Acceso en 1 clic)
            </p>
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={() => quickLogin('director@redproteccion.mx', 'Demo1234!')}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-xs hover:bg-slate-50"
              >
                <div>
                  <span className="block font-bold text-brand-dark">director@redproteccion.mx</span>
                  <span className="text-slate-500">Red 3×10 (40 socios) · Rango Director</span>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-700">
                  Asociado
                </span>
              </button>

              <button
                type="button"
                onClick={() => quickLogin('admin@redproteccion.mx', 'Admin1234!')}
                className="flex w-full items-center justify-between rounded-xl border border-brand-blue/30 bg-brand-blue/5 px-3.5 py-2.5 text-left text-xs hover:bg-brand-blue/10"
              >
                <div>
                  <span className="block font-bold text-brand-dark">admin@redproteccion.mx</span>
                  <span className="text-slate-500">Backoffice Financiero y Cierre Mensual</span>
                </div>
                <span className="rounded-full bg-brand-blue px-2.5 py-0.5 font-bold text-white">
                  ADMIN
                </span>
              </button>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-slate-600">
            ¿Nuevo asociado?{' '}
            <Link href="/registro" className="font-bold text-brand-blue hover:underline">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
