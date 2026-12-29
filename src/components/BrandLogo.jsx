import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { planConfig } from '../config/planConfig';

/**
 * Contenedor de logotipo preparado para Header, Footer y Sidebar.
 * Muestra `planConfig.logoUrl` si existe; si se coloca sobre fondo oscuro (`variant="light"`),
 * lo envuelve en un contenedor limpio o usa `planConfig.logoLightUrl`.
 */
export default function BrandLogo({ variant = 'default', className = '' }) {
  const [imgError, setImgError] = React.useState(false);
  const src =
    variant === 'light' && planConfig.logoLightUrl
      ? planConfig.logoLightUrl
      : planConfig.logoUrl;

  if (imgError || !src) {
    return (
      <div className={`inline-flex items-center gap-2.5 ${className}`}>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue text-white shadow-sm">
          <ShieldCheck className="h-6 w-6 text-brand-gold" />
        </div>
        <div className="leading-tight">
          <span
            className={`block text-lg font-extrabold tracking-tight ${
              variant === 'light' ? 'text-white' : 'text-brand-blue'
            }`}
          >
            {planConfig.companyName}
          </span>
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-brand-amber">
            {planConfig.companySubtitle}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center ${
        variant === 'light' && !planConfig.logoLightUrl
          ? 'rounded-xl bg-white px-3 py-1.5 shadow-sm'
          : ''
      } ${className}`}
    >
      <img
        src={src}
        alt={`${planConfig.companyName} - ${planConfig.companySubtitle}`}
        className="h-10 w-auto object-contain sm:h-11"
        onError={() => setImgError(true)}
      />
    </div>
  );
}
