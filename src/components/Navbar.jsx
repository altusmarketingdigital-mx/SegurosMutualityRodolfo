import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, UserCircle2, ArrowRight } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { label: 'Cómo funciona', href: '/#como-funciona' },
  { label: 'Cobertura', href: '/#cobertura' },
  { label: 'Condiciones', href: '/#condiciones' },
  { label: 'FAQ', href: '/#faq' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="focus:outline-none">
          <BrandLogo />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-brand-blue"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Link
              to="/mi-perfil"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark"
            >
              <UserCircle2 className="h-4 w-4" />
              Mi Perfil
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-brand-blue transition hover:bg-slate-100"
              >
                Iniciar sesión
              </Link>
              <a
                href="/#afiliarme"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-amber px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-gold"
              >
                Afiliarme ahora
                <ArrowRight className="h-4 w-4" />
              </a>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Abrir menú"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col space-y-2">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-blue"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
            {user ? (
              <Link
                to="/mi-perfil"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white"
              >
                <UserCircle2 className="h-4 w-4" />
                Ir a Mi Perfil
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-brand-blue/20 px-4 py-2.5 text-center text-sm font-semibold text-brand-blue"
                >
                  Iniciar sesión
                </Link>
                <a
                  href="/#afiliarme"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-amber px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Afiliarme ahora
                  <ArrowRight className="h-4 w-4" />
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
