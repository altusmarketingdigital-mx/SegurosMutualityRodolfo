'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  Award,
  Copy,
  Check,
  MessageCircle,
  CreditCard,
  Users,
  Wallet,
  UserCog,
  LogOut,
  HeartPulse,
  Plus,
  Trash2,
  Save,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { demoStore } from '@/lib/demoStore';
import { MATRIX_RANK_MAX_DEPTH } from '@/lib/mlm/commissionEngine';
import { MatrixRankCode } from '@/lib/mlm/types';
import NetworkTree from '@/components/NetworkTree';

export default function AssociateDashboardPage() {
  const { user, ready, logout, updateCurrentUser } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<'resumen' | 'red' | 'historial' | 'perfil'>('resumen');
  const [copied, setCopied] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [newBen, setNewBen] = useState({ fullName: '', relationship: 'Cónyuge', phone: '' });

  useEffect(() => {
    if (ready && !user) router.push('/login');
    if (ready && user?.role === 'ADMIN') router.push('/admin');
  }, [ready, user, router]);

  const allUsers = useMemo(() => demoStore.getUsers(), [user]);
  const settings = useMemo(() => demoStore.getSettings(), [user]);
  const closing = useMemo(() => demoStore.simulateClosing('2026-12'), [user]);

  if (!ready || !user) return null;

  const currentRank = (closing.ranksByUser[user.id] || 'ASOCIADO') as MatrixRankCode;
  const maxUnlockedLevel = MATRIX_RANK_MAX_DEPTH[currentRank] || 1;
  const myLedger = closing.ledger.filter((e) => e.receiverUserId === user.id);
  const myTotalCommission = closing.totalsByReceiver[user.id] || 0;

  const byLevel = Array.from({ length: 10 }, (_, idx) => {
    const level = idx + 1;
    const entries = myLedger.filter((e) => e.level === level);
    const amount = entries.reduce((sum, e) => sum + e.amountMxn, 0);
    return { level, count: entries.length, amount, unlocked: level <= maxUnlockedLevel };
  });

  const activeDirects = allUsers.filter(
    (u) => u.sponsorId === user.id && u.membershipStatus === 'ACTIVA'
  ).length;

  const nextRankInfo =
    currentRank === 'ASOCIADO'
      ? { next: 'Líder', progress: Math.min(100, (activeDirects / 3) * 100), hint: `${activeDirects}/3 directos activos` }
      : currentRank === 'LIDER'
        ? { next: 'Director', progress: 65, hint: 'Requiere 3 directos activos y 2 con rango Líder' }
        : currentRank === 'DIRECTOR'
          ? { next: 'Embajador', progress: 75, hint: 'Requiere 3 directos Líder+ y 1 Director' }
          : { next: 'Máximo Rango', progress: 100, hint: 'Todos los niveles (1–10) desbloqueados' };

  const referralUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?ref=${user.referralCode}`
      : `/?ref=${user.referralCode}`;

  const handleCopyRef = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePayMembership = () => {
    const now = new Date().toISOString().split('T')[0];
    updateCurrentUser({
      ...user,
      membershipStatus: 'ACTIVA',
      serviceStatus: 'ACTIVO',
      payments: [
        {
          id: `PAG-${Date.now().toString().slice(-6)}`,
          periodKey: '2026-12',
          date: now,
          amountMxn: settings.membershipPriceMxn,
          method: 'Pago en línea (Demo)',
          status: 'PAGADO',
        },
        ...user.payments,
      ],
    });
  };

  const handleAddBeneficiary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBen.fullName.trim()) return;
    updateCurrentUser({
      ...user,
      beneficiaries: [...user.beneficiaries, { id: `b_${Date.now()}`, ...newBen }],
    });
    setNewBen({ fullName: '', relationship: 'Cónyuge', phone: '' });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser(user);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  return (
    <div className="min-h-screen bg-brand-surface">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-brand-dark text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-brand-gold" />
              <span className="font-extrabold">Red Protección</span>
            </Link>
            <span className="hidden rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-blue-100 sm:inline">
              Panel del Asociado
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-blue-100 sm:inline">{user.fullName}</span>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push('/login');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Navegación de pestañas */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'resumen', label: 'Resumen y Comisiones', icon: Wallet },
            { id: 'red', label: 'Mi Red (Árbol 3×10)', icon: Users },
            { id: 'historial', label: 'Historial de Pagos', icon: CreditCard },
            { id: 'perfil', label: 'Perfil, Beneficiarios y CLABE', icon: UserCog },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  tab === item.id
                    ? 'bg-brand-blue text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Cards superiores */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">Membresía Mensual</span>
            <div className="mt-2 flex items-center justify-between">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  user.membershipStatus === 'ACTIVA'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {user.membershipStatus}
              </span>
              <span className="text-sm font-extrabold text-brand-dark">
                ${settings.membershipPriceMxn} MXN
              </span>
            </div>
            {user.membershipStatus !== 'ACTIVA' && (
              <button
                type="button"
                onClick={handlePayMembership}
                className="mt-3 w-full rounded-lg bg-brand-amber py-1.5 text-xs font-bold text-white hover:bg-brand-gold"
              >
                Pagar mensualidad ahora
              </button>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
              <HeartPulse className="h-3.5 w-3.5 text-brand-blue" />
              Servicio (Seguro Social / Salud)
            </span>
            <p className="mt-2 text-lg font-extrabold text-brand-dark">{user.serviceStatus}</p>
            <p className="mt-1 font-mono text-xs text-slate-500">{user.nssOrFolio}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
              <Award className="h-3.5 w-3.5 text-brand-amber" />
              Rango Actual
            </span>
            <p className="mt-2 text-xl font-extrabold text-brand-blue">{currentRank}</p>
            <p className="mt-1 text-xs text-slate-500">
              Niveles desbloqueados: <strong>1 a {maxUnlockedLevel}</strong>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">Comisiones Estimadas (Mes)</span>
            <p className="mt-2 text-2xl font-extrabold text-emerald-700">
              ${myTotalCommission.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
            </p>
            <p className="mt-1 text-xs text-slate-500">{myLedger.length} bonos generados</p>
          </div>
        </div>

        {/* Enlace de referido + Barra de progreso */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
            <p className="text-xs font-bold uppercase text-slate-500">Tu enlace de referido</p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                readOnly
                value={referralUrl}
                className="flex-1 rounded-xl border border-slate-200 bg-brand-surface px-3 py-2 font-mono text-xs text-slate-700"
              />
              <button
                type="button"
                onClick={handleCopyRef}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-blue px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copiado' : 'Copiar'}
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Te invito a conocer Red Protección (Seguro Social y salud por $500 MXN/mes): ${referralUrl}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-bold text-white hover:bg-[#1EBE5D]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-brand-dark">Progreso hacia {nextRankInfo.next}</span>
              <span className="font-bold text-brand-blue">{Math.round(nextRankInfo.progress)}%</span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                style={{ width: `${nextRankInfo.progress}%` }}
                className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-amber"
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">{nextRankInfo.hint}</p>
          </div>
        </div>

        {/* Contenido por pestaña */}
        {tab === 'resumen' && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              {byLevel.slice(0, 3).map((lvl) => (
                <div
                  key={lvl.level}
                  className="rounded-2xl border border-brand-blue/20 bg-white p-5 shadow-sm"
                >
                  <span className="text-xs font-bold text-brand-blue">Nivel {lvl.level} (Destacado)</span>
                  <p className="mt-1 text-2xl font-extrabold text-brand-dark">
                    ${lvl.amount.toFixed(2)} MXN
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{lvl.count} socios comisionando</p>
                </div>
              ))}
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-base font-bold text-brand-dark">
                  Desglose Completo de Comisiones (Niveles 1 a 10)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-brand-surface text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Nivel</th>
                      <th className="px-5 py-3">Estado</th>
                      <th className="px-5 py-3">Socios Activos</th>
                      <th className="px-5 py-3 text-right">Comisión del Mes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {byLevel.map((row) => (
                      <tr key={row.level}>
                        <td className="px-5 py-3 font-bold text-brand-dark">Nivel {row.level}</td>
                        <td className="px-5 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              row.unlocked
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {row.unlocked ? 'Desbloqueado' : 'Bloqueado por rango'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-slate-600">{row.count}</td>
                        <td className="px-5 py-3 text-right font-bold text-brand-blue">
                          ${row.amount.toFixed(2)} MXN
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'red' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-brand-dark">
              Árbol Visual de Red Descendente (Directos ilimitados · 10 niveles)
            </h2>
            <p className="mb-4 mt-1 text-xs text-slate-500">
              Se muestran 3 niveles por defecto. Haz clic en las flechas para expandir o contraer.
            </p>
            <NetworkTree rootUser={user} allUsers={allUsers} />
          </div>
        )}

        {tab === 'historial' && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-base font-bold text-brand-dark">Historial de Pagos de Membresía</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-surface text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Folio</th>
                    <th className="px-5 py-3">Periodo</th>
                    <th className="px-5 py-3">Fecha</th>
                    <th className="px-5 py-3">Método</th>
                    <th className="px-5 py-3">Monto</th>
                    <th className="px-5 py-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {user.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-5 py-3 font-mono text-xs font-bold text-brand-blue">{p.id}</td>
                      <td className="px-5 py-3">{p.periodKey}</td>
                      <td className="px-5 py-3 text-slate-600">{p.date}</td>
                      <td className="px-5 py-3 text-xs text-slate-600">{p.method}</td>
                      <td className="px-5 py-3 font-bold">${p.amountMxn} MXN</td>
                      <td className="px-5 py-3">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'perfil' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={handleSaveProfile}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-base font-bold text-brand-dark">
                Datos Personales y Fiscales (Dispersión de Comisiones)
              </h2>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">RFC</label>
                <input
                  type="text"
                  value={user.rfc}
                  onChange={(e) => updateCurrentUser({ ...user, rfc: e.target.value.toUpperCase() })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Banco</label>
                  <input
                    type="text"
                    value={user.bankName}
                    onChange={(e) => updateCurrentUser({ ...user, bankName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    CLABE Interbancaria (18 dígitos)
                  </label>
                  <input
                    type="text"
                    value={user.clabe}
                    onChange={(e) => updateCurrentUser({ ...user, clabe: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-dark"
              >
                <Save className="h-4 w-4" />
                Guardar datos fiscales
              </button>
              {profileSaved && (
                <p className="text-xs font-semibold text-emerald-600">Datos guardados.</p>
              )}
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-brand-dark">
                Beneficiarios del Servicio (Seguro Social / Protección)
              </h2>
              <form onSubmit={handleAddBeneficiary} className="mt-3 grid gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Nombre"
                  value={newBen.fullName}
                  onChange={(e) => setNewBen({ ...newBen, fullName: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Parentesco"
                  value={newBen.relationship}
                  onChange={(e) => setNewBen({ ...newBen, relationship: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-brand-amber px-3 py-2 text-xs font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Agregar
                </button>
              </form>
              <div className="mt-4 divide-y divide-slate-100">
                {user.beneficiaries.map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-2.5 text-xs">
                    <div>
                      <p className="font-bold text-brand-dark">{b.fullName}</p>
                      <p className="text-slate-500">{b.relationship}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateCurrentUser({
                          ...user,
                          beneficiaries: user.beneficiaries.filter((x) => x.id !== b.id),
                        })
                      }
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
