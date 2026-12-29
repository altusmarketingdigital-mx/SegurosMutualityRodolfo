import React, { useState } from 'react';
import { X, PhoneCall, CheckCircle2, HeartHandshake } from 'lucide-react';
import { planConfig, formatCurrency, getWhatsAppUrl } from '../../config/planConfig';
import { adminService } from '../../services/adminService';

export default function SupportEventModal({ open, user, onClose }) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    beneficiaryName: '',
    relationship: 'Cónyuge',
    funeralHome: '',
    notes: '',
  });

  if (!open) return null;

  const isActive = user.policy.status === 'activa';

  const handleSubmit = (e) => {
    e.preventDefault();
    adminService.createEvent({
      associateName: user.fullName,
      policyNumber: user.policy.number,
      beneficiaryName: form.beneficiaryName,
      relationship: form.relationship,
      funeralHome: form.funeralHome,
      notes: form.notes,
    });
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-brand-blue px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-brand-gold" />
            <h3 className="text-base font-bold">Solicitar Servicio / Activar Póliza</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-blue-100 hover:bg-white/10"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {!isActive ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p className="font-bold">Tu póliza se encuentra Inactiva / Pago pendiente.</p>
              <p className="mt-1">
                Recuerda que el beneficio únicamente está activo mientras tu suscripción mensual
                esté al corriente. Realiza tu pago en línea para reactivarla.
              </p>
            </div>
          ) : submitted ? (
            <div className="py-4 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h4 className="mt-4 text-lg font-bold text-brand-dark">Solicitud recibida</h4>
              <p className="mt-2 text-sm text-slate-600">
                Nuestro equipo de atención 24/7 se comunicará contigo de inmediato al{' '}
                <strong>{user.phone}</strong> para coordinar el pago directo de{' '}
                <strong>{formatCurrency(planConfig.insuredAmount)}</strong> a la funeraria.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  onClose();
                }}
                className="mt-6 rounded-xl bg-brand-blue px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Cerrar
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-slate-600">
                Estamos contigo en este momento. Compártenos los datos básicos o contáctanos
                directamente por WhatsApp para atención inmediata 24/7.
              </p>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nombre de la persona a proteger
                </label>
                <input
                  type="text"
                  required
                  value={form.beneficiaryName}
                  onChange={(e) => setForm({ ...form, beneficiaryName: e.target.value })}
                  placeholder="Nombre completo"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Parentesco
                  </label>
                  <select
                    value={form.relationship}
                    onChange={(e) => setForm({ ...form, relationship: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
                  >
                    <option value="Titular">Titular (Asociado)</option>
                    {planConfig.eligibleRelatives.map((rel) => (
                      <option key={rel} value={rel}>
                        {rel}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Funeraria (si ya elegiste una)
                  </label>
                  <input
                    type="text"
                    value={form.funeralHome}
                    onChange={(e) => setForm({ ...form, funeralHome: e.target.value })}
                    placeholder="Nombre de la funeraria"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Comentarios adicionales
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Teléfono alterno, ciudad o indicaciones..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
                />
              </div>

              <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-brand-amber px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-gold"
                >
                  Enviar solicitud de atención
                </button>
                <a
                  href={getWhatsAppUrl(
                    `Hola ${planConfig.companyName}, soy ${user.fullName} (Póliza ${user.policy.number}) y necesito activar el servicio de asistencia funeraria.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <PhoneCall className="h-4 w-4" />
                  WhatsApp 24/7
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
