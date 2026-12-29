import React, { useState } from 'react';
import {
  CreditCard,
  Repeat,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { planConfig, formatCurrency } from '../../config/planConfig';
import { paymentService } from '../../services/paymentService';

export default function OnlinePaymentPanel({ user, onPaymentSuccess, isOnboarding = false }) {
  const [method, setMethod] = useState('subscription'); // 'subscription' | 'card' | 'transfer'
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('424');
  const [processing, setProcessing] = useState(false);
  const [successPayment, setSuccessPayment] = useState(null);

  const handlePay = async (e) => {
    e.preventDefault();
    setProcessing(true);
    setSuccessPayment(null);

    const last4 = cardNumber.replace(/\D/g, '').slice(-4) || '4242';
    const methodLabel =
      method === 'subscription'
        ? `Tarjeta •••• ${last4} (Suscripción)`
        : method === 'card'
          ? `Tarjeta •••• ${last4}`
          : 'Transferencia SPEI en línea';

    try {
      const { updatedUser, payment } = await paymentService.processMonthlyPayment(user, {
        methodLabel,
        enableAutoRenew: method === 'subscription',
      });
      setSuccessPayment(payment);
      onPaymentSuccess(updatedUser, payment);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-brand-dark">
            {isOnboarding
              ? 'Completa tu primer pago para activar tu póliza'
              : 'Realizar pago mensual en línea'}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Pasarela segura preparada para Stripe / Mercado Pago
            {planConfig.demoMode && ' (Checkout simulado en Modo Demo)'}.
          </p>
        </div>
        <div className="rounded-xl bg-brand-blue/5 px-4 py-2 text-right">
          <span className="block text-[11px] font-semibold uppercase text-slate-500">
            Total a pagar
          </span>
          <span className="text-xl font-extrabold text-brand-blue">
            {formatCurrency(planConfig.monthlyCost)}
          </span>
        </div>
      </div>

      {successPayment && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="font-bold">¡Pago confirmado! Tu póliza está Activa.</p>
            <p className="mt-0.5 text-xs">
              Folio <strong>{successPayment.id}</strong> registrado en tu historial de pagos.
            </p>
          </div>
        </div>
      )}

      {/* Selector de método */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          {
            id: 'subscription',
            label: 'Suscripción mensual',
            sub: 'Cargo automático',
            icon: Repeat,
          },
          {
            id: 'card',
            label: 'Tarjeta débito / crédito',
            sub: 'Pago único del mes',
            icon: CreditCard,
          },
          {
            id: 'transfer',
            label: 'Transferencia SPEI',
            sub: 'Confirmación en línea',
            icon: Landmark,
          },
        ].map((opt) => {
          const Icon = opt.icon;
          const selected = method === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMethod(opt.id)}
              className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                selected
                  ? 'border-brand-blue bg-brand-blue/5 ring-2 ring-brand-blue/15'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  selected ? 'bg-brand-blue text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <span className="block text-xs font-bold text-brand-dark">{opt.label}</span>
                <span className="block text-[11px] text-slate-500">{opt.sub}</span>
              </div>
            </button>
          );
        })}
      </div>

      <form onSubmit={handlePay} className="mt-5 space-y-4">
        {method !== 'transfer' ? (
          <div className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-6">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Número de tarjeta
              </label>
              <input
                type="text"
                required
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Vencimiento</label>
              <input
                type="text"
                required
                value={cardExpiry}
                onChange={(e) => setCardExpiry(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-700">CVV</label>
              <input
                type="text"
                required
                value={cardCvc}
                onChange={(e) => setCardCvc(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-blue"
              />
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-brand-surface p-4 text-sm text-slate-700">
            <p className="font-semibold text-brand-dark">Referencia SPEI en línea</p>
            <p className="mt-1 text-xs text-slate-600">
              CLABE interbancaria demo: <strong className="font-mono">012180001234567890</strong>{' '}
              · Referencia: <strong className="font-mono">{user.policy.number}</strong>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Al presionar el botón inferior en modo demo se simulará la confirmación inmediata del
              pago.
            </p>
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-4 pt-2 sm:flex-row">
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <Lock className="h-3.5 w-3.5 text-brand-blue" />
            Conexión cifrada SSL · Sin cargos ocultos
          </p>
          <button
            type="submit"
            disabled={processing}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-amber px-6 py-3 text-sm font-bold text-white shadow-md shadow-brand-amber/20 transition hover:bg-brand-gold disabled:opacity-60 sm:w-auto"
          >
            <ShieldCheck className="h-4 w-4" />
            {processing
              ? 'Procesando pago...'
              : `Pagar ${formatCurrency(planConfig.monthlyCost)} ahora`}
          </button>
        </div>
      </form>
    </div>
  );
}
