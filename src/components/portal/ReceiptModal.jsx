import React from 'react';
import { X, Printer, CheckCircle2 } from 'lucide-react';
import BrandLogo from '../BrandLogo';
import { planConfig, formatCurrency } from '../../config/planConfig';

export default function ReceiptModal({ payment, user, onClose }) {
  if (!payment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-base font-bold text-brand-dark">Comprobante de Pago</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between border-b border-slate-200 pb-5">
            <BrandLogo />
            <div className="text-right">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {payment.status}
              </span>
              <p className="mt-1 font-mono text-xs text-slate-500">{payment.id}</p>
            </div>
          </div>

          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Asociado</span>
              <span className="font-semibold text-brand-dark">{user.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Número de póliza</span>
              <span className="font-mono font-semibold text-brand-blue">{user.policy.number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Fecha de pago</span>
              <span className="font-medium text-slate-800">{payment.date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Concepto</span>
              <span className="text-right font-medium text-slate-800">{payment.concept}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Método de pago</span>
              <span className="font-medium text-slate-800">{payment.method}</span>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between rounded-xl bg-brand-surface p-4">
            <span className="text-sm font-semibold text-slate-600">Total pagado</span>
            <span className="text-xl font-extrabold text-brand-blue">
              {formatCurrency(payment.amount)}
            </span>
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            {planConfig.legalName} · Comprobante emitido electrónicamente desde el portal web.
          </p>
        </div>

        <div className="no-print flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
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
            className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            <Printer className="h-4 w-4" />
            Imprimir / Guardar PDF
          </button>
        </div>
      </div>
    </div>
  );
}
