/**
 * ============================================================================
 * SERVICIO DE PAGOS EN LÍNEA (Stripe / Mercado Pago Ready)
 * ============================================================================
 * En modo demo simula el procesamiento de pago mensual/suscripción, genera un
 * folio único, registra el comprobante en el historial y activa la póliza.
 *
 * Para conectar en producción:
 * - Stripe: llama a tu endpoint `/api/create-checkout-session` (Vercel Functions)
 *   para crear una Checkout Session en modo `subscription` y redirige al cliente.
 * - Mercado Pago: llama a `/api/create-preapproval` para crear una suscripción
 *   mensual recurrente y redirige a `init_point`.
 */

import { planConfig } from '../config/planConfig';
import { authService } from './authService';

export const paymentService = {
  async processMonthlyPayment(user, { methodLabel, enableAutoRenew = false }) {
    // Simulación de procesamiento con pasarela
    await new Promise((r) => setTimeout(r, 900));

    const now = new Date();
    const nextDate = new Date(now);
    nextDate.setMonth(nextDate.getMonth() + 1);

    const folio = `PAY-${now.getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;

    const newPayment = {
      id: folio,
      date: now.toISOString().split('T')[0],
      concept:
        user.payments.length === 0
          ? 'Afiliación y primera mensualidad'
          : 'Mensualidad Póliza Asistencia Funeraria',
      amount: planConfig.monthlyCost,
      method: methodLabel,
      status: 'Pagado',
    };

    const updatedUser = {
      ...user,
      policy: {
        ...user.policy,
        status: 'activa',
        monthlyCost: planConfig.monthlyCost,
        insuredAmount: planConfig.insuredAmount,
        nextPaymentDate: nextDate.toISOString().split('T')[0],
        autoRenew: enableAutoRenew || user.policy.autoRenew,
        activatedAt: user.policy.activatedAt || now.toISOString().split('T')[0],
      },
      payments: [newPayment, ...user.payments],
    };

    authService.updateUserRecord(updatedUser);

    return { updatedUser, payment: newPayment };
  },

  /**
   * Utilidad solo para demostración: permite simular la suspensión automática
   * cuando se deja de pagar la mensualidad.
   */
  simulateMissedPayment(user) {
    const updatedUser = {
      ...user,
      policy: {
        ...user.policy,
        status: 'inactiva',
        autoRenew: false,
      },
    };
    return authService.updateUserRecord(updatedUser);
  },
};
