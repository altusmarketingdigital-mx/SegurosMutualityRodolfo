import React from 'react';
import { MessageCircle } from 'lucide-react';
import { getWhatsAppUrl, planConfig } from '../config/planConfig';

export default function WhatsAppButton() {
  return (
    <a
      href={getWhatsAppUrl(
        `Hola ${planConfig.companyName}, me gustaría recibir información sobre la Póliza de Asistencia Funeraria.`
      )}
      target="_blank"
      rel="noreferrer"
      aria-label="Contactar por WhatsApp"
      className="no-print group fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-white shadow-lg shadow-[#25D366]/35 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1EBE5D] hover:shadow-xl hover:shadow-[#25D366]/40 sm:bottom-6 sm:right-6 sm:px-5 sm:py-3.5"
    >
      <span className="relative flex h-6 w-6 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-30" />
        <MessageCircle className="relative h-6 w-6 fill-white/15" />
      </span>
      <span className="hidden text-sm font-bold tracking-tight sm:inline">WhatsApp</span>
    </a>
  );
}
