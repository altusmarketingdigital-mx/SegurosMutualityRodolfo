import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    const referralCodeInput = String(body.referralCode || '').trim().toUpperCase();

    if (!fullName || !email || password.length < 6) {
      return NextResponse.json(
        { error: 'Nombre completo, correo válido y contraseña (mínimo 6 caracteres) son requeridos.' },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: 'Ya existe un asociado registrado con este correo electrónico.' },
        { status: 409 }
      );
    }

    // Buscar patrocinador por código (directos ilimitados bajo el patrocinador)
    let sponsor = referralCodeInput
      ? await prisma.user.findUnique({ where: { referralCode: referralCodeInput } })
      : null;

    if (!sponsor) {
      sponsor = await prisma.user.findFirst({
        where: { role: 'ASOCIADO' },
        orderBy: { createdAt: 'asc' },
      });
    }

    const sponsorNode = sponsor
      ? await prisma.networkNode.findUnique({ where: { userId: sponsor.id } })
      : null;

    const newReferralCode = `SOC${Math.floor(10000 + Math.random() * 89999)}`;
    const now = new Date();
    const periodKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const settings = await prisma.systemSetting.findUnique({ where: { id: 'default' } });
    const service = await prisma.service.findFirst({ where: { isActive: true } });

    const created = await prisma.user.create({
      data: {
        email,
        passwordHash: password, // Recomendación: reemplazar por bcrypt en producción
        fullName,
        phone,
        referralCode: newReferralCode,
        role: 'ASOCIADO',
        networkNode: {
          create: {
            sponsorId: sponsor?.id || null,
            placementId: sponsor?.id || null,
            depth: sponsorNode ? sponsorNode.depth + 1 : 0,
          },
        },
        memberships: {
          create: {
            periodKey,
            amountMxn: settings?.membershipPriceMxn ?? 500,
            status: 'PENDIENTE',
          },
        },
        ...(service
          ? {
              userServices: {
                create: {
                  serviceId: service.id,
                  status: 'EN_TRAMITE',
                  nssOrFolio: `FOLIO-${Math.floor(100000 + Math.random() * 900000)}`,
                },
              },
            }
          : {}),
      },
      include: {
        networkNode: true,
        memberships: true,
        userServices: true,
      },
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    console.error('Error en /api/auth/register:', err);
    return NextResponse.json({ error: 'No se pudo completar el registro.' }, { status: 500 });
  }
}
