'use client';

import {
  ClosingSummary,
  EngineMemberInput,
  MembershipStatus,
  ServiceProcessStatus,
  SystemSettings,
  UserRole,
} from './mlm/types';
import { DEFAULT_SYSTEM_SETTINGS, runMonthlyClosing } from './mlm/commissionEngine';

export interface Beneficiary {
  id: string;
  fullName: string;
  relationship: string;
  phone: string;
}

export interface DemoUser {
  id: string;
  email: string;
  password: string;
  fullName: string;
  phone: string;
  referralCode: string;
  role: UserRole;
  sponsorId: string | null;
  placementId: string | null;
  leg?: 'LEFT' | 'RIGHT' | null;
  depth: number;
  membershipStatus: MembershipStatus;
  monthsActive: number;
  serviceStatus: ServiceProcessStatus;
  nssOrFolio: string;
  rfc: string;
  clabe: string;
  bankName: string;
  beneficiaries: Beneficiary[];
  payments: Array<{
    id: string;
    periodKey: string;
    date: string;
    amountMxn: number;
    method: string;
    status: 'PAGADO' | 'PENDIENTE';
  }>;
}

export interface ClosedPeriodRecord {
  id: string;
  periodKey: string;
  closedAt: string;
  summary: ClosingSummary;
}

const KEYS = {
  USERS: 'mlm_demo_users_v1',
  SETTINGS: 'mlm_demo_settings_v1',
  PERIODS: 'mlm_demo_periods_v1',
  SESSION: 'mlm_demo_session_v1',
};

function buildInitialUsers(): DemoUser[] {
  const users: DemoUser[] = [
    {
      id: 'u_admin',
      email: 'admin@redproteccion.mx',
      password: 'Admin1234!',
      fullName: 'Dirección General',
      phone: '+52 55 1000 0000',
      referralCode: 'ADMIN01',
      role: 'ADMIN',
      sponsorId: null,
      placementId: null,
      depth: 0,
      membershipStatus: 'ACTIVA',
      monthsActive: 12,
      serviceStatus: 'ACTIVO',
      nssOrFolio: 'ADMIN-001',
      rfc: 'DGE900101AAA',
      clabe: '',
      bankName: '',
      beneficiaries: [],
      payments: [],
    },
    {
      id: 'u_root',
      email: 'director@redproteccion.mx',
      password: 'Demo1234!',
      fullName: 'Carlos Mendoza Rivera',
      phone: '+52 55 4100 1000',
      referralCode: 'CARLOS01',
      role: 'ASOCIADO',
      sponsorId: null,
      placementId: null,
      depth: 0,
      membershipStatus: 'ACTIVA',
      monthsActive: 6,
      serviceStatus: 'ACTIVO',
      nssOrFolio: 'NSS-10293847561',
      rfc: 'MERC850412HDF',
      clabe: '012180001234567890',
      bankName: 'BBVA',
      beneficiaries: [
        { id: 'b1', fullName: 'Elena Vargas de Mendoza', relationship: 'Cónyuge', phone: '+52 55 4100 1001' },
        { id: 'b2', fullName: 'Mateo Mendoza Vargas', relationship: 'Hijo', phone: '+52 55 4100 1002' },
      ],
      payments: [
        { id: 'PAG-2026-1201', periodKey: '2026-12', date: '2026-12-03', amountMxn: 500, method: 'Tarjeta •••• 4242', status: 'PAGADO' },
        { id: 'PAG-2026-1101', periodKey: '2026-11', date: '2026-11-03', amountMxn: 500, method: 'Tarjeta •••• 4242', status: 'PAGADO' },
      ],
    },
  ];

  const l1Names = ['Sofía Ramírez Cruz', 'Alejandro Torres Gil', 'Valeria Morales Peña'];
  let n2Counter = 1;

  for (let i = 0; i < 3; i++) {
    const l1Id = `u_l1_${i + 1}`;
    users.push({
      id: l1Id,
      email: `lider${i + 1}@redproteccion.mx`,
      password: 'Demo1234!',
      fullName: l1Names[i],
      phone: `+52 55 4200 100${i + 1}`,
      referralCode: `LIDER0${i + 1}`,
      role: 'ASOCIADO',
      sponsorId: 'u_root',
      placementId: 'u_root',
      leg: i === 0 ? 'LEFT' : 'RIGHT',
      depth: 1,
      membershipStatus: 'ACTIVA',
      monthsActive: i === 2 ? 1 : 4, // LIDER03 en mes 1 => Bono Inicio Rápido semanal
      serviceStatus: 'ACTIVO',
      nssOrFolio: `NSS-2049182730${i + 1}`,
      rfc: '',
      clabe: `01218000998877660${i + 1}`,
      bankName: 'Santander',
      beneficiaries: [],
      payments: [
        { id: `PAG-L1-${i + 1}`, periodKey: '2026-12', date: '2026-12-04', amountMxn: 500, method: 'SPEI', status: 'PAGADO' },
      ],
    });

    for (let j = 1; j <= 3; j++) {
      const idx2 = n2Counter++;
      const l2Id = `u_l2_${idx2}`;
      const isInactiveDemo = idx2 === 5; // 1 socio inactivo en N2 para demostrar compresión dinámica
      users.push({
        id: l2Id,
        email: `socio_n2_${idx2}@redproteccion.mx`,
        password: 'Demo1234!',
        fullName: `Asociado N2 #${idx2}`,
        phone: `+52 55 4300 20${String(idx2).padStart(2, '0')}`,
        referralCode: `SOCN2${idx2}`,
        role: 'ASOCIADO',
        sponsorId: l1Id,
        placementId: l1Id,
        leg: j === 1 ? 'LEFT' : 'RIGHT',
        depth: 2,
        membershipStatus: isInactiveDemo ? 'PENDIENTE' : 'ACTIVA',
        monthsActive: 3,
        serviceStatus: isInactiveDemo ? 'SUSPENDIDO' : 'ACTIVO',
        nssOrFolio: `NSS-30551900${String(idx2).padStart(2, '0')}`,
        rfc: '',
        clabe: '',
        bankName: '',
        beneficiaries: [],
        payments: isInactiveDemo
          ? []
          : [{ id: `PAG-L2-${idx2}`, periodKey: '2026-12', date: '2026-12-05', amountMxn: 500, method: 'Tarjeta', status: 'PAGADO' }],
      });

      for (let k = 1; k <= 3; k++) {
        const l3Id = `u_l3_${idx2}_${k}`;
        users.push({
          id: l3Id,
          email: `socio_n3_${idx2}_${k}@redproteccion.mx`,
          password: 'Demo1234!',
          fullName: `Asociado N3 #${idx2}.${k}`,
          phone: `+52 55 4400 ${idx2}${k}00`,
          referralCode: `SOCN3${idx2}${k}`,
          role: 'ASOCIADO',
          sponsorId: l2Id,
          placementId: l2Id,
          leg: k === 1 ? 'LEFT' : 'RIGHT',
          depth: 3,
          membershipStatus: 'ACTIVA',
          monthsActive: 2,
          serviceStatus: 'ACTIVO',
          nssOrFolio: `NSS-409910${idx2}${k}`,
          rfc: '',
          clabe: '',
          bankName: '',
          beneficiaries: [],
          payments: [
            { id: `PAG-L3-${idx2}-${k}`, periodKey: '2026-12', date: '2026-12-06', amountMxn: 500, method: 'Tarjeta', status: 'PAGADO' },
          ],
        });
      }
    }
  }

  return users;
}

export const demoStore = {
  getUsers(): DemoUser[] {
    if (typeof window === 'undefined') return buildInitialUsers();
    const raw = localStorage.getItem(KEYS.USERS);
    if (!raw) {
      const init = buildInitialUsers();
      localStorage.setItem(KEYS.USERS, JSON.stringify(init));
      return init;
    }
    return JSON.parse(raw);
  },

  saveUsers(users: DemoUser[]) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },

  getSettings(): SystemSettings {
    if (typeof window === 'undefined') return DEFAULT_SYSTEM_SETTINGS;
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) {
      localStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_SYSTEM_SETTINGS));
      return DEFAULT_SYSTEM_SETTINGS;
    }
    return JSON.parse(raw);
  },

  saveSettings(settings: SystemSettings) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  getClosedPeriods(): ClosedPeriodRecord[] {
    if (typeof window === 'undefined') return [];
    const raw = localStorage.getItem(KEYS.PERIODS);
    return raw ? JSON.parse(raw) : [];
  },

  saveClosedPeriod(record: ClosedPeriodRecord) {
    const list = this.getClosedPeriods().filter((p) => p.periodKey !== record.periodKey);
    const updated = [record, ...list];
    if (typeof window !== 'undefined') {
      localStorage.setItem(KEYS.PERIODS, JSON.stringify(updated));
    }
    return updated;
  },

  getSessionUser(): DemoUser | null {
    if (typeof window === 'undefined') return null;
    const uid = localStorage.getItem(KEYS.SESSION);
    if (!uid) return null;
    return this.getUsers().find((u) => u.id === uid) || null;
  },

  setSession(userId: string | null) {
    if (typeof window === 'undefined') return;
    if (userId) localStorage.setItem(KEYS.SESSION, userId);
    else localStorage.removeItem(KEYS.SESSION);
  },

  toEngineInputs(users: DemoUser[]): EngineMemberInput[] {
    return users
      .filter((u) => u.role === 'ASOCIADO')
      .map((u) => ({
        id: u.id,
        fullName: u.fullName,
        sponsorId: u.sponsorId,
        placementId: u.placementId,
        leg: u.leg,
        isActiveThisPeriod: u.membershipStatus === 'ACTIVA',
        monthsActive: u.monthsActive,
      }));
  },

  simulateClosing(periodKey: string): ClosingSummary {
    const users = this.getUsers();
    const settings = this.getSettings();
    return runMonthlyClosing(periodKey, this.toEngineInputs(users), settings);
  },

  registerUser(payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    referralCode?: string;
  }): DemoUser {
    const users = this.getUsers();
    const email = payload.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('Ya existe un asociado con este correo electrónico.');
    }

    const sponsor = payload.referralCode
      ? users.find(
          (u) => u.referralCode.toUpperCase() === payload.referralCode!.trim().toUpperCase()
        )
      : users.find((u) => u.id === 'u_root');

    // Directos ilimitados: colocación directa bajo el patrocinador (mínimo 3 para calificar a rangos)
    const placementId = sponsor?.id || null;

    const parent = users.find((u) => u.id === placementId);
    const code = `SOC${Math.floor(10000 + Math.random() * 89999)}`;

    const newUser: DemoUser = {
      id: `u_${Date.now()}`,
      email,
      password: payload.password,
      fullName: payload.fullName.trim(),
      phone: payload.phone.trim(),
      referralCode: code,
      role: 'ASOCIADO',
      sponsorId: sponsor?.id || null,
      placementId,
      depth: parent ? parent.depth + 1 : 0,
      membershipStatus: 'PENDIENTE',
      monthsActive: 1,
      serviceStatus: 'EN_TRAMITE',
      nssOrFolio: `FOLIO-${Math.floor(100000 + Math.random() * 900000)}`,
      rfc: '',
      clabe: '',
      bankName: '',
      beneficiaries: [],
      payments: [],
    };

    users.push(newUser);
    this.saveUsers(users);
    this.setSession(newUser.id);
    return newUser;
  },
};
