import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DEFAULT_MATRIX_3X10_RULES, runMonthlyClosing } from '@/lib/mlm/commissionEngine';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const now = new Date();
    const periodKey =
      searchParams.get('period') ||
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const [users, settings, rules] = await Promise.all([
      prisma.user.findMany({
        where: { role: 'ASOCIADO' },
        include: {
          networkNode: true,
          memberships: { where: { periodKey } },
          userServices: true,
        },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.systemSetting.findUnique({ where: { id: 'default' } }),
      prisma.commissionRule.findMany({
        where: { planMode: 'MATRIX_3X10' },
        orderBy: { level: 'asc' },
      }),
    ]);

    const engineMembers = users.map((u) => ({
      id: u.id,
      fullName: u.fullName,
      sponsorId: u.networkNode?.sponsorId ?? null,
      placementId: u.networkNode?.placementId ?? null,
      leg: u.networkNode?.leg ?? null,
      isActiveThisPeriod: u.memberships.some((m) => m.status === 'ACTIVA'),
      monthsActive: 1,
    }));

    const summary = runMonthlyClosing(periodKey, engineMembers, {
      planMode: settings?.planMode ?? 'MATRIX_3X10',
      membershipPriceMxn: Number(settings?.membershipPriceMxn ?? 500),
      maxCommissionPct: Number(settings?.maxCommissionPct ?? 45),
      operatingMarginPct: Number(settings?.operatingMarginPct ?? 55),
      fastStartMonths: settings?.fastStartMonths ?? 2,
      binaryCarryoverMax: settings?.binaryCarryoverMax ?? 2,
      matrixRules:
        rules.length > 0
          ? rules.map((r) => ({
              level: r.level,
              percentage: Number(r.percentage),
              maxPositions: r.maxPositions,
            }))
          : DEFAULT_MATRIX_3X10_RULES,
    });

    return NextResponse.json({ periodKey, associatesCount: users.length, summary });
  } catch (err) {
    console.error('Error en /api/admin/overview:', err);
    return NextResponse.json({ error: 'No se pudo consultar la base de datos.' }, { status: 500 });
  }
}
