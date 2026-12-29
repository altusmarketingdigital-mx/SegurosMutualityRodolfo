import React from 'react';
import { X, Printer, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';
import BrandLogo from '../BrandLogo';
import { planConfig, formatCurrency } from '../../config/planConfig';

export default function PolicyCertificateModal({ open, user, onClose }) {
  if (!open || !user) return null;

  const isActive = user.policy.status === 'activa';
  const verifyUrl = `${window.location.origin}/verificar?poliza=${encodeURIComponent(
    user.policy.number
  )}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&color=004482&data=${encodeURIComponent(
    verifyUrl
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Barra superior (no se imprime) */}
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-brand-blue" />
            <h3 className="font-display text-base font-bold text-brand-dark">
              Certificado Oficial de Póliza
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cuerpo imprimible */}
        <div className="p-6 sm:p-8">
          <div className="overflow-hidden rounded-2xl border-2 border-brand-blue/20">
            <div className="h-2 w-full bg-gradient-to-r from-brand-blue via-brand-amber to-brand-gold" />

            <div className="p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
                <BrandLogo />
                <div className="sm:text-right">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Carátula de Póliza
                  </p>
                  <p className="font-mono text-lg font-extrabold text-brand-blue">
                    {user.policy.number}
                  </p>
                  {isActive ? (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Vigente / Activa
                    </span>
                  ) : (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Inactiva - Pago pendiente
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-12">
                <div className="space-y-3 text-sm sm:col-span-8">
                  <div>
                    <span className="block text-[11px] font-semibold uppercase text-slate-400">
                      Asociado Titular
                    </span>
                    <span className="font-bold text-brand-dark">{user.fullName}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="block text-[11px] font-semibold uppercase text-slate-400">
                        Suma Asegurada
                      </span>
                      <span className="font-display text-base font-extrabold text-brand-blue">
                        {formatCurrency(planConfig.insuredAmount)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase text-slate-400">
                        Límite Anual
                      </span>
                      <span className="font-bold text-brand-dark">
                        {planConfig.eventsPerYear} evento / año
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="block text-[11px] font-semibold uppercase text-slate-400">
                        Cuota Mensual
                      </span>
                      <span className="font-semibold text-slate-800">
                        {formatCurrency(planConfig.monthlyCost)} / mes
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase text-slate-400">
                        Próximo Pago
                      </span>
                      <span className="font-semibold text-slate-800">
                        {user.policy.nextPaymentDate}
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11px] font-semibold uppercase text-slate-400">
                      Beneficio Transferible a Familiares Registrados
                    </span>
                    {user.beneficiaries?.length > 0 ? (
                      <ul className="mt-1 space-y-0.5 text-xs text-slate-700">
                        {user.beneficiaries.map((b) => (
                          <li key={b.id}>
                            • <strong>{b.fullName}</strong> ({b.relationship})
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Cónyuge, hijos, padres o hermanos elegibles.
                      </p>
                    )}
                  </div>
                </div>

                {/* Código QR de verificación */}
                <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-brand-surface p-3.5 text-center sm:col-span-4">
                  <img
                    src={qrUrl}
                    alt="QR de verificación de póliza"
                    className="h-28 w-28 rounded-lg bg-white p-1 shadow-sm"
                  />
                  <p className="mt-2 text-[10px] font-semibold leading-tight text-slate-600">
                    Escanea para verificar vigencia en tiempo real
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-brand-surface p-3.5 text-[11px] leading-relaxed text-slate-600">
                <strong>Condición de vigencia:</strong> Este certificado ampara el pago directo de{' '}
                <strong>{formatCurrency(planConfig.insuredAmount)}</strong> a la funeraria
                contratada únicamente mientras la suscripción mensual se encuentre al corriente en
                la plataforma web.
              </div>
            </div>
          </div>
        </div>

        {/* Acciones */}
        <div className="no-print flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cerrar
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-2 text-sm font-bold text-white hover:bg-brand-dark"
          >
            <Printer className="h-4 w-4" />
            Imprimir / Guardar PDF
          </button>
        </div>
      </div>
    </div>
  );
}
