'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';
import { demoStore } from '@/lib/demoStore';
import { useAuth } from '@/context/AuthContext';

function RegisterFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    referralCode: searchParams.get('ref') || 'CARLOS01',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      demoStore.registerUser(form);
      refreshUser();
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al registrar');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">Nombre completo</label>
        <input
          type="text"
          required
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          placeholder="Ej. Andrea López"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Correo</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="correo@ejemplo.com"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Teléfono / WhatsApp
          </label>
          <input
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+52 55 1234 5678"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Contraseña</label>
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Mínimo 6 caracteres"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Código de patrocinador (opcional)
          </label>
          <input
            type="text"
            value={form.referralCode}
            onChange={(e) => setForm({ ...form, referralCode: e.target.value.toUpperCase() })}
            placeholder="CARLOS01"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm uppercase outline-none focus:border-brand-blue"
          />
        </div>
      </div>

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-amber py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-gold"
      >
        Crear cuenta y pasar a mi Panel
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-brand-surface px-4 py-12">
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-7 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-blue text-white">
              <ShieldCheck className="h-6 w-6 text-brand-gold" />
            </div>
            <span className="text-xl font-extrabold text-brand-dark">Red Protección</span>
          </Link>
          <h1 className="mt-4 text-2xl font-extrabold text-brand-dark">Registro de Membresía</h1>
          <p className="mt-1 text-sm text-slate-600">
            Cuota mensual fija de $500 MXN · Beneficio de Seguro Social y protección familiar
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          <Suspense fallback={<p className="text-sm text-slate-500">Cargando formulario...</p>}>
            <RegisterFormInner />
          </Suspense>
          <p className="mt-5 text-center text-xs text-slate-600">
            ¿Ya tienes cuenta?{' '}
            <Link href="/login" className="font-bold text-brand-blue hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
