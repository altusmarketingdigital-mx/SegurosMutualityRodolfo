import React from 'react';
import { X } from 'lucide-react';
import { planConfig, formatCurrency } from '../config/planConfig';

export default function LegalModal({ type, onClose }) {
  if (!type) return null;

  const isTerms = type === 'terms';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-lg font-bold text-brand-blue">
            {isTerms ? 'Términos y Condiciones del Servicio' : 'Aviso de Privacidad'}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[65vh] space-y-4 overflow-y-auto px-6 py-5 text-sm leading-relaxed text-slate-600">
          {isTerms ? (
            <>
              <p>
                <strong>1. Naturaleza del servicio:</strong> {planConfig.legalName} ofrece una
                Póliza de Asistencia Funeraria mediante suscripción mensual por un monto fijo de{' '}
                <strong>{formatCurrency(planConfig.monthlyCost)}</strong> mensuales.
              </p>
              <p>
                <strong>2. Vigencia y condición de pago:</strong> La suscripción no tiene plazos
                forzosos ni fecha de vencimiento. El beneficio permanece <strong>Activo</strong>{' '}
                únicamente mientras el asociado mantenga sus pagos mensuales al corriente a través
                de esta plataforma web. El día que se deja de pagar, el beneficio se suspende
                automáticamente.
              </p>
              <p>
                <strong>3. Suma asegurada y pago directo:</strong> En caso de un evento cubierto, la
                suma asegurada de <strong>{formatCurrency(planConfig.insuredAmount)}</strong> se
                entrega o paga directamente a la funeraria contratada por el asociado o por la
                empresa.
              </p>
              <p>
                <strong>4. Beneficio transferible y límite anual:</strong> El asociado puede
                transferir el beneficio a un familiar cercano elegible (cónyuge, hijos, padres o
                hermanos). La cobertura ampara hasta{' '}
                <strong>{planConfig.eventsPerYear} evento por año</strong>.
              </p>
            </>
          ) : (
            <>
              <p>
                {planConfig.legalName} es responsable del tratamiento de los datos personales que
                nos proporcionas al afiliarte y gestionar tu póliza de asistencia funeraria.
              </p>
              <p>
                <strong>Datos recabados:</strong> Nombre completo, teléfono/WhatsApp, correo
                electrónico, domicilio, empresa o asociación (opcional) y datos de familiares
                elegibles (cónyuge, hijos, padres o hermanos) que registres en tu perfil.
              </p>
              <p>
                <strong>Finalidad:</strong> Administrar tu suscripción mensual, emitir comprobantes
                de pago en línea, verificar la vigencia de tu póliza y coordinar el pago directo a
                la funeraria en caso de requerir el servicio.
              </p>
              <p>
                Puedes ejercer tus derechos ARCO enviando un correo a{' '}
                <span className="font-medium text-brand-blue">{planConfig.supportEmail}</span>.
              </p>
            </>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <button
            onClick={onClose}
            className="rounded-xl bg-brand-blue px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
