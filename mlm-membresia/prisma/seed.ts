/**
 * ============================================================================
 * SEED INICIAL DE POSTGRESQL (PRISMA)
 * ============================================================================
 * Crea:
 * - Configuración global (Matriz 3x10, $500 MXN, 45% comisiones / 55% servicio)
 * - 10 reglas de comisión (N1: 10% ... N10: 1.5% = 45%)
 * - Rangos (Asociado, Líder, Director, Embajador)
 * - Servicio de valor real (Seguro Social / Salud / Protección)
 * - 1 usuario ADMIN + Red de ejemplo de 3 niveles completos (1 + 3 + 9 + 27 = 40 socios)
 */

import { PrismaClient, PlanMode, RankCode, UserRole, MembershipStatus, ServiceProcessStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed de plataforma MLM Membresía...');

  // 1. Configuración global
  await prisma.systemSetting.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      planMode: PlanMode.MATRIX_3X10,
      membershipPriceMxn: 500.0,
      maxCommissionPct: 45.0,
      operatingMarginPct: 55.0,
      fastStartMonths: 2,
      binaryCarryoverMax: 2,
    },
  });

  // 2. Reglas de comisión Matriz 3x10
  const matrixRules = [
    { level: 1, percentage: 10.0, maxPositions: 3 },
    { level: 2, percentage: 8.0, maxPositions: 9 },
    { level: 3, percentage: 6.0, maxPositions: 27 },
    { level: 4, percentage: 5.0, maxPositions: 81 },
    { level: 5, percentage: 4.0, maxPositions: 243 },
    { level: 6, percentage: 3.0, maxPositions: 729 },
    { level: 7, percentage: 3.0, maxPositions: 2187 },
    { level: 8, percentage: 2.5, maxPositions: 6561 },
    { level: 9, percentage: 2.0, maxPositions: 19683 },
    { level: 10, percentage: 1.5, maxPositions: 59049 },
  ];

  for (const r of matrixRules) {
    await prisma.commissionRule.upsert({
      where: { planMode_level: { planMode: PlanMode.MATRIX_3X10, level: r.level } },
      update: { percentage: r.percentage, maxPositions: r.maxPositions },
      create: { planMode: PlanMode.MATRIX_3X10, ...r },
    });
  }

  // 3. Rangos
  const ranks = [
    { code: RankCode.ASOCIADO, name: 'Asociado', maxDepthLevel: 1, minActiveDirects: 0, sortOrder: 1 },
    { code: RankCode.LIDER, name: 'Líder', maxDepthLevel: 3, minActiveDirects: 3, sortOrder: 2 },
    { code: RankCode.DIRECTOR, name: 'Director', maxDepthLevel: 6, minActiveDirects: 3, minLeaderDirects: 2, sortOrder: 3 },
    { code: RankCode.EMBAJADOR, name: 'Embajador', maxDepthLevel: 10, minActiveDirects: 3, minLeaderDirects: 3, minDirectorDirects: 1, sortOrder: 4 },
  ];

  for (const rk of ranks) {
    await prisma.rank.upsert({
      where: { code: rk.code },
      update: rk,
      create: { planMode: PlanMode.MATRIX_3X10, ...rk },
    });
  }

  // 4. Servicio de valor real
  const service = await prisma.service.upsert({
    where: { code: 'SEGURO_SOCIAL_PROTECCION' },
    update: {},
    create: {
      code: 'SEGURO_SOCIAL_PROTECCION',
      name: 'Cobertura Integral (Seguro Social, Salud y Protección)',
      description: 'Beneficio real independiente al reclutamiento: gestión de seguridad social, asistencia médica y protección familiar.',
      monthlyCost: 275.0,
    },
  });

  // 5. Usuario ADMIN
  await prisma.user.upsert({
    where: { email: 'admin@redproteccion.mx' },
    update: {},
    create: {
      email: 'admin@redproteccion.mx',
      passwordHash: 'Admin1234!', // En producción usar bcrypt/argon2
      fullName: 'Dirección General',
      phone: '+52 55 1000 0000',
      referralCode: 'ADMIN01',
      role: UserRole.ADMIN,
    },
  });

  // 6. Red de ejemplo Matriz 3x10 (3 niveles completos: 1 raíz + 3 N1 + 9 N2 + 27 N3 = 40 socios)
  const periodKey = '2026-12';
  const root = await prisma.user.upsert({
    where: { email: 'director@redproteccion.mx' },
    update: {},
    create: {
      email: 'director@redproteccion.mx',
      passwordHash: 'Demo1234!',
      fullName: 'Carlos Mendoza Rivera',
      phone: '+52 55 4100 1000',
      referralCode: 'CARLOS01',
      role: UserRole.ASOCIADO,
      currentRank: RankCode.DIRECTOR,
      clabe: '012180001234567890',
      bankName: 'BBVA',
    },
  });

  await prisma.networkNode.upsert({
    where: { userId: root.id },
    update: {},
    create: { userId: root.id, depth: 0 },
  });

  await prisma.membership.upsert({
    where: { userId_periodKey: { userId: root.id, periodKey } },
    update: {},
    create: {
      userId: root.id,
      periodKey,
      amountMxn: 500,
      status: MembershipStatus.ACTIVA,
      paidAt: new Date(),
    },
  });

  await prisma.userService.upsert({
    where: { userId_serviceId: { userId: root.id, serviceId: service.id } },
    update: {},
    create: {
      userId: root.id,
      serviceId: service.id,
      status: ServiceProcessStatus.ACTIVO,
      nssOrFolio: 'NSS-10293847561',
    },
  });

  let counter = 1;
  const level1Users = [];
  for (let i = 1; i <= 3; i++) {
    const u = await prisma.user.upsert({
      where: { email: `lider${i}@redproteccion.mx` },
      update: {},
      create: {
        email: `lider${i}@redproteccion.mx`,
        passwordHash: 'Demo1234!',
        fullName: `Líder Nivel 1 - ${i}`,
        referralCode: `LIDER0${i}`,
        role: UserRole.ASOCIADO,
        currentRank: RankCode.LIDER,
      },
    });
    await prisma.networkNode.upsert({
      where: { userId: u.id },
      update: {},
      create: { userId: u.id, sponsorId: root.id, placementId: root.id, depth: 1 },
    });
    await prisma.membership.upsert({
      where: { userId_periodKey: { userId: u.id, periodKey } },
      update: {},
      create: { userId: u.id, periodKey, amountMxn: 500, status: MembershipStatus.ACTIVA, paidAt: new Date() },
    });
    level1Users.push(u);

    // 3 hijos por cada Nivel 1 (= 9 en Nivel 2)
    for (let j = 1; j <= 3; j++) {
      const idx2 = counter++;
      const u2 = await prisma.user.upsert({
        where: { email: `socio_n2_${idx2}@redproteccion.mx` },
        update: {},
        create: {
          email: `socio_n2_${idx2}@redproteccion.mx`,
          passwordHash: 'Demo1234!',
          fullName: `Asociado N2 #${idx2}`,
          referralCode: `SOCN2${idx2}`,
          role: UserRole.ASOCIADO,
          currentRank: RankCode.ASOCIADO,
        },
      });
      await prisma.networkNode.upsert({
        where: { userId: u2.id },
        update: {},
        create: { userId: u2.id, sponsorId: u.id, placementId: u.id, depth: 2 },
      });
      await prisma.membership.upsert({
        where: { userId_periodKey: { userId: u2.id, periodKey } },
        update: {},
        create: {
          userId: u2.id,
          periodKey,
          amountMxn: 500,
          status: idx2 === 5 ? MembershipStatus.PENDIENTE : MembershipStatus.ACTIVA,
          paidAt: idx2 === 5 ? null : new Date(),
        },
      });

      // 3 hijos por cada Nivel 2 (= 27 en Nivel 3)
      for (let k = 1; k <= 3; k++) {
        const idx3 = `${idx2}_${k}`;
        const u3 = await prisma.user.upsert({
          where: { email: `socio_n3_${idx3}@redproteccion.mx` },
          update: {},
          create: {
            email: `socio_n3_${idx3}@redproteccion.mx`,
            passwordHash: 'Demo1234!',
            fullName: `Asociado N3 #${idx3}`,
            referralCode: `SOCN3${idx2}${k}`,
            role: UserRole.ASOCIADO,
            currentRank: RankCode.ASOCIADO,
          },
        });
        await prisma.networkNode.upsert({
          where: { userId: u3.id },
          update: {},
          create: { userId: u3.id, sponsorId: u2.id, placementId: u2.id, depth: 3 },
        });
        await prisma.membership.upsert({
          where: { userId_periodKey: { userId: u3.id, periodKey } },
          update: {},
          create: {
            userId: u3.id,
            periodKey,
            amountMxn: 500,
            status: MembershipStatus.ACTIVA,
            paidAt: new Date(),
          },
        });
      }
    }
  }

  console.log('Seed completado con éxito: 1 Admin + 40 Asociados en Matriz 3x10.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
