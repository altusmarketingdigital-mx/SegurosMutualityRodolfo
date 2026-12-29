import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import RegistrationForm from '../components/RegistrationForm';

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-brand-surface px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-block">
            <BrandLogo />
          </Link>
          <h1 className="mt-5 text-2xl font-extrabold text-brand-dark">
            Afiliación a Póliza de Asistencia Funeraria
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Crea tu cuenta y realiza tu primer pago en línea para activar tu cobertura.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-brand-blue/5">
          <RegistrationForm />
          <p className="mt-6 text-center text-sm text-slate-600">
            ¿Ya estás afiliado?{' '}
            <Link to="/login" className="font-bold text-brand-blue hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
