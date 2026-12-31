import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CreditCard,
  ReceiptText,
  UserCog,
  Users,
  HeartHandshake,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  ShieldCheck,
  Download,
  Plus,
  Trash2,
  Save,
  Menu,
  X,
  PhoneCall,
  UserPlus,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import OnlinePaymentPanel from '../components/portal/OnlinePaymentPanel';
import ReceiptModal from '../components/portal/ReceiptModal';
import PolicyCertificateModal from '../components/portal/PolicyCertificateModal';
import SupportEventModal from '../components/portal/SupportEventModal';
import { useAuth } from '../context/AuthContext';
import { planConfig, formatCurrency, getWhatsAppUrl } from '../config/planConfig';
import { paymentService } from '../services/paymentService';
import { authService } from '../services/authService';

const navItems = [
  { id: 'resumen', label: 'Resumen de Póliza', icon: LayoutDashboard },
  { id: 'pagos', label: 'Pagos en Línea', icon: CreditCard },
  { id: 'historial', label: 'Historial de Pagos', icon: ReceiptText },
  { id: 'datos', label: 'Datos del Asociado', icon: UserCog },
  { id: 'beneficiarios', label: 'Familiares Elegibles', icon: Users },
  { id: 'asociados', label: 'Mis Asociados Directos', icon: UserPlus },
];

export default function ClientPortalPage() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') || 'resumen';
  const isOnboarding = searchParams.get('onboarding') === '1';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);

  // Estado para formulario de datos del asociado
  const [profileForm, setProfileForm] = useState({
    fullName: user.fullName || '',
    email: user.email || '',
    phone: user.phone || '',
    address: user.address || '',
    company: user.company || '',
  });
  const [profileSaved, setProfileSaved] = useState(false);

  // Estado para agregar familiar elegible
  const [newRelative, setNewRelative] = useState({
    fullName: '',
    relationship: 'Cónyuge',
    phone: '',
  });

  // Estado para asociados directos y enlace de referido
  const [directAssociates, setDirectAssociates] = useState(() =>
    authService.getDirectAssociates(user.id)
  );
  const [newDirect, setNewDirect] = useState({ fullName: '', phone: '', email: '' });
  const [directError, setDirectError] = useState('');
  const [directSuccess, setDirectSuccess] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const myReferralCode = user.referralCode || `REF-${user.policy.number.slice(-5)}`;
  const myReferralUrl = `${window.location.origin}/registro?ref=${myReferralCode}`;

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(myReferralUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleRegisterDirect = (e) => {
    e.preventDefault();
    setDirectError('');
    setDirectSuccess('');
    try {
      const created = authService.registerDirectAssociate(user, newDirect);
      setDirectAssociates(authService.getDirectAssociates(user.id));
      setNewDirect({ fullName: '', phone: '', email: '' });
      setDirectSuccess(
        `Asociado ${created.fullName} registrado con póliza ${created.policy.number} (clave temporal: Mutuality2026!).`
      );
    } catch (err) {
      setDirectError(err.message || 'No se pudo registrar al asociado directo.');
    }
  };

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && navItems.some((n) => n.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    setSearchParams({ tab: tabId });
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handlePaymentSuccess = (updatedUser) => {
    updateUser(updatedUser);
  };

  const handleSimulateSuspension = () => {
    const updated = paymentService.simulateMissedPayment(user);
    updateUser(updated);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateUser({
      ...user,
      ...profileForm,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleAddRelative = (e) => {
    e.preventDefault();
    if (!newRelative.fullName.trim()) return;
    const updated = {
      ...user,
      beneficiaries: [
        ...user.beneficiaries,
        {
          id: `ben_${Date.now()}`,
          fullName: newRelative.fullName.trim(),
          relationship: newRelative.relationship,
          phone: newRelative.phone.trim(),
        },
      ],
    };
    updateUser(updated);
    setNewRelative({ fullName: '', relationship: 'Cónyuge', phone: '' });
  };

  const handleRemoveRelative = (id) => {
    updateUser({
      ...user,
      beneficiaries: user.beneficiaries.filter((b) => b.id !== id),
    });
  };

  const isActive = user.policy.status === 'activa';
  const eventsAvailable = Math.max(
    0,
    user.policy.eventsLimitPerYear - user.policy.eventsUsedThisYear
  );

  return (
    <div className="min-h-screen bg-brand-surface lg:flex">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden w-72 shrink-0 flex-col justify-between bg-brand-dark text-white lg:flex">
        <div>
          <div className="border-b border-white/10 p-6">
            <Link to="/">
              <BrandLogo variant="light" />
            </Link>
          </div>

          <div className="p-4">
            <div className="mb-4 rounded-xl bg-white/5 p-3.5">
              <p className="truncate text-sm font-bold text-white">{user.fullName}</p>
              <p className="mt-0.5 font-mono text-xs text-blue-200">{user.policy.number}</p>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchTab(item.id)}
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

        <div className="space-y-2 border-t border-white/10 p-4">
          <button
            type="button"
            onClick={() => setSupportOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-amber px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-gold"
          >
            <HeartHandshake className="h-4 w-4" />
            Solicitar Servicio
          </button>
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
        <Link to="/">
          <BrandLogo variant="light" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-lg p-2 hover:bg-white/10"
          aria-label="Menú"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="border-b border-white/10 bg-brand-dark px-4 pb-5 pt-2 text-white lg:hidden">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active ? 'bg-brand-blue text-white' : 'text-blue-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="mt-4 flex gap-2 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setSupportOpen(true);
              }}
              className="flex-1 rounded-xl bg-brand-amber px-3 py-2.5 text-xs font-bold text-white"
            >
              Solicitar Servicio
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-white/20 px-3 py-2.5 text-xs text-blue-100"
            >
              Salir
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Header contextual */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-extrabold text-brand-dark">
                Hola, {user.fullName.split(' ')[0]}
              </h1>
              <p className="text-sm text-slate-500">
                Póliza <span className="font-mono font-semibold">{user.policy.number}</span> ·
                Gestión en línea
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setCertificateOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-blue/25 bg-white px-3.5 py-2 text-xs font-semibold text-brand-blue hover:bg-brand-blue/5"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Certificado PDF / QR
              </button>
              <a
                href={getWhatsAppUrl(
                  `Hola ${planConfig.companyName}, soy ${user.fullName} (Póliza ${user.policy.number}) y necesito soporte.`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <PhoneCall className="h-3.5 w-3.5 text-emerald-600" />
                Soporte WhatsApp
              </a>
              <button
                type="button"
                onClick={() => switchTab('pagos')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-amber px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-gold"
              >
                <CreditCard className="h-3.5 w-3.5" />
                Realizar pago mensual ahora
              </button>
            </div>
          </div>

          {/* Alerta si la póliza está inactiva */}
          {!isActive && (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <div>
                  <p className="text-sm font-bold text-red-800">
                    Tu póliza se encuentra Inactiva — Pago pendiente
                  </p>
                  <p className="mt-0.5 text-xs text-red-700">
                    El beneficio de asistencia funeraria se suspende automáticamente al dejar de
                    pagar. Realiza tu pago mensual en línea para reactivarla al instante.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => switchTab('pagos')}
                className="shrink-0 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
              >
                Reactivar ahora
              </button>
            </div>
          )}

          {/* 1. RESUMEN DE PÓLIZA (CARDS SUPERIORES) */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {/* Estado */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-semibold text-slate-500">Estado de la póliza</span>
              <div className="mt-2.5">
                {isActive ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Activa
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Inactiva - Pago pendiente
                  </span>
                )}
              </div>
              <p className="mt-3 text-[11px] text-slate-500">
                {isActive
                  ? 'Tus pagos están al corriente.'
                  : 'Requiere pago en línea para reactivar.'}
              </p>
            </div>

            {/* Cuota mensual */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-semibold text-slate-500">Plan y cuota mensual</span>
              <p className="mt-2 text-2xl font-extrabold text-brand-dark">
                {formatCurrency(planConfig.monthlyCost, false)}
                <span className="text-xs font-medium text-slate-500"> / mes</span>
              </p>
              <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-brand-blue" />
                Próximo pago: <strong>{user.policy.nextPaymentDate}</strong>
              </p>
            </div>

            {/* Suma asegurada */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-semibold text-slate-500">Suma asegurada</span>
              <p className="mt-2 text-2xl font-extrabold text-brand-blue">
                {formatCurrency(planConfig.insuredAmount, false)}
              </p>
              <p className="mt-2 text-[11px] text-slate-500">
                Pago directo a la funeraria contratada.
              </p>
            </div>

            {/* Eventos disponibles */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-semibold text-slate-500">
                Eventos disponibles este año
              </span>
              <p className="mt-2 text-2xl font-extrabold text-brand-dark">
                {eventsAvailable} / {user.policy.eventsLimitPerYear}
                <span className="ml-1.5 text-xs font-semibold text-brand-amber">
                  {eventsAvailable > 0 ? 'disponible' : 'utilizado'}
                </span>
              </p>
              <p className="mt-2 text-[11px] text-slate-500">
                Transferible a cónyuge, hijos, padres o hermanos.
              </p>
            </div>
          </div>

          {/* CONTENIDO POR PESTAÑA */}
          {activeTab === 'resumen' && (
            <div className="space-y-6">
              <OnlinePaymentPanel
                user={user}
                onPaymentSuccess={handlePaymentSuccess}
                isOnboarding={isOnboarding}
              />

              {/* Controles útiles en modo demo */}
              {planConfig.demoMode && isActive && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-300 bg-white/70 px-5 py-3.5 text-xs text-slate-600">
                  <span>
                    <strong>Modo Demo:</strong> ¿Quieres probar cómo se ve la póliza cuando se deja
                    de pagar?
                  </span>
                  <button
                    type="button"
                    onClick={handleSimulateSuspension}
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 font-semibold text-red-700 hover:bg-red-100"
                  >
                    Simular suspensión por falta de pago
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'pagos' && (
            <OnlinePaymentPanel
              user={user}
              onPaymentSuccess={handlePaymentSuccess}
              isOnboarding={isOnboarding}
            />
          )}

          {activeTab === 'historial' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-6 py-4">
                <h2 className="text-lg font-bold text-brand-dark">Historial de Pagos</h2>
                <p className="text-xs text-slate-500">
                  Descarga tus comprobantes en formato imprimible o PDF en cualquier momento.
                </p>
              </div>

              {user.payments.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  Aún no tienes pagos registrados. Realiza tu primer pago en línea para activar tu
                  póliza.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-brand-surface text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-6 py-3.5 font-semibold">Fecha</th>
                        <th className="px-6 py-3.5 font-semibold">Folio / ID</th>
                        <th className="px-6 py-3.5 font-semibold">Concepto</th>
                        <th className="px-6 py-3.5 font-semibold">Monto</th>
                        <th className="px-6 py-3.5 font-semibold">Método</th>
                        <th className="px-6 py-3.5 font-semibold">Estado</th>
                        <th className="px-6 py-3.5 text-right font-semibold">Comprobante</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {user.payments.map((pay) => (
                        <tr key={pay.id} className="hover:bg-slate-50/80">
                          <td className="whitespace-nowrap px-6 py-4 text-slate-700">{pay.date}</td>
                          <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-semibold text-brand-blue">
                            {pay.id}
                          </td>
                          <td className="px-6 py-4 text-slate-700">{pay.concept}</td>
                          <td className="whitespace-nowrap px-6 py-4 font-bold text-brand-dark">
                            {formatCurrency(pay.amount)}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-600">
                            {pay.method}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                pay.status === 'Pagado'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : pay.status === 'Pendiente'
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {pay.status}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-right">
                            {pay.status === 'Pagado' ? (
                              <button
                                type="button"
                                onClick={() => setSelectedReceipt(pay)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-brand-blue hover:bg-brand-blue hover:text-white"
                              >
                                <Download className="h-3.5 w-3.5" />
                                Recibo
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'datos' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-brand-dark">Datos del Asociado</h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Mantén actualizada tu información de contacto para agilizar cualquier atención.
              </p>

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Nombre completo
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Teléfono / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Empresa / Asociación (opcional)
                    </label>
                    <input
                      type="text"
                      value={profileForm.company}
                      onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Dirección completa
                  </label>
                  <input
                    type="text"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    placeholder="Calle, número, colonia, ciudad y C.P."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
                  >
                    <Save className="h-4 w-4" />
                    Guardar cambios
                  </button>
                  {profileSaved && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                      Datos actualizados
                    </span>
                  )}
                </div>
              </form>
            </div>
          )}

          {activeTab === 'beneficiarios' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-brand-dark">
                      Familiares / Beneficiarios Elegibles
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Registra a tus familiares cercanos (<strong>cónyuge, hijos, padres o hermanos</strong>)
                      para agilizar la transmisión del beneficio en caso de un evento.
                    </p>
                  </div>
                  <ShieldCheck className="hidden h-7 w-7 shrink-0 text-brand-blue sm:block" />
                </div>

                <form
                  onSubmit={handleAddRelative}
                  className="mt-5 grid gap-3 rounded-xl bg-brand-surface p-4 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      required
                      value={newRelative.fullName}
                      onChange={(e) => setNewRelative({ ...newRelative, fullName: e.target.value })}
                      placeholder="Nombre completo del familiar"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      value={newRelative.relationship}
                      onChange={(e) =>
                        setNewRelative({ ...newRelative, relationship: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-blue"
                    >
                      {planConfig.eligibleRelatives.map((rel) => (
                        <option key={rel} value={rel}>
                          {rel}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="tel"
                      value={newRelative.phone}
                      onChange={(e) => setNewRelative({ ...newRelative, phone: e.target.value })}
                      placeholder="Teléfono"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-blue"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-brand-blue px-3 py-2 text-sm font-bold text-white hover:bg-brand-dark"
                    >
                      <Plus className="h-4 w-4" />
                      Agregar
                    </button>
                  </div>
                </form>

                <div className="mt-5 divide-y divide-slate-100">
                  {user.beneficiaries.length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                      Aún no has registrado familiares elegibles.
                    </p>
                  ) : (
                    user.beneficiaries.map((ben) => (
                      <div
                        key={ben.id}
                        className="flex items-center justify-between gap-4 py-3.5"
                      >
                        <div>
                          <p className="text-sm font-bold text-brand-dark">{ben.fullName}</p>
                          <p className="text-xs text-slate-500">
                            <span className="font-semibold text-brand-blue">
                              {ben.relationship}
                            </span>
                            {ben.phone ? ` · ${ben.phone}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveRelative(ben.id)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          aria-label="Eliminar familiar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'asociados' && (
            <div className="space-y-6">
              {/* Enlace de referido personal */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-brand-dark">
                      Tu Enlace de Invitación (Asociados Directos)
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Mínimo <strong>3 directos activos</strong> para avanzar de rango, pero puedes
                      registrar <strong>los directos que quieras</strong> (sin límite).
                    </p>
                  </div>
                  <span className="rounded-full bg-brand-blue/10 px-3 py-1 font-mono text-xs font-bold text-brand-blue">
                    Código: {myReferralCode}
                  </span>
                </div>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="text"
                    readOnly
                    value={myReferralUrl}
                    className="flex-1 rounded-xl border border-slate-200 bg-brand-surface px-3.5 py-2.5 font-mono text-xs text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={handleCopyReferral}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-blue px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-dark"
                  >
                    {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copiedLink ? 'Copiado' : 'Copiar enlace'}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `Te invito a afiliarte a ${planConfig.companyName} con mi enlace directo: ${myReferralUrl}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1EBE5D]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Compartir por WhatsApp
                  </a>
                </div>
              </div>

              {/* Formulario para registrar directo manualmente */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-base font-bold text-brand-dark">
                  Registrar un Asociado Directo ahora
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Regístralo aquí directamente o envíale tu enlace de arriba para que se afilie solo.
                </p>

                {directError && (
                  <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                    {directError}
                  </div>
                )}
                {directSuccess && (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
                    {directSuccess}
                  </div>
                )}

                <form
                  onSubmit={handleRegisterDirect}
                  className="mt-4 grid gap-3 rounded-xl bg-brand-surface p-4 sm:grid-cols-12"
                >
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      required
                      value={newDirect.fullName}
                      onChange={(e) => setNewDirect({ ...newDirect, fullName: e.target.value })}
                      placeholder="Nombre completo del asociado"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="tel"
                      required
                      value={newDirect.phone}
                      onChange={(e) => setNewDirect({ ...newDirect, phone: e.target.value })}
                      placeholder="Teléfono / WhatsApp"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="email"
                      required
                      value={newDirect.email}
                      onChange={(e) => setNewDirect({ ...newDirect, email: e.target.value })}
                      placeholder="Correo electrónico"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-brand-amber px-3 py-2 text-sm font-bold text-white hover:bg-brand-gold"
                    >
                      <UserPlus className="h-4 w-4" />
                      Registrar
                    </button>
                  </div>
                </form>

                {/* Lista de asociados directos */}
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Directos registrados: <strong>{directAssociates.length}</strong> (mínimo 3
                      para calificar, sin tope)
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {directAssociates.length === 0 ? (
                      <p className="py-6 text-center text-sm text-slate-500">
                        Aún no tienes asociados directos registrados. Registra el primero arriba o
                        comparte tu enlace.
                      </p>
                    ) : (
                      directAssociates.map((assoc) => (
                        <div
                          key={assoc.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                        >
                          <div>
                            <p className="text-sm font-bold text-brand-dark">{assoc.fullName}</p>
                            <p className="text-xs text-slate-500">
                              <span className="font-mono font-semibold text-brand-blue">
                                {assoc.policy?.number}
                              </span>{' '}
                              · {assoc.email} · {assoc.phone}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              assoc.policy?.status === 'activa'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {assoc.policy?.status === 'activa' ? 'Activa' : 'Pago pendiente'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <ReceiptModal
        payment={selectedReceipt}
        user={user}
        onClose={() => setSelectedReceipt(null)}
      />
      <PolicyCertificateModal
        open={certificateOpen}
        user={user}
        onClose={() => setCertificateOpen(false)}
      />
      <SupportEventModal
        open={supportOpen}
        user={user}
        onClose={() => setSupportOpen(false)}
      />
    </div>
  );
}
