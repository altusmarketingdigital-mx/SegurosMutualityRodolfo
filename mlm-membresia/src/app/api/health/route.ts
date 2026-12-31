import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'mlm-membresia-proteccion',
    demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== 'false',
    timestamp: new Date().toISOString(),
  });
}
