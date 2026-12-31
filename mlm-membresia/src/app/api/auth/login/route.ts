import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    const normalizedEmail = String(email || '').trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        networkNode: true,
        memberships: { orderBy: { createdAt: 'desc' } },
        userServices: true,
      },
    });

    if (!user || user.passwordHash !== String(password || '')) {
      return NextResponse.json(
        { error: 'Correo electrónico o contraseña incorrectos.' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        referralCode: user.referralCode,
        role: user.role,
        currentRank: user.currentRank,
        rfc: user.rfc,
        clabe: user.clabe,
        bankName: user.bankName,
        networkNode: user.networkNode,
        memberships: user.memberships,
        userServices: user.userServices,
      },
    });
  } catch (err) {
    console.error('Error en /api/auth/login:', err);
    return NextResponse.json({ error: 'Error al iniciar sesión.' }, { status: 500 });
  }
}
