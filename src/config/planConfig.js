/**
 * ============================================================================
 * CONFIGURACIÓN CENTRAL DEL PLAN Y LA EMPRESA
 * ============================================================================
 * Edita este archivo para personalizar el nombre de la empresa, el costo
 * mensual ($X), la suma asegurada ($X), datos de contacto y la ruta del logo.
 */

export const planConfig = {
  // Identidad de la empresa
  companyName: 'Mutuality',
  companySubtitle: 'Asistencia Funeraria',
  legalName: 'Mutuality Protección Familiar S.A. de C.V.',
  tagline: 'Respaldo humano y tranquilo para los momentos que más importan.',

  // Logo: coloca tu archivo en `public/logo.svg` o `public/logo.png` y actualiza esta ruta
  logoUrl: '/logo.svg',
  // Opcional: versión clara del logo para fondos oscuros (Sidebar / Footer). Si es null, usa el filtro/badge automático.
  logoLightUrl: null,

  // Valores económicos del plan ($X) — Edita aquí el costo mensual y la suma asegurada
  currency: 'MXN',
  currencySymbol: '$',
  monthlyCost: 199, // <-- Costo mensual fijo ($X / mes)
  insuredAmount: 35000, // <-- Suma asegurada ($X) pagada directamente a la funeraria

  // Reglas de cobertura
  eventsPerYear: 1,
  eligibleRelatives: ['Cónyuge', 'Hijos', 'Padres', 'Hermanos'],

  // Contacto y soporte
  whatsappNumber: '525512345678', // Formato internacional sin '+' ni espacios
  whatsappDisplay: '+52 55 1234 5678',
  supportPhone: '800 123 4567',
  supportEmail: 'atencion@mutuality.mx',
  supportHours: 'Atención a eventos 24/7 los 365 días del año',

  // Colores corporativos (referencia de marca)
  colors: {
    primaryBlue: '#004B84', // PANTONE 301 C
    darkBlue: '#00355E',
    amber: '#E38916', // PANTONE 144 C
    gold: '#F2A71B', // PANTONE 130 C
    surface: '#F8FAFC',
    text: '#334155',
  },

  // Modo demo (lee .env o usa true por defecto para pruebas inmediatas)
  demoMode: import.meta.env.VITE_DEMO_MODE !== 'false',
  paymentProvider: 'stripe', // 'stripe' | 'mercadopago'
};

/**
 * Formatea un monto numérico como moneda legible (ej. $199 MXN o $35,000 MXN)
 */
export function formatCurrency(amount, showCurrency = true) {
  const formatted = new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
  return showCurrency
    ? `${planConfig.currencySymbol}${formatted} ${planConfig.currency}`
    : `${planConfig.currencySymbol}${formatted}`;
}

/**
 * Genera un enlace de WhatsApp con mensaje prellenado
 */
export function getWhatsAppUrl(message) {
  const text = encodeURIComponent(
    message ||
      `Hola ${planConfig.companyName}, necesito información sobre la Póliza de Asistencia Funeraria.`
  );
  return `https://wa.me/${planConfig.whatsappNumber}?text=${text}`;
}
