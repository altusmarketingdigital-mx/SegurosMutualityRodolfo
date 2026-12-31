import Link from 'next/link';
import {
  ShieldCheck,
  HeartPulse,
  Users,
  CheckCircle2,
  ArrowRight,
  Layers,
  Award,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_MATRIX_3X10_RULES } from '@/lib/mlm/commissionEngine';

export default function LandingPage({
  searchParams,
}: {
  searchParams?: { ref?: string };
}) {
  const refCode = searchParams?.ref || '';
  const registerHref = refCode ? `/registro?ref=${encodeURIComponent(refCode)}` : '/registro';

  return (
    <div className="min-h-screen bg-white text-brand-ink">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue text-white">
              <ShieldCheck className="h-6 w-6 text-brand-gold" />
            </div>
            <div className="leading-tight">
              <span className="block text-base font-extrabold text-brand-dark">
                Red Protección
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-brand-amber">
                Seguro Social · Salud · Membresía
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-brand-blue hover:bg-slate-100"
            >
              Iniciar sesión
            </Link>
            <Link
              href={registerHref}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-amber px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-gold"
            >
              Afiliarme ($500/mes)
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Banner de referido si viene ?ref=CODIGO */}
      {refCode && (
        <div className="bg-brand-blue px-4 py-2.5 text-center text-xs font-medium text-white">
          Has sido invitado con el código de patrocinador:{' '}
          <span className="rounded bg-white/15 px-2 py-0.5 font-mono font-bold text-brand-gold">
            {refCode.toUpperCase()}
          </span>
        </div>
      )}

      {/* Hero */}
      <section className="bg-gradient-to-b from-brand-surface to-white pb-16 pt-14 lg:pb-24 lg:pt-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-blue/15 bg-white px-3.5 py-1 text-xs font-semibold text-brand-blue shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-brand-amber" />
              Servicio independiente al reclutamiento · Transparencia financiera
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-brand-dark sm:text-5xl sm:leading-[1.12]">
              Protección real en salud y Seguro Social por{' '}
              <span className="text-brand-blue">$500 MXN al mes.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Accede a gestión de <strong>Seguro Social, asistencia médica y protección familiar</strong>{' '}
              con una cuota fija mensual. Puedes disfrutar únicamente del servicio sin obligación de
              patrocinar, o participar opcionalmente en nuestra <strong>Matriz 3×10</strong>.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={registerHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-amber px-6 py-3.5 text-base font-bold text-white shadow-md hover:bg-brand-gold"
              >
                Registrar mi membresía
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-base font-semibold text-brand-blue hover:bg-slate-50"
              >
                Entrar a mi Panel / Demo
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-blue">
                  Membresía Mensual Única
                </span>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                  55% Servicio · 45% Red
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="text-5xl font-extrabold text-brand-dark">$500</span>
                <span className="text-sm font-medium text-slate-500">MXN / mes</span>
              </div>

              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                {[
                  'Gestión de Seguro Social, salud y protección familiar ($275 MXN destinados a operación/servicio)',
                  '100% independiente al reclutamiento: úsalo solo por el beneficio',
                  'Plan opcional Matriz 3×10 con bolsa tope garantizada del 45% ($225 MXN)',
                  'Compresión dinámica y Bono de Inicio Rápido semanal (primeros 2 meses)',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-amber" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={registerHref}
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue px-5 py-3.5 text-sm font-bold text-white hover:bg-brand-dark"
              >
                Comenzar ahora
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Plan de Compensación Matriz 3x10 */}
      <section className="bg-brand-surface py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-amber">
              Plan Opcional de Compensación
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-brand-dark sm:text-3xl">
              Plan de 10 Niveles (Mínimo 3 Directos · Anchura Ilimitada)
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Cada membresía pagada ($500 MXN) distribuye como máximo $225 MXN (45%) en 10 niveles.
              Mínimo 3 directos activos para avanzar de rango, pero puedes patrocinar los directos que desees.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-7">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-dark text-xs uppercase text-blue-100">
                  <tr>
                    <th className="px-4 py-3">Nivel</th>
                    <th className="px-4 py-3">% BV</th>
                    <th className="px-4 py-3">Comisión / Socio</th>
                    <th className="px-4 py-3 text-right">Base 3×10 (Ilimitado)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {DEFAULT_MATRIX_3X10_RULES.map((r) => (
                    <tr key={r.level} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-bold text-brand-dark">Nivel {r.level}</td>
                      <td className="px-4 py-2.5 font-semibold text-brand-blue">
                        {r.percentage.toFixed(1)}%
                      </td>
                      <td className="px-4 py-2.5 font-bold text-emerald-700">
                        ${(500 * (r.percentage / 100)).toFixed(2)} MXN
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-600">
                        {r.maxPositions.toLocaleString('es-MX')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-4 lg:col-span-5">
              {[
                {
                  rank: 'Asociado',
                  req: 'Membresía mensual activa ($500 MXN)',
                  levels: 'Cobra Nivel 1 ($50 MXN por cada directo activo, sin límite)',
                  icon: HeartPulse,
                },
                {
                  rank: 'Líder',
                  req: '3 patrocinados directos activos',
                  levels: 'Cobra Niveles 1 a 3 (máx. $1,320 MXN/mes)',
                  icon: Users,
                },
                {
                  rank: 'Director',
                  req: '3 directos activos y 2 con rango Líder',
                  levels: 'Cobra Niveles 1 a 6 (máx. $19,140 MXN/mes)',
                  icon: Layers,
                },
                {
                  rank: 'Embajador',
                  req: '3 directos Líder+ (uno de ellos Director)',
                  levels: 'Cobra Niveles 1 a 10 (máx. $773,655 MXN/mes)',
                  icon: Award,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.rank}
                    className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-brand-dark">{item.rank}</h3>
                      <p className="text-xs text-slate-500">{item.req}</p>
                      <p className="mt-1 text-xs font-semibold text-brand-amber">{item.levels}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
