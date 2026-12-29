/**
 * ============================================================================
 * SERVICIO DE ADMINISTRACIÓN (Demo / Supabase Ready)
 * ============================================================================
 * Gestiona asociados, pólizas, cobranza global, eventos/siniestros (pago
 * directo a funerarias) y configuración del plan en modo demo con localStorage.
 */

import { planConfig } from '../config/planConfig';
import { STORAGE_KEYS, getInitialDemoUsers, getInitialDemoEvents } from './mockData';

const EVENTS_KEY = 'mutuality_demo_events_v1';
const SETTINGS_KEY = 'mutuality_demo_settings_v1';

function loadUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) {
      const initial = getInitialDemoUsers();
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return getInitialDemoUsers();
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function loadEvents() {
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (!raw) {
      const initial = getInitialDemoEvents();
      localStorage.setItem(EVENTS_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return getInitialDemoEvents();
  }
}

function saveEvents(events) {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
}

export const adminService = {
  getAllAssociates() {
    return loadUsers().filter((u) => u.role !== 'admin');
  },

  togglePolicyStatus(userId, newStatus) {
    const users = loadUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) return null;

    users[idx] = {
      ...users[idx],
      policy: {
        ...users[idx].policy,
        status: newStatus,
      },
    };
    saveUsers(users);
    return users[idx];
  },

  registerManualPayment(userId, { amount, method = 'Transferencia / Ventanilla', concept }) {
    const users = loadUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) return null;

    const now = new Date();
    const nextDate = new Date(now);
    nextDate.setMonth(nextDate.getMonth() + 1);

    const payment = {
      id: `PAY-${now.getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
      date: now.toISOString().split('T')[0],
      concept: concept || 'Mensualidad registrada por Administración',
      amount: Number(amount) || planConfig.monthlyCost,
      method,
      status: 'Pagado',
    };

    users[idx] = {
      ...users[idx],
      policy: {
        ...users[idx].policy,
        status: 'activa',
        nextPaymentDate: nextDate.toISOString().split('T')[0],
      },
      payments: [payment, ...users[idx].payments],
    };

    saveUsers(users);
    return { user: users[idx], payment };
  },

  getAllPayments() {
    const associates = this.getAllAssociates();
    const all = [];
    associates.forEach((u) => {
      (u.payments || []).forEach((p) => {
        all.push({
          ...p,
          userId: u.id,
          userName: u.fullName,
          policyNumber: u.policy?.number || '—',
        });
      });
    });
    return all.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  },

  getEvents() {
    return loadEvents();
  },

  createEvent({ associateName, policyNumber, beneficiaryName, relationship, funeralHome, notes }) {
    const events = loadEvents();
    const now = new Date();
    const newEvent = {
      id: `EVT-${now.getFullYear()}-${String(Math.floor(100 + Math.random() * 900))}`,
      date: now.toISOString().split('T')[0],
      associateName,
      policyNumber,
      beneficiaryName,
      relationship,
      funeralHome: funeralHome || 'Por asignar por Mutuality',
      insuredAmount: planConfig.insuredAmount,
      status: 'Pendiente', // 'Pendiente' | 'En coordinación' | 'Pagado a funeraria'
      notes: notes || '',
    };
    const updated = [newEvent, ...events];
    saveEvents(updated);
    return newEvent;
  },

  updateEventStatus(eventId, newStatus) {
    const events = loadEvents();
    const updated = events.map((ev) => (ev.id === eventId ? { ...ev, status: newStatus } : ev));
    saveEvents(updated);
    return updated;
  },

  getPlanSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return {
      monthlyCost: planConfig.monthlyCost,
      insuredAmount: planConfig.insuredAmount,
      eventsPerYear: planConfig.eventsPerYear,
      whatsappDisplay: planConfig.whatsappDisplay,
      supportEmail: planConfig.supportEmail,
    };
  },

  savePlanSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return settings;
  },
};
