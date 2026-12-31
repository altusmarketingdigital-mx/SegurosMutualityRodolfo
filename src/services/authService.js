/**
 * ============================================================================
 * SERVICIO DE AUTENTICACIÓN (Demo / Supabase Ready)
 * ============================================================================
 * En modo demo (`planConfig.demoMode === true`), gestiona usuarios y sesiones
 * en `localStorage` con cuentas de prueba preconfiguradas.
 *
 * Para conectar con Supabase Auth en producción:
 * 1. Instala `@supabase/supabase-js` y crea `src/lib/supabaseClient.js`.
 * 2. Reemplaza los bloques de demo por `supabase.auth.signInWithPassword`,
 *    `supabase.auth.signUp` y `supabase.auth.signOut`.
 */

import { planConfig } from '../config/planConfig';
import { getInitialDemoUsers, STORAGE_KEYS } from './mockData';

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

export const authService = {
  getSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
      if (!raw) return null;
      const { userId } = JSON.parse(raw);
      const users = loadUsers();
      return users.find((u) => u.id === userId) || null;
    } catch {
      return null;
    }
  },

  async login(email, password) {
    // Simulación de latencia de red
    await new Promise((r) => setTimeout(r, 350));

    const users = loadUsers();
    const normalizedEmail = email.trim().toLowerCase();
    const user = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );

    if (!user) {
      throw new Error('Correo electrónico o contraseña incorrectos.');
    }

    localStorage.setItem(
      STORAGE_KEYS.SESSION,
      JSON.stringify({ userId: user.id, loggedInAt: new Date().toISOString() })
    );

    return user;
  },

  async register({ fullName, phone, email, password, company = '', referralCode = '' }) {
    await new Promise((r) => setTimeout(r, 400));

    const users = loadUsers();
    const normalizedEmail = email.trim().toLowerCase();

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('Ya existe una cuenta registrada con este correo electrónico.');
    }

    const cleanRef = referralCode.trim().toUpperCase();
    const sponsor = cleanRef
      ? users.find((u) => (u.referralCode || '').toUpperCase() === cleanRef)
      : null;

    const now = new Date();
    const policyNumber = `MUT-${now.getFullYear()}-${String(Math.floor(10000 + Math.random() * 89999))}`;
    const myReferralCode = `REF-${String(Math.floor(10000 + Math.random() * 89999))}`;

    const newUser = {
      id: `usr_${Date.now()}`,
      role: 'client',
      email: normalizedEmail,
      password,
      fullName: fullName.trim(),
      phone: phone.trim(),
      address: '',
      company: company.trim(),
      referralCode: myReferralCode,
      sponsorId: sponsor ? sponsor.id : null,
      createdAt: now.toISOString(),
      policy: {
        number: policyNumber,
        status: 'inactiva', // Inicia inactiva hasta completar el primer pago en línea
        monthlyCost: planConfig.monthlyCost,
        insuredAmount: planConfig.insuredAmount,
        nextPaymentDate: now.toISOString().split('T')[0],
        autoRenew: false,
        eventsUsedThisYear: 0,
        eventsLimitPerYear: planConfig.eventsPerYear,
        activatedAt: null,
      },
      payments: [],
      beneficiaries: [],
    };

    users.push(newUser);
    saveUsers(users);
    localStorage.setItem(
      STORAGE_KEYS.SESSION,
      JSON.stringify({ userId: newUser.id, loggedInAt: now.toISOString() })
    );

    return newUser;
  },

  async logout() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  },

  updateUserRecord(updatedUser) {
    const users = loadUsers();
    const idx = users.findIndex((u) => u.id === updatedUser.id);
    if (idx !== -1) {
      users[idx] = updatedUser;
      saveUsers(users);
    }
    return updatedUser;
  },

  getAllUsers() {
    return loadUsers().filter((u) => u.role !== 'admin');
  },

  getDirectAssociates(sponsorId) {
    const users = loadUsers();
    return users.filter((u) => u.sponsorId === sponsorId);
  },

  registerDirectAssociate(sponsor, { fullName, phone, email }) {
    const users = loadUsers();
    const normalizedEmail = email.trim().toLowerCase();

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('Ya existe un asociado registrado con este correo electrónico.');
    }

    const now = new Date();
    const policyNumber = `MUT-${now.getFullYear()}-${String(Math.floor(10000 + Math.random() * 89999))}`;
    const refCode = `REF-${String(Math.floor(10000 + Math.random() * 89999))}`;

    const newAssociate = {
      id: `usr_${Date.now()}`,
      role: 'client',
      email: normalizedEmail,
      password: 'Mutuality2026!',
      fullName: fullName.trim(),
      phone: phone.trim(),
      address: '',
      company: sponsor.company || '',
      referralCode: refCode,
      sponsorId: sponsor.id,
      createdAt: now.toISOString(),
      policy: {
        number: policyNumber,
        status: 'inactiva',
        monthlyCost: planConfig.monthlyCost,
        insuredAmount: planConfig.insuredAmount,
        nextPaymentDate: now.toISOString().split('T')[0],
        autoRenew: false,
        eventsUsedThisYear: 0,
        eventsLimitPerYear: planConfig.eventsPerYear,
        activatedAt: null,
      },
      payments: [],
      beneficiaries: [],
    };

    users.push(newAssociate);
    saveUsers(users);
    return newAssociate;
  },
};
