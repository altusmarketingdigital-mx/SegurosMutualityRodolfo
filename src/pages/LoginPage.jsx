import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { planConfig } from '../config/planConfig';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(email, password);
      navigate(loggedUser.role === 'admin' ? '/admin' : '/mi-perfil');
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = async (demoEmail, demoPassword = 'Demo1234!') => {
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(demoEmail, demoPassword);
      navigate(loggedUser.role === 'admin' ? '/admin' : '/mi-perfil');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-brand-surface px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-block">
            <BrandLogo />
          </Link>
          <h1 className="mt-5 text-2xl font-extrabold text-brand-dark">Portal del Asociado</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Consulta tu póliza, realiza tus pagos mensuales y gestiona a tus familiares.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-brand-blue/5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Contraseña</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark disabled:opacity-60"
            >
              {loading ? 'Ingresando...' : 'Iniciar sesión'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {planConfig.demoMode && (
            <div className="mt-6 rounded-2xl border border-brand-amber/30 bg-brand-amber/5 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-amber">
                <Sparkles className="h-3.5 w-3.5" />
                Acceso rápido de prueba (Modo Demo)
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Prueba el portal al instante con cualquiera de estos perfiles:
              </p>
              <div className="mt-3 grid gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => quickDemoLogin('demo@mutuality.mx')}
                  className="flex items-center justify-between rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-left text-xs transition hover:bg-emerald-50"
                >
                  <div>
                    <span className="block font-bold text-brand-dark">demo@mutuality.mx</span>
                    <span className="text-slate-500">Clave: Demo1234!</span>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-700">
                    Póliza Activa
                  </span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => quickDemoLogin('pendiente@mutuality.mx')}
                  className="flex items-center justify-between rounded-xl border border-red-200 bg-white px-3.5 py-2.5 text-left text-xs transition hover:bg-red-50"
                >
                  <div>
                    <span className="block font-bold text-brand-dark">pendiente@mutuality.mx</span>
                    <span className="text-slate-500">Clave: Demo1234!</span>
                  </div>
                  <span className="rounded-full bg-red-100 px-2.5 py-0.5 font-semibold text-red-700">
                    Pago Pendiente
                  </span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => quickDemoLogin('admin@mutuality.mx', 'Admin1234!')}
                  className="flex items-center justify-between rounded-xl border border-brand-blue/30 bg-brand-blue/5 px-3.5 py-2.5 text-left text-xs transition hover:bg-brand-blue/10"
                >
                  <div>
                    <span className="block font-bold text-brand-dark">admin@mutuality.mx</span>
                    <span className="text-slate-500">Clave: Admin1234!</span>
                  </div>
                  <span className="rounded-full bg-brand-blue px-2.5 py-0.5 font-semibold text-white">
                    Administrador
                  </span>
                </button>
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-slate-600">
            ¿Aún no tienes póliza?{' '}
            <Link to="/registro" className="font-bold text-brand-blue hover:underline">
              Afíliate aquí
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          <Link to="/" className="hover:text-brand-blue hover:underline">
            ← Volver a la página principal
          </Link>
        </p>
      </div>
    </div>
  );
}
