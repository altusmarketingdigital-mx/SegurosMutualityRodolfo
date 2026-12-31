'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  Calculator,
  Settings,
  LogOut,
  Download,
  CheckCircle2,
  Search,
  Save,
  Play,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { demoStore, DemoUser } from '@/lib/demoStore';
import { PlanMode, SystemSettings } from '@/lib/mlm/types';

export default function AdminBackofficePage() {
  const { user, ready, logout } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<'financiero' | 'asociados' | 'cierre' | 'config'>('financiero');
  const [users, setUsers] = useState<DemoUser[]>([]);
  const [settings, setSettings] = useState<SystemSettings>(() => demoStore.getSettings());
  const [periodKey, setPeriodKey] = useState('2026-12');
  const [search, setSearch] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [closedMsg, setClosedMsg] = useState('');

  useEffect(() => {
    if (ready && !user) router.push('/login');
    if (ready && user && user.role !== 'ADMIN') router.push('/dashboard');
    setUsers(demoStore.getUsers());
    setSettings(demoStore.getSettings());
  }, [ready, user, router]);

  const associates = useMemo(() => users.filter((u) => u.role === 'ASOCIADO'), [users]);
  const simulation = useMemo(() => demoStore.simulateClosing(periodKey), [users, settings, periodKey]);

  if (!ready || !user || user.role !== 'ADMIN') return null;

  const activeCount = associates.filter((a) => a.membershipStatus === 'ACTIVA').length;
  const inactiveCount = associates.length - activeCount;

  const filteredAssociates = associates.filter((a) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      a.fullName.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.referralCode.toLowerCase().includes(q)
    );
  });

  const handleToggleMembership = (target: DemoUser) => {
    const nextStatus = target.membershipStatus === 'ACTIVA' ? 'PENDIENTE' : 'ACTIVA';
    const updated = users.map((u) =>
      u.id === target.id
        ? {
            ...u,
            membershipStatus: nextStatus as DemoUser['membershipStatus'],
            serviceStatus: (nextStatus === 'ACTIVA' ? 'ACTIVO' : 'SUSPENDIDO') as DemoUser['serviceStatus'],
          }
        : u
    );
    demoStore.saveUsers(updated);
    setUsers(updated);
  };

  const handleApproveClosing = () => {
    demoStore.saveClosedPeriod({
      id: `per_${Date.now()}`,
      periodKey,
      closedAt: new Date().toISOString(),
      summary: simulation,
    });
    setClosedMsg(
      `Cierre ${periodKey} aprobado y liquidado: $${simulation.totalCommissionsMxn.toFixed(
        2
      )} MXN (${simulation.commissionPctOfBv}% del BV).`
    );
    setTimeout(() => setClosedMsg(''), 5000);
  };

  const handleExportPayoutCSV = () => {
    const headers = ['ID_Socio', 'Nombre', 'Correo', 'CLABE', 'Rango', 'Total_Comision_MXN'];
    const rows = associates
      .filter((a) => (simulation.totalsByReceiver[a.id] || 0) > 0)
      .map((a) => [
        a.id,
        `"${a.fullName}"`,
        a.email,
        a.clabe || 'SIN_CLABE',
        simulation.ranksByUser[a.id] || 'ASOCIADO',
        (simulation.totalsByReceiver[a.id] || 0).toFixed(2),
      ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dispersion-comisiones-${periodKey}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    demoStore.saveSettings(settings);
    setSavedMsg('Configuración global guardada y aplicada al motor de cálculo.');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const totalCompressedEntries = simulation.ledger.filter((e) => e.compressedSkipped > 0).length;

  return (
    <div className="min-h-screen bg-brand-surface">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-brand-dark text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-brand-gold" />
              <span className="font-extrabold">Red Protección</span>
            </Link>
            <span className="rounded-full bg-brand-amber/25 px-2.5 py-0.5 text-[11px] font-bold uppercase text-brand-gold">
              Backoffice ADMIN
            </span>
          </div>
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
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'financiero', label: 'Dashboard Financiero', icon: LayoutDashboard },
            { id: 'asociados', label: 'Gestión de Asociados', icon: Users },
            { id: 'cierre', label: 'Motor de Cierre Mensual', icon: Calculator },
            { id: 'config', label: 'Configuración Global', icon: Settings },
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

        {/* DASHBOARD FINANCIERO */}
        {tab === 'financiero' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-xs font-semibold text-slate-500">Ingresos Totales (BV)</span>
                <p className="mt-2 text-2xl font-extrabold text-brand-dark">
                  ${simulation.totalRevenueMxn.toLocaleString('es-MX')} MXN
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {simulation.totalPaidMemberships} membresías pagadas
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-xs font-semibold text-slate-500">
                  Bolsa de Comisiones (Tope {settings.maxCommissionPct}%)
                </span>
                <p className="mt-2 text-2xl font-extrabold text-brand-amber">
                  ${simulation.totalCommissionsMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </p>
                <p className="mt-1 text-xs font-semibold text-emerald-700">
                  {simulation.commissionPctOfBv}% real del BV (Tope: ${simulation.maxCommissionPoolMxn})
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-xs font-semibold text-slate-500">
                  Margen Operativo / Servicio (Mín {settings.operatingMarginPct}%)
                </span>
                <p className="mt-2 text-2xl font-extrabold text-brand-blue">
                  ${simulation.operatingMarginMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Seguro Social, salud y operación garantizada
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-xs font-semibold text-slate-500">Asociados Activos vs Inactivos</span>
                <p className="mt-2 text-2xl font-extrabold text-brand-dark">
                  {activeCount}{' '}
                  <span className="text-sm font-medium text-slate-400">/ {associates.length}</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {inactiveCount} inactivos (compactados dinámicamente)
                </p>
              </div>
            </div>
          </div>
        )}

        {/* GESTIÓN DE ASOCIADOS */}
        {tab === 'asociados' && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-4">
              <div className="relative max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nombre, correo o código..."
                  className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-surface text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Asociado</th>
                    <th className="px-4 py-3">Código</th>
                    <th className="px-4 py-3">Rango</th>
                    <th className="px-4 py-3">Membresía</th>
                    <th className="px-4 py-3">Servicio</th>
                    <th className="px-4 py-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAssociates.slice(0, 25).map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-bold text-brand-dark">{a.fullName}</p>
                        <p className="text-xs text-slate-500">{a.email}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-brand-blue">
                        {a.referralCode}
                      </td>
                      <td className="px-4 py-3 text-xs font-bold">
                        {simulation.ranksByUser[a.id] || 'ASOCIADO'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            a.membershipStatus === 'ACTIVA'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {a.membershipStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{a.serviceStatus}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleMembership(a)}
                          className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold hover:bg-slate-100"
                        >
                          {a.membershipStatus === 'ACTIVA' ? 'Marcar Pendiente' : 'Activar Pago'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MOTOR DE CIERRE MENSUAL */}
        {tab === 'cierre' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-brand-dark">
                    Simulación y Pre-Cierre Mensual ({settings.planMode})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Compresión dinámica aplicada: <strong>{totalCompressedEntries}</strong> bonos
                    compactados · Factor prorrateo: <strong>{simulation.prorationFactor}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="month"
                    value={periodKey}
                    onChange={(e) => setPeriodKey(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                  />
                  <button
                    type="button"
                    onClick={handleApproveClosing}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-amber px-4 py-2 text-xs font-bold text-white hover:bg-brand-gold"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Aprobar y Liquidar Cierre
                  </button>
                  <button
                    type="button"
                    onClick={handleExportPayoutCSV}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-blue px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Exportar Dispersión CSV
                  </button>
                </div>
              </div>

              {closedMsg && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  {closedMsg}
                </div>
              )}

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-brand-surface text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Asociado Receptor</th>
                      <th className="px-4 py-3">Rango</th>
                      <th className="px-4 py-3">CLABE</th>
                      <th className="px-4 py-3 text-right">Total a Dispersar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {associates
                      .filter((a) => (simulation.totalsByReceiver[a.id] || 0) > 0)
                      .map((a) => (
                        <tr key={a.id}>
                          <td className="px-4 py-3 font-bold text-brand-dark">{a.fullName}</td>
                          <td className="px-4 py-3 text-xs font-semibold text-brand-blue">
                            {simulation.ranksByUser[a.id]}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-500">
                            {a.clabe || 'Pendiente de captura'}
                          </td>
                          <td className="px-4 py-3 text-right font-extrabold text-emerald-700">
                            ${(simulation.totalsByReceiver[a.id] || 0).toFixed(2)} MXN
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CONFIGURACIÓN GLOBAL */}
        {tab === 'config' && (
          <form
            onSubmit={handleSaveSettings}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-bold text-brand-dark">
              Parámetros Financieros y Modo de Plan
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Modo de Plan (`plan_mode`)
                </label>
                <select
                  value={settings.planMode}
                  onChange={(e) =>
                    setSettings({ ...settings, planMode: e.target.value as PlanMode })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="MATRIX_3X10">MATRIX_3X10 (Matriz 3×10 Tradicional)</option>
                  <option value="BINARY_10">BINARY_10 (Binario por Niveles Opcional)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Precio Membresía Mensual (MXN)
                </label>
                <input
                  type="number"
                  value={settings.membershipPriceMxn}
                  onChange={(e) =>
                    setSettings({ ...settings, membershipPriceMxn: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Bolsa Máxima Comisiones (%)
                </label>
                <input
                  type="number"
                  value={settings.maxCommissionPct}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      maxCommissionPct: Number(e.target.value),
                      operatingMarginPct: 100 - Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-dark"
            >
              <Save className="h-4 w-4" />
              Guardar configuración
            </button>
            {savedMsg && <p className="text-xs font-semibold text-emerald-600">{savedMsg}</p>}
          </form>
        )}
      </main>
    </div>
  );
}
