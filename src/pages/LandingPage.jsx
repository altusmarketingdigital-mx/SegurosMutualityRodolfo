import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  CreditCard,
  HeartHandshake,
  Users,
  Baby,
  Heart,
  UserCheck,
  AlertTriangle,
  ChevronDown,
  ArrowRight,
  CalendarCheck2,
  Building,
  MessageCircle,
  Clock,
  Sparkles,
  Ambulance,
  Stethoscope,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import BrandLogo from '../components/BrandLogo';
import RegistrationForm from '../components/RegistrationForm';
import LegalModal from '../components/LegalModal';
import { planConfig, formatCurrency, getWhatsAppUrl } from '../config/planConfig';

const faqItems = [
  {
    q: '¿Cómo realizo mis pagos mensuales?',
    a: 'Todos los pagos se realizan directamente desde esta plataforma web en tu perfil (/mi-perfil). Puedes pagar mes a mes con tarjeta de débito/crédito, transferencia o activar el cargo recurrente automático para nunca perder tu vigencia.',
  },
  {
    q: '¿Qué sucede si dejo de pagar una mensualidad?',
    a: 'Nuestro compromiso es la transparencia total: la póliza no tiene plazos forzosos ni penalizaciones, pero el beneficio está activo únicamente mientras tu suscripción esté al corriente. El día que se deja de pagar, el servicio se suspende automáticamente hasta que realices tu pago en línea nuevamente.',
  },
  {
    q: '¿Cómo funciona la transferencia del beneficio a un familiar?',
    a: 'Como asociado titular, puedes transmitir el beneficio en caso de un evento a un familiar cercano elegible: cónyuge, hijos, padres o hermanos. Desde tu perfil puedes mantener registrada su información para agilizar la atención.',
  },
  {
    q: '¿Cómo se entrega la suma asegurada?',
    a: `La suma asegurada de ${formatCurrency(planConfig.insuredAmount)} se entrega o paga directamente a la funeraria contratada por el asociado o por la empresa, eliminando trámites complejos en momentos difíciles.`,
  },
  {
    q: '¿Cuántos eventos cubre la póliza al año?',
    a: `La póliza cubre ${planConfig.eventsPerYear} evento por año mientras se mantenga activa y con sus pagos mensuales al corriente.`,
  },
];

const relatives = [
  {
    title: 'Cónyuge',
    desc: 'Protección directa para tu pareja o esposo(a) en momentos imprevistos.',
    icon: Heart,
  },
  {
    title: 'Hijos',
    desc: 'Respaldo sereno y garantizado para tus hijos cuando más se necesita.',
    icon: Baby,
  },
  {
    title: 'Padres',
    desc: 'Acompañamiento digno y apoyo financiero directo para mamá o papá.',
    icon: UserCheck,
  },
  {
    title: 'Hermanos',
    desc: 'Posibilidad de transferir el beneficio a cualquiera de tus hermanos.',
    icon: Users,
  },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const [legalModal, setLegalModal] = useState(null);

  return (
    <div className="min-h-screen bg-white text-brand-ink">
      <Navbar />

      {/* 1. HERO + TARJETA DE PLAN */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white pb-20 pt-12 lg:pb-28 lg:pt-20">
        {/* Fondos decorativos sutiles */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-brand-blue/[0.06] blur-3xl" />
        <div className="pointer-events-none absolute -left-24 top-48 h-80 w-80 rounded-full bg-brand-gold/[0.12] blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-blue/15 bg-white px-4 py-1.5 text-xs font-semibold text-brand-blue shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-brand-amber" />
              Sin plazos forzosos · Gestión 100% en línea
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-brand-dark sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              Tranquilidad familiar hoy, respaldo seguro{' '}
              <span className="bg-gradient-to-r from-brand-blue to-brand-amber bg-clip-text text-transparent">
                cuando más importa.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Protege a tu familia con una <strong>Póliza de Asistencia Funeraria</strong> por
              suscripción mensual fija. Sin letras pequeñas, sin vencimientos forzosos y con{' '}
              <strong>pago directo a la funeraria</strong>.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <a
                href="#afiliarme"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-amber to-brand-gold px-7 py-4 text-base font-bold text-white shadow-lg shadow-brand-amber/30 transition hover:-translate-y-0.5 hover:brightness-105"
              >
                Afiliarme ahora
                <ArrowRight className="h-5 w-5" />
              </a>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#25D366]/40 bg-[#25D366]/5 px-6 py-4 text-base font-semibold text-emerald-800 transition hover:bg-[#25D366]/15"
              >
                <MessageCircle className="h-5 w-5 text-[#25D366]" />
                Hablar por WhatsApp
              </a>
            </div>

            {/* Trust metrics */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-7 sm:max-w-lg">
              <div>
                <p className="font-display text-xl font-extrabold text-brand-blue sm:text-2xl">
                  24/7
                </p>
                <p className="mt-0.5 text-xs text-slate-500">Atención a eventos</p>
              </div>
              <div>
                <p className="font-display text-xl font-extrabold text-brand-blue sm:text-2xl">
                  100%
                </p>
                <p className="mt-0.5 text-xs text-slate-500">Pagos en línea</p>
              </div>
              <div>
                <p className="font-display text-xl font-extrabold text-brand-blue sm:text-2xl">
                  0
                </p>
                <p className="mt-0.5 text-xs text-slate-500">Plazos forzosos</p>
              </div>
            </div>
          </div>

          {/* Tarjeta Resumen del Plan */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-brand-blue/12">
              <div className="h-2 w-full bg-gradient-to-r from-brand-blue via-brand-amber to-brand-gold" />

              <div className="p-7 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-blue">
                    Plan Suscripción Mensual
                  </span>
                  <span className="rounded-full bg-brand-amber/15 px-3 py-1 text-xs font-bold text-brand-amber">
                    {planConfig.eventsPerYear} evento / año
                  </span>
                </div>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="font-display text-5xl font-extrabold tracking-tight text-brand-dark">
                    {formatCurrency(planConfig.monthlyCost, false)}
                  </span>
                  <span className="text-sm font-medium text-slate-500">
                    {planConfig.currency} / mes
                  </span>
                </div>

                <div className="mt-6 rounded-2xl bg-gradient-to-br from-brand-dark to-brand-blue p-5 text-white shadow-inner">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-200">
                    Suma asegurada garantizada
                  </p>
                  <p className="mt-1 font-display text-3xl font-extrabold text-brand-gold">
                    {formatCurrency(planConfig.insuredAmount)}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-blue-100">
                    Pago directo a la funeraria contratada por el asociado o por la empresa.
                  </p>
                </div>

                <ul className="mt-6 space-y-3 text-sm text-slate-700">
                  {[
                    'Cuota mensual fija sin incrementos sorpresa',
                    'Sin tiempo límite ni plazos forzosos',
                    'Pagos 100% en línea desde tu portal',
                    'Transferible a cónyuge, hijos, padres o hermanos',
                    'Comprobantes descargables en cada mensualidad',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-amber" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href="#afiliarme"
                  className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-brand-blue/20 transition hover:bg-brand-dark"
                >
                  Comenzar mi afiliación
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ¿CÓMO FUNCIONA? (3 PASOS) */}
      <section id="como-funciona" className="bg-brand-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-amber">
              Proceso simple y humano
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-brand-dark sm:text-4xl">
              ¿Cómo funciona tu póliza?
            </h2>
            <p className="mt-3 text-slate-600">
              En tres pasos claros mantienes protegida a tu familia sin trámites presenciales.
            </p>
          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-3">
            {[
              {
                step: 'Paso 01',
                icon: CalendarCheck2,
                title: 'Afiliación en minutos',
                desc: 'Registra tus datos en línea y crea tu cuenta personal para acceder a tu portal de asociado.',
              },
              {
                step: 'Paso 02',
                icon: CreditCard,
                title: 'Pago mensual en línea',
                desc: `Realiza tu pago fijo de ${formatCurrency(planConfig.monthlyCost)}/mes directamente en la plataforma para mantener tu vigencia activa.`,
              },
              {
                step: 'Paso 03',
                icon: Building,
                title: `Pago directo de ${formatCurrency(planConfig.insuredAmount, false)} a la funeraria`,
                desc: 'Ante un evento, coordinamos y pagamos directamente a la funeraria contratada por ti o por nuestra red.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="group relative rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-blue/25 hover:shadow-xl hover:shadow-brand-blue/5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-brand-blue/10 p-3 text-brand-blue transition group-hover:bg-brand-blue group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-brand-gray">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-lg font-bold text-brand-dark">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. ¿A QUIÉN PUEDES PROTEGER? */}
      <section id="cobertura" className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-amber">
              Beneficio transferible
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-brand-dark sm:text-4xl">
              ¿A quién puedes proteger?
            </h2>
            <p className="mt-3 text-slate-600">
              En caso de un evento, puedes transmitir tu beneficio a cualquiera de tus familiares
              cercanos elegibles.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatives.map((rel) => {
              const Icon = rel.icon;
              return (
                <div
                  key={rel.title}
                  className="group rounded-3xl border border-slate-200/90 bg-brand-surface p-7 text-center transition duration-300 hover:-translate-y-1 hover:border-brand-amber/40 hover:bg-white hover:shadow-xl hover:shadow-brand-blue/5"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-blue to-brand-dark text-white shadow-md shadow-brand-blue/20 transition group-hover:scale-105">
                    <Icon className="h-7 w-7 text-brand-gold" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-brand-dark">
                    {rel.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{rel.desc}</p>
                  <span className="mt-4 inline-block rounded-full bg-brand-blue/5 px-3 py-1 text-[11px] font-semibold text-brand-blue">
                    Elegible en tu póliza
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3.5 PRÓXIMOS SERVICIOS — EMERGENCIAS MÉDICAS */}
      <section id="proximos-servicios" className="bg-white pb-20 pt-4 lg:pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-brand-amber/30 bg-gradient-to-br from-brand-surface via-white to-brand-amber/5 p-8 shadow-lg shadow-brand-blue/5 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 rounded-full bg-brand-amber/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-amber">
                  <Sparkles className="h-3.5 w-3.5" />
                  Próximos Servicios
                </div>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-brand-dark sm:text-3xl">
                  Emergencias Médicas{' '}
                  <span className="text-brand-blue">24/7</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Muy pronto ampliaremos nuestra protección patrimonial con cobertura de{' '}
                  <strong>Emergencias Médicas</strong> para ti y tu familia: orientación médica
                  inmediata, atención de urgencias y traslado en ambulancia cuando más lo necesites.
                </p>

                <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-brand-dark">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2">
                    <Ambulance className="h-4 w-4 text-brand-amber" />
                    Traslado en ambulancia
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2">
                    <Stethoscope className="h-4 w-4 text-brand-blue" />
                    Atención médica de urgencia
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-start justify-center lg:col-span-4 lg:items-end">
                <span className="rounded-full bg-brand-blue px-3.5 py-1 text-xs font-bold text-white">
                  Próximamente
                </span>
                <a
                  href={getWhatsAppUrl(
                    `Hola ${planConfig.companyName}, me interesa recibir información cuando esté disponible el servicio de Emergencias Médicas.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-amber px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-gold lg:w-auto"
                >
                  <MessageCircle className="h-4 w-4" />
                  Avísenme al lanzamiento
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. BLOQUE DE TRANSPARENCIA TOTAL */}
      <section id="condiciones" className="bg-brand-surface py-16 lg:py-22">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-dark via-brand-blue to-brand-dark text-white shadow-2xl shadow-brand-blue/20">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-gold/15 blur-3xl" />

            <div className="relative grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-brand-gold">
                  <HeartHandshake className="h-4 w-4" />
                  Transparencia Total
                </div>
                <h2 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">
                  Tu protección dura exactamente mientras mantengas tus pagos al corriente.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-blue-100 sm:text-base">
                  No existen plazos forzosos ni fechas de vencimiento. Puedes conservar tu póliza el
                  tiempo que desees realizando tu pago mensual directamente en esta plataforma.{' '}
                  <strong className="text-white">
                    El día que se deja de pagar, se suspende automáticamente el beneficio
                  </strong>{' '}
                  sin cargos ocultos ni deudas acumuladas.
                </p>
              </div>
              <div className="lg:col-span-4">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-brand-gold">
                    <AlertTriangle className="h-5 w-5 shrink-0" />
                    <span className="text-sm font-bold">Reglas clave</span>
                  </div>
                  <ul className="mt-3 space-y-2.5 text-xs text-blue-50">
                    <li>• Pago mensual fijo: {formatCurrency(planConfig.monthlyCost)}</li>
                    <li>• Pagos exclusivamente en línea por este sitio</li>
                    <li>• Límite: {planConfig.eventsPerYear} evento cubierto por año</li>
                    <li>• Pago directo a la funeraria contratada</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PREGUNTAS FRECUENTES */}
      <section id="faq" className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-amber">
              Resolvemos tus dudas
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-brand-dark sm:text-4xl">
              Preguntas frecuentes
            </h2>
          </div>

          <div className="mt-10 space-y-3.5">
            {faqItems.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`overflow-hidden rounded-2xl border transition ${
                    isOpen
                      ? 'border-brand-blue/30 bg-white shadow-md shadow-brand-blue/5'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4.5 text-left font-semibold text-brand-dark"
                  >
                    <span className="text-sm sm:text-base">{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-brand-blue transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. FORMULARIO DE REGISTRO / AFILIACIÓN */}
      <section id="afiliarme" className="bg-brand-surface py-20 lg:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-brand-blue/10 lg:grid-cols-12">
            <div className="flex flex-col justify-between bg-gradient-to-b from-brand-dark to-brand-blue p-8 text-white lg:col-span-5">
              <div>
                <span className="inline-block rounded-full bg-brand-amber/25 px-3 py-1 text-xs font-bold text-brand-gold">
                  Afiliación 100% en línea
                </span>
                <h2 className="mt-4 font-display text-2xl font-extrabold">
                  Protege a tu familia hoy mismo
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-blue-100">
                  Completa tu registro y realiza tu primer pago mensual en línea para activar tu
                  póliza de inmediato.
                </p>

                <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-blue-200">Cuota mensual</span>
                    <span className="font-bold text-white">
                      {formatCurrency(planConfig.monthlyCost)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-200">Suma asegurada</span>
                    <span className="font-bold text-brand-gold">
                      {formatCurrency(planConfig.insuredAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-200">Límite anual</span>
                    <span className="font-bold text-white">
                      {planConfig.eventsPerYear} evento / año
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-white/15 pt-5 text-xs text-blue-100">
                <p className="flex items-center gap-1.5 font-semibold text-white">
                  <Clock className="h-3.5 w-3.5 text-brand-gold" />
                  ¿Tienes dudas antes de afiliarte?
                </p>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1EBE5D]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Escríbenos por WhatsApp ({planConfig.whatsappDisplay})
                </a>
              </div>
            </div>

            <div className="p-8 sm:p-10 lg:col-span-7">
              <h3 className="font-display text-xl font-bold text-brand-dark">
                Datos del asociado
              </h3>
              <p className="mb-6 mt-1 text-sm text-slate-500">
                Al registrarte pasarás directamente al paso de pago inicial.
              </p>
              <RegistrationForm />
            </div>
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="bg-brand-dark text-blue-100">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <BrandLogo variant="light" />
              <p className="mt-3 max-w-sm text-sm text-blue-200">{planConfig.tagline}</p>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="transition hover:text-brand-gold"
              >
                Términos y condiciones
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="transition hover:text-brand-gold"
              >
                Aviso de privacidad
              </button>
              <Link to="/verificar" className="transition hover:text-brand-gold">
                Verificar póliza
              </Link>
              <Link to="/login" className="transition hover:text-brand-gold">
                Portal de clientes
              </Link>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#25D366] hover:underline"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6 text-xs text-blue-200/80 sm:flex sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {planConfig.legalName}. Todos los derechos reservados.
            </p>
            <p className="mt-2 sm:mt-0">{planConfig.supportHours}</p>
          </div>
        </div>
      </footer>

      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}
