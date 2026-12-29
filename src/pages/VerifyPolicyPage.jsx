import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ShieldCheck, CheckCircle2, AlertTriangle, ArrowLeft } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { adminService } from '../services/adminService';
import { planConfig, formatCurrency } from '../config/planConfig';

export default function VerifyPolicyPage() {
  const [searchParams] = useSearchParams();
  const initialCode = searchParams.get('poliza') || '';

  const [policyCode, setPolicyCode] = useState(initialCode);
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);

  const runSearch = (code) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    const associates = adminService.getAllAssociates();
    const found = associates.find((a) => (a.policy?.number || '').toUpperCase() === clean);
    setResult(found || null);
    setSearched(true);
  };

  useEffect(() => {
    if (initialCode) {
      runSearch(initialCode);
    }
  }, [initialCode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(policyCode);
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-brand-surface px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-block">
            <BrandLogo />
          </Link>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-brand-dark">
            Verificador Público de Póliza
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Para funerarias y familiares: confirma al instante si una póliza está vigente.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-brand-blue/5">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={policyCode}
                onChange={(e) => setPolicyCode(e.target.value)}
                placeholder="Ej. MUT-2026-48219"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 font-mono text-sm uppercase outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
            >
              Verificar
            </button>
          </form>

          {planConfig.demoMode && !searched && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Prueba rápida:</span>
              <button
                type="button"
                onClick={() => {
                  setPolicyCode('MUT-2026-48219');
                  runSearch('MUT-2026-48219');
                }}
                className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono font-semibold text-brand-blue hover:bg-slate-200"
              >
                MUT-2026-48219
              </button>
              <button
                type="button"
                onClick={() => {
                  setPolicyCode('MUT-2026-73905');
                  runSearch('MUT-2026-73905');
                }}
                className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono font-semibold text-brand-blue hover:bg-slate-200"
              >
                MUT-2026-73905
              </button>
            </div>
          )}

          {searched && (
            <div className="mt-6 border-t border-slate-100 pt-6">
              {!result ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
                  <AlertTriangle className="mx-auto h-8 w-8 text-amber-500" />
                  <p className="mt-2 font-bold text-brand-dark">Póliza no encontrada</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Verifica que el folio ingresado sea correcto o contáctanos por WhatsApp.
                  </p>
                </div>
              ) : (
                <div
                  className={`rounded-2xl border p-5 ${
                    result.policy.status === 'activa'
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-red-200 bg-red-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-brand-blue">
                      {result.policy.number}
                    </span>
                    {result.policy.status === 'activa' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Póliza Activa
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Inactiva / Suspendida
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-700">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Titular</span>
                      <span className="font-bold text-brand-dark">{result.fullName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Suma asegurada</span>
                      <span className="font-bold text-brand-blue">
                        {formatCurrency(planConfig.insuredAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Eventos disponibles</span>
                      <span className="font-semibold">
                        {Math.max(
                          0,
                          result.policy.eventsLimitPerYear - result.policy.eventsUsedThisYear
                        )}{' '}
                        / {result.policy.eventsLimitPerYear} este año
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-brand-blue hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al inicio
          </Link>
        </p>
      </div>
    </div>
  );
}
