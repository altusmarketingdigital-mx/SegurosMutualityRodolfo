import { planConfig } from '../config/planConfig';

export const STORAGE_KEYS = {
  USERS: 'mutuality_demo_users_v2',
  SESSION: 'mutuality_demo_session_v2',
};

function addDays(baseDate, days) {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function getInitialDemoUsers() {
  const today = new Date();

  return [
    {
      id: 'usr_admin_root',
      role: 'admin',
      email: 'admin@mutuality.mx',
      password: 'Admin1234!',
      fullName: 'Dirección Operativa Mutuality',
      phone: planConfig.whatsappDisplay,
      address: 'Oficina Central Seguros Mutuality',
      company: planConfig.companyName,
      createdAt: addDays(today, -180),
      policy: null,
      payments: [],
      beneficiaries: [],
    },
    {
      id: 'usr_demo_active',
      role: 'client',
      email: 'demo@mutuality.mx',
      password: 'Demo1234!',
      fullName: 'Laura Elena Martínez Gómez',
      phone: '+52 55 4821 9034',
      address: 'Av. Insurgentes Sur 1458, Col. Actipan, Benito Juárez, CDMX',
      company: 'Asociación de Profesionistas del Valle',
      createdAt: addDays(today, -95),
      policy: {
        number: 'MUT-2026-48219',
        status: 'activa', // 'activa' | 'inactiva'
        monthlyCost: planConfig.monthlyCost,
        insuredAmount: planConfig.insuredAmount,
        nextPaymentDate: addDays(today, 18),
        autoRenew: true,
        eventsUsedThisYear: 0,
        eventsLimitPerYear: planConfig.eventsPerYear,
        activatedAt: addDays(today, -95),
      },
      payments: [
        {
          id: 'PAY-2026-0094',
          date: addDays(today, -12),
          concept: 'Mensualidad Póliza Asistencia Funeraria',
          amount: planConfig.monthlyCost,
          method: 'Tarjeta •••• 4242 (Suscripción)',
          status: 'Pagado',
        },
        {
          id: 'PAY-2026-0061',
          date: addDays(today, -42),
          concept: 'Mensualidad Póliza Asistencia Funeraria',
          amount: planConfig.monthlyCost,
          method: 'Tarjeta •••• 4242 (Suscripción)',
          status: 'Pagado',
        },
        {
          id: 'PAY-2026-0028',
          date: addDays(today, -72),
          concept: 'Afiliación y primera mensualidad',
          amount: planConfig.monthlyCost,
          method: 'Tarjeta •••• 4242',
          status: 'Pagado',
        },
      ],
      beneficiaries: [
        {
          id: 'ben_1',
          fullName: 'Carlos Alberto Ruiz Martínez',
          relationship: 'Cónyuge',
          phone: '+52 55 3910 2281',
        },
        {
          id: 'ben_2',
          fullName: 'Sofía Ruiz Martínez',
          relationship: 'Hijos',
          phone: '+52 55 7120 4490',
        },
        {
          id: 'ben_3',
          fullName: 'María del Carmen Gómez',
          relationship: 'Padres',
          phone: '+52 55 2198 6612',
        },
      ],
    },
    {
      id: 'usr_demo_pending',
      role: 'client',
      email: 'pendiente@mutuality.mx',
      password: 'Demo1234!',
      fullName: 'Roberto Hernández Silva',
      phone: '+52 33 1892 4410',
      address: 'Calle Reforma 320, Guadalajara, Jalisco',
      company: '',
      createdAt: addDays(today, -65),
      policy: {
        number: 'MUT-2026-73905',
        status: 'inactiva',
        monthlyCost: planConfig.monthlyCost,
        insuredAmount: planConfig.insuredAmount,
        nextPaymentDate: addDays(today, -4),
        autoRenew: false,
        eventsUsedThisYear: 0,
        eventsLimitPerYear: planConfig.eventsPerYear,
        activatedAt: addDays(today, -65),
      },
      payments: [
        {
          id: 'PAY-2026-0088',
          date: addDays(today, -4),
          concept: 'Mensualidad Póliza Asistencia Funeraria',
          amount: planConfig.monthlyCost,
          method: 'Tarjeta •••• 8819',
          status: 'Fallido',
        },
        {
          id: 'PAY-2026-0041',
          date: addDays(today, -35),
          concept: 'Mensualidad Póliza Asistencia Funeraria',
          amount: planConfig.monthlyCost,
          method: 'Tarjeta •••• 8819',
          status: 'Pagado',
        },
      ],
      beneficiaries: [
        {
          id: 'ben_4',
          fullName: 'Ana Patricia Hernández Silva',
          relationship: 'Hermanos',
          phone: '+52 33 2910 1184',
        },
      ],
    },
  ];
}

export function getInitialDemoEvents() {
  const today = new Date();
  return [
    {
      id: 'EVT-2026-104',
      date: addDays(today, -6),
      associateName: 'Laura Elena Martínez Gómez',
      policyNumber: 'MUT-2026-48219',
      beneficiaryName: 'Jorge Martínez López',
      relationship: 'Padres',
      funeralHome: 'Funeraria Gayosso Félix Cuevas',
      insuredAmount: planConfig.insuredAmount,
      status: 'En coordinación',
      notes: 'Documentación recibida. En proceso de transferencia directa a la funeraria.',
    },
  ];
}
