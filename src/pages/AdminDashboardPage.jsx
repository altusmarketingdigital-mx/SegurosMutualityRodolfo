import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ReceiptText,
  HeartHandshake,
  Settings,
  LogOut,
  Search,
  CheckCircle2,
  AlertTriangle,
  DollarSign,
  Plus,
  Download,
  ShieldCheck,
  Menu,
  X,
  Save,
  RefreshCw,
  Upload,
  BarChart3,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/adminService';
import { planConfig, formatCurrency } from '../config/planConfig';

const navItems = [
  { id: 'dashboard', label: 'Resumen General', icon: LayoutDashboard },
  { id: 'asociados', label: 'Asociados y Pólizas', icon: Users },
  { id: 'pagos', label: 'Cobranza y Pagos', icon: ReceiptText },
  { id: 'eventos', label: 'Eventos / Funerarias', icon: HeartHandshake },
  { id: 'configuracion', label: 'Configuración del Plan', icon: Settings },
];

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Datos administrables
  const [associates, setAssociates] = useState(() => adminService.getAllAssociates());
  const [payments, setPayments] = useState(() => adminService.getAllPayments());
  const [events, setEvents] = useState(() => adminService.getEvents());
  const [settings, setSettings] = useState(() => adminService.getPlanSettings());
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [bulkMessage, setBulkMessage] = useState('');

  // Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'activa' | 'inactiva'
  const [paymentFilter, setPaymentFilter] = useState('all'); // 'all' | 'Pagado' | 'Fallido'

  // Modal de nuevo evento
  const [showEventForm, setShowEventForm] = useState(false);
  const [newEvent, setNewEvent] = useState({
    associateName: '',
    policyNumber: '',
    beneficiaryName: '',
    relationship: 'Cónyuge',
    funeralHome: '',
    notes: '',
  });

  const refreshData = () => {
    setAssociates(adminService.getAllAssociates());
    setPayments(adminService.getAllPayments());
    setEvents(adminService.getEvents());
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // KPIs
  const kpis = useMemo(() => {
    const total = associates.length;
    const active = associates.filter((a) => a.policy?.status === 'activa').length;
    const inactive = total - active;
    const totalRevenue = payments
      .filter((p) => p.status === 'Pagado')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const openEvents = events.filter((e) => e.status !== 'Pagado a funeraria').length;
    return { total, active, inactive, totalRevenue, openEvents };
  }, [associates, payments, events]);

  const filteredAssociates = useMemo(() => {
    return associates.filter((a) => {
      const matchesStatus = statusFilter === 'all' || a.policy?.status === statusFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchesQuery =
        !q ||
        a.fullName.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        (a.policy?.number || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [associates, statusFilter, searchTerm]);

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => paymentFilter === 'all' || p.status === paymentFilter);
  }, [payments, paymentFilter]);

  const handleTogglePolicy = (associate) => {
    const nextStatus = associate.policy?.status === 'activa' ? 'inactiva' : 'activa';
    adminService.togglePolicyStatus(associate.id, nextStatus);
    refreshData();
  };

  const handleManualPayment = (associate) => {
    adminService.registerManualPayment(associate.id, {
      amount: settings.monthlyCost,
      method: 'Pago registrado por Admin',
      concept: 'Mensualidad Póliza Asistencia Funeraria',
    });
    refreshData();
  };

  const handleCreateEvent = (e) => {
    e.preventDefault();
    adminService.createEvent(newEvent);
    setNewEvent({
      associateName: '',
      policyNumber: '',
      beneficiaryName: '',
      relationship: 'Cónyuge',
      funeralHome: '',
      notes: '',
    });
    setShowEventForm(false);
    refreshData();
  };

  const handleAdvanceEventStatus = (ev) => {
    const nextMap = {
      Pendiente: 'En coordinación',
      'En coordinación': 'Pagado a funeraria',
      'Pagado a funeraria': 'Pagado a funeraria',
    };
    adminService.updateEventStatus(ev.id, nextMap[ev.status] || 'En coordinación');
    refreshData();
  };

  const handleExportCSV = () => {
    const headers = ['Fecha', 'Folio', 'Asociado', 'Poliza', 'Concepto', 'Monto', 'Metodo', 'Estado'];
    const rows = filteredPayments.map((p) => [
      p.date,
      p.id,
      `"${p.userName}"`,
      p.policyNumber,
      `"${p.concept}"`,
      p.amount,
      `"${p.method}"`,
      p.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cobranza-mutuality-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    adminService.savePlanSettings(settings);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 3000);
  };

  const handleBulkCsvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = String(evt.target?.result || '');
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      // Formato esperado: Nombre,Correo,Telefono,Empresa
      const parsed = lines.slice(1).map((line) => {
        const [fullName, email, phone, company] = line.split(',').map((s) => (s || '').trim());
        return { fullName, email, phone, company };
      });
      const count = adminService.bulkImportAssociates(parsed);
      refreshData();
      setBulkMessage(`Se importaron ${count} asociados nuevos desde el archivo CSV.`);
      setTimeout(() => setBulkMessage(''), 5000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-brand-surface lg:flex">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden w-72 shrink-0 flex-col justify-between bg-brand-dark text-white lg:flex">
        <div>
          <div className="border-b border-white/10 p-6">
            <Link to="/">
              <BrandLogo variant="light" />
            </Link>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-amber/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-gold">
              <ShieldCheck className="h-3.5 w-3.5" />
              Panel de Administración
            </span>
          </div>

          <div className="p-4">
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-brand-blue text-white shadow-sm'
                        : 'text-blue-100 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-brand-gold' : ''}`} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 rounded-xl bg-white/5 p-3 text-xs">
            <p className="font-bold text-white">{user?.fullName}</p>
            <p className="text-blue-200">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-medium text-blue-200 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-brand-dark px-4 py-3 text-white lg:hidden">
        <div className="flex items-center gap-2">
          <Link to="/">
            <BrandLogo variant="light" />
          </Link>
          <span className="rounded-md bg-brand-amber px-2 py-0.5 text-[10px] font-bold uppercase">
            Admin
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-lg p-2 hover:bg-white/10"
          aria-label="Menú"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-b border-white/10 bg-brand-dark px-4 pb-4 pt-2 text-white lg:hidden">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    activeTab === item.id ? 'bg-brand-blue text-white' : 'text-blue-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 w-full rounded-xl border border-white/20 py-2 text-xs text-blue-100"
          >
            Cerrar sesión
          </button>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Header */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-brand-dark">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
              <p className="text-sm text-slate-500">
                Administración integral de {planConfig.companyName}
              </p>
            </div>
            <button
              type="button"
              onClick={refreshData}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Actualizar datos
            </button>
          </div>

          {/* KPI CARDS (Siempre visibles en Dashboard) */}
          {activeTab === 'dashboard' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Total Asociados</span>
                    <Users className="h-4 w-4 text-brand-blue" />
                  </div>
                  <p className="mt-2 font-display text-3xl font-extrabold text-brand-dark">
                    {kpis.total}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    <span className="font-semibold text-emerald-600">{kpis.active} activas</span> ·{' '}
                    <span className="font-semibold text-red-600">{kpis.inactive} inactivas</span>
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      Ingresos Cobrados
                    </span>
                    <DollarSign className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="mt-2 font-display text-3xl font-extrabold text-brand-blue">
                    {formatCurrency(kpis.totalRevenue, false)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Cuota vigente: {formatCurrency(settings.monthlyCost)}/mes
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      Eventos en Atención
                    </span>
                    <HeartHandshake className="h-4 w-4 text-brand-amber" />
                  </div>
                  <p className="mt-2 font-display text-3xl font-extrabold text-brand-dark">
                    {kpis.openEvents}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Suma asegurada: {formatCurrency(settings.insuredAmount, false)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      Tasa de Vigencia
                    </span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="mt-2 font-display text-3xl font-extrabold text-brand-dark">
                    {kpis.total > 0 ? Math.round((kpis.active / kpis.total) * 100) : 0}%
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Pólizas al corriente en línea</p>
                </div>
              </div>

              {/* Gráfica visual de Cobranza y Vigencia */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-brand-blue" />
                    <h2 className="font-display text-base font-bold text-brand-dark">
                      Proyección de Ingresos y Retención
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    Ingreso mensual recurrente (MRR):{' '}
                    <strong className="text-brand-blue">
                      {formatCurrency(kpis.active * settings.monthlyCost)}
                    </strong>
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-6 items-end gap-3 pt-4 sm:gap-5">
                  {[
                    { mes: 'Jul', pct: 45 },
                    { mes: 'Ago', pct: 58 },
                    { mes: 'Sep', pct: 64 },
                    { mes: 'Oct', pct: 76 },
                    { mes: 'Nov', pct: 88 },
                    { mes: 'Dic', pct: 100 },
                  ].map((bar) => (
                    <div key={bar.mes} className="flex flex-col items-center gap-2">
                      <div className="flex h-28 w-full items-end rounded-xl bg-slate-100 p-1">
                        <div
                          style={{ height: `${bar.pct}%` }}
                          className="w-full rounded-lg bg-gradient-to-t from-brand-blue to-brand-amber transition-all"
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-500">{bar.mes}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Resumen rápido de eventos y últimos pagos */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-brand-dark">
                      Eventos / Solicitudes Recientes
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('eventos')}
                      className="text-xs font-semibold text-brand-blue hover:underline"
                    >
                      Ver todos →
                    </button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {events.slice(0, 3).map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-brand-surface p-3.5"
                      >
                        <div>
                          <p className="text-sm font-bold text-brand-dark">{ev.beneficiaryName}</p>
                          <p className="text-xs text-slate-500">
                            {ev.relationship} · {ev.funeralHome}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            ev.status === 'Pagado a funeraria'
                              ? 'bg-emerald-100 text-emerald-700'
                              : ev.status === 'En coordinación'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {ev.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-brand-dark">
                      Últimos Pagos Registrados
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('pagos')}
                      className="text-xs font-semibold text-brand-blue hover:underline"
                    >
                      Ver cobranza →
                    </button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {payments.slice(0, 4).map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-brand-surface p-3.5"
                      >
                        <div>
                          <p className="text-sm font-bold text-brand-dark">{p.userName}</p>
                          <p className="text-xs text-slate-500">
                            {p.date} · {p.id}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-extrabold text-brand-blue">
                            {formatCurrency(p.amount, false)}
                          </p>
                          <span
                            className={`text-[11px] font-bold ${
                              p.status === 'Pagado' ? 'text-emerald-600' : 'text-red-600'
                            }`}
                          >
                            {p.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* MÓDULO: ASOCIADOS Y PÓLIZAS */}
          {activeTab === 'asociados' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar asociado, correo o póliza..."
                    className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-blue"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-brand-blue/30 bg-brand-blue/5 px-3.5 py-2 text-xs font-bold text-brand-blue hover:bg-brand-blue hover:text-white">
                    <Upload className="h-3.5 w-3.5" />
                    Alta masiva CSV
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleBulkCsvUpload}
                      className="hidden"
                    />
                  </label>
                  {[
                    { id: 'all', label: 'Todos' },
                    { id: 'activa', label: 'Activas' },
                    { id: 'inactiva', label: 'Inactivas' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                        statusFilter === f.id
                          ? 'bg-brand-blue text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {bulkMessage && (
                <div className="border-b border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs font-semibold text-emerald-700">
                  {bulkMessage}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-brand-surface text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Asociado</th>
                      <th className="px-5 py-3.5 font-semibold">Póliza</th>
                      <th className="px-5 py-3.5 font-semibold">Estado</th>
                      <th className="px-5 py-3.5 font-semibold">Próximo pago</th>
                      <th className="px-5 py-3.5 font-semibold">Familiares</th>
                      <th className="px-5 py-3.5 text-right font-semibold">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAssociates.map((a) => {
                      const active = a.policy?.status === 'activa';
                      return (
                        <tr key={a.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4">
                            <p className="font-bold text-brand-dark">{a.fullName}</p>
                            <p className="text-xs text-slate-500">
                              {a.email} · {a.phone}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-brand-blue">
                            {a.policy?.number}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            {active ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                                <CheckCircle2 className="h-3 w-3" />
                                Activa
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">
                                <AlertTriangle className="h-3 w-3" />
                                Inactiva
                              </span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600">
                            {a.policy?.nextPaymentDate}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600">
                            {a.beneficiaries?.length || 0} registrados
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right">
                            <div className="inline-flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleManualPayment(a)}
                                className="rounded-lg bg-brand-amber/15 px-2.5 py-1.5 text-xs font-bold text-brand-amber hover:bg-brand-amber hover:text-white"
                              >
                                + Registrar pago
                              </button>
                              <button
                                type="button"
                                onClick={() => handleTogglePolicy(a)}
                                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                                  active
                                    ? 'border-red-200 text-red-600 hover:bg-red-50'
                                    : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                                }`}
                              >
                                {active ? 'Suspender' : 'Activar'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MÓDULO: COBRANZA Y PAGOS */}
          {activeTab === 'pagos' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                <div className="flex gap-2">
                  {['all', 'Pagado', 'Fallido'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setPaymentFilter(st)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                        paymentFilter === st
                          ? 'bg-brand-blue text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st === 'all' ? 'Todos' : st}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-blue px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark"
                >
                  <Download className="h-3.5 w-3.5" />
                  Exportar CSV
                </button>
              </div>

              {bulkMessage && (
                <div className="border-b border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs font-semibold text-emerald-700">
                  {bulkMessage}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-brand-surface text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Fecha</th>
                      <th className="px-5 py-3.5 font-semibold">Folio</th>
                      <th className="px-5 py-3.5 font-semibold">Asociado</th>
                      <th className="px-5 py-3.5 font-semibold">Póliza</th>
                      <th className="px-5 py-3.5 font-semibold">Monto</th>
                      <th className="px-5 py-3.5 font-semibold">Método</th>
                      <th className="px-5 py-3.5 font-semibold">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600">
                          {p.date}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-brand-blue">
                          {p.id}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-brand-dark">{p.userName}</td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-slate-500">
                          {p.policyNumber}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-bold text-brand-dark">
                          {formatCurrency(p.amount)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600">
                          {p.method}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              p.status === 'Pagado'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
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

          {/* MÓDULO: EVENTOS / PAGO A FUNERARIAS */}
          {activeTab === 'eventos' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowEventForm(!showEventForm)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-amber px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-gold"
                >
                  <Plus className="h-4 w-4" />
                  Registrar nuevo evento
                </button>
              </div>

              {showEventForm && (
                <form
                  onSubmit={handleCreateEvent}
                  className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2"
                >
                  <input
                    type="text"
                    required
                    placeholder="Nombre del asociado titular"
                    value={newEvent.associateName}
                    onChange={(e) => setNewEvent({ ...newEvent, associateName: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Número de póliza (ej. MUT-2026-48219)"
                    value={newEvent.policyNumber}
                    onChange={(e) => setNewEvent({ ...newEvent, policyNumber: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Persona protegida / beneficiario"
                    value={newEvent.beneficiaryName}
                    onChange={(e) => setNewEvent({ ...newEvent, beneficiaryName: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
                  />
                  <select
                    value={newEvent.relationship}
                    onChange={(e) => setNewEvent({ ...newEvent, relationship: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
                  >
                    <option value="Titular">Titular</option>
                    {planConfig.eligibleRelatives.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Funeraria contratada"
                    value={newEvent.funeralHome}
                    onChange={(e) => setNewEvent({ ...newEvent, funeralHome: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-blue sm:col-span-2"
                  />
                  <div className="flex justify-end gap-2 sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => setShowEventForm(false)}
                      className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-brand-blue px-5 py-2 text-xs font-bold text-white"
                    >
                      Guardar evento
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand-blue">{ev.id}</span>
                        <span className="text-xs text-slate-400">· {ev.date}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            ev.status === 'Pagado a funeraria'
                              ? 'bg-emerald-100 text-emerald-700'
                              : ev.status === 'En coordinación'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {ev.status}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-brand-dark">
                        {ev.beneficiaryName}{' '}
                        <span className="text-xs font-medium text-slate-500">
                          ({ev.relationship})
                        </span>
                      </h3>
                      <p className="text-xs text-slate-600">
                        Titular: <strong>{ev.associateName}</strong> ({ev.policyNumber}) ·
                        Funeraria: <strong>{ev.funeralHome}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="block text-[11px] text-slate-400">Suma asegurada</span>
                        <span className="font-display text-base font-extrabold text-brand-blue">
                          {formatCurrency(ev.insuredAmount)}
                        </span>
                      </div>
                      {ev.status !== 'Pagado a funeraria' && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceEventStatus(ev)}
                          className="rounded-xl bg-brand-blue px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-dark"
                        >
                          {ev.status === 'Pendiente'
                            ? 'Iniciar coordinación'
                            : 'Marcar pagado a funeraria'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MÓDULO: CONFIGURACIÓN DEL PLAN */}
          {activeTab === 'configuracion' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-brand-dark">
                Parámetros Generales de la Póliza
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Ajusta los valores operativos del plan (en modo producción estos parámetros se
                sincronizan con tu tabla de configuración en Supabase).
              </p>

              <form onSubmit={handleSaveSettings} className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Cuota mensual fija ({planConfig.currency})
                  </label>
                  <input
                    type="number"
                    value={settings.monthlyCost}
                    onChange={(e) =>
                      setSettings({ ...settings, monthlyCost: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Suma asegurada ({planConfig.currency})
                  </label>
                  <input
                    type="number"
                    value={settings.insuredAmount}
                    onChange={(e) =>
                      setSettings({ ...settings, insuredAmount: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Límite de eventos por año
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={settings.eventsPerYear}
                    onChange={(e) =>
                      setSettings({ ...settings, eventsPerYear: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    WhatsApp de atención
                  </label>
                  <input
                    type="text"
                    value={settings.whatsappDisplay}
                    onChange={(e) => setSettings({ ...settings, whatsappDisplay: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2 sm:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
                  >
                    <Save className="h-4 w-4" />
                    Guardar configuración
                  </button>
                  {settingsSaved && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                      Configuración guardada
                    </span>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
