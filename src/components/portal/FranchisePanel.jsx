import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  Copy,
  Check,
  MessageCircle,
  Award,
  Wallet,
  Users,
  ChevronDown,
  ChevronRight,
  UserCheck,
  UserX,
  TrendingUp,
} from 'lucide-react';
import { planConfig, formatCurrency } from '../../config/planConfig';
import { authService } from '../../services/authService';

const LEVEL_RULES = [
  { level: 1, pct: 10.0 },
  { level: 2, pct: 8.0 },
  { level: 3, pct: 6.0 },
  { level: 4, pct: 5.0 },
  { level: 5, pct: 4.0 },
  { level: 6, pct: 3.0 },
  { level: 7, pct: 3.0 },
  { level: 8, pct: 2.5 },
  { level: 9, pct: 2.0 },
  { level: 10, pct: 1.5 },
];

function NetworkNodeItem({ node, allUsers, level }) {
  const children = allUsers.filter((u) => u.sponsorId === node.id);
  const [open, setOpen] = useState(level < 3);
  const active = node.policy?.status === 'activa';

  return (
    <div className="ml-3 border-l border-slate-200 pl-3 sm:ml-5 sm:pl-4">
      <div className="my-1.5 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
        <div className="flex items-center gap-2">
          {children.length > 0 ? (
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="rounded p-0.5 text-slate-500 hover:bg-slate-100"
            >
              {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          ) : (
            <span className="inline-block w-5" />
          )}

          <div
            className={`flex h-7 w-7 items-center justify-center rounded-lg ${
              active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
            }`}
          >
            {active ? <UserCheck className="h-4 w-4" /> : <UserX className="h-4 w-4" />}
          </div>

          <div>
            <p className="text-xs font-bold text-brand-dark sm:text-sm">{node.fullName}</p>
            <p className="font-mono text-[10px] text-slate-500">
              Nivel {level} · {node.policy?.number} · {children.length} directos
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
            active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {active ? 'Activa' : 'Pago pendiente'}
        </span>
      </div>

      {open && children.length > 0 && (
        <div>
          {children.map((child) => (
            <NetworkNodeItem key={child.id} node={child} allUsers={allUsers} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function FranchisePanel({ user }) {
  const [version, setVersion] = useState(0);
  const [newDirect, setNewDirect] = useState({ fullName: '', phone: '', email: '' });
  const [directError, setDirectError] = useState('');
  const [directSuccess, setDirectSuccess] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const allUsers = useMemo(() => authService.getAllUsers(), [version, user.id]);
  const directAssociates = useMemo(
    () => allUsers.filter((u) => u.sponsorId === user.id),
    [allUsers, user.id]
  );

  // Recorrer red descendente hasta Nivel 10
  const networkByLevel = useMemo(() => {
    const levels = Array.from({ length: 10 }, () => []);
    const queue = directAssociates.map((u) => ({ node: u, level: 1 }));
    const visited = new Set([user.id]);

    while (queue.length > 0) {
      const { node, level } = queue.shift();
      if (visited.has(node.id) || level > 10) continue;
      visited.add(node.id);
      levels[level - 1].push(node);

      if (level < 10) {
        const kids = allUsers.filter((u) => u.sponsorId === node.id);
        kids.forEach((k) => queue.push({ node: k, level: level + 1 }));
      }
    }
    return levels;
  }, [allUsers, directAssociates, user.id]);

  const activeDirectsCount = directAssociates.filter((u) => u.policy?.status === 'activa').length;
  const totalNetworkCount = networkByLevel.reduce((acc, arr) => acc + arr.length, 0);

  // Rango actual
  const rank = useMemo(() => {
    const leaderDirects = directAssociates.filter((d) => {
      if (d.policy?.status !== 'activa') return false;
      const grandKidsActive = allUsers.filter(
        (g) => g.sponsorId === d.id && g.policy?.status === 'activa'
      ).length;
      return grandKidsActive >= 3;
    }).length;

    if (leaderDirects >= 3) return { name: 'Embajador', maxLevel: 10, next: 'Máximo Rango', progress: 100 };
    if (activeDirectsCount >= 3 && leaderDirects >= 2)
      return { name: 'Director', maxLevel: 6, next: 'Embajador', progress: 75 };
    if (activeDirectsCount >= 3)
      return { name: 'Líder', maxLevel: 3, next: 'Director', progress: Math.min(100, (leaderDirects / 2) * 100) };
    return {
      name: 'Asociado',
      maxLevel: 1,
      next: 'Líder',
      progress: Math.min(100, (activeDirectsCount / 3) * 100),
    };
  }, [directAssociates, allUsers, activeDirectsCount]);

  // Cálculo de comisiones por nivel sobre planConfig.monthlyCost ($600 MXN)
  const commissionRows = useMemo(() => {
    return LEVEL_RULES.map((rule, idx) => {
      const membersAtLevel = networkByLevel[idx] || [];
      const activeAtLevel = membersAtLevel.filter((m) => m.policy?.status === 'activa').length;
      const unlocked = rule.level <= rank.maxLevel;
      const perMember = planConfig.monthlyCost * (rule.pct / 100);
      const earned = unlocked && user.policy?.status === 'activa' ? activeAtLevel * perMember : 0;
      return {
        ...rule,
        totalCount: membersAtLevel.length,
        activeCount: activeAtLevel,
        perMember,
        unlocked,
        earned,
      };
    });
  }, [networkByLevel, rank.maxLevel, user.policy?.status]);

  const totalEarnedMonth = commissionRows.reduce((acc, r) => acc + r.earned, 0);

  const myReferralCode = user.referralCode || `REF-${user.policy.number.slice(-5)}`;
  const myReferralUrl = `${window.location.origin}/registro?ref=${myReferralCode}`;

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(myReferralUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleRegisterDirect = (e) => {
    e.preventDefault();
    setDirectError('');
    setDirectSuccess('');
    try {
      const created = authService.registerDirectAssociate(user, newDirect);
      setVersion((v) => v + 1);
      setNewDirect({ fullName: '', phone: '', email: '' });
      setDirectSuccess(
        `Asociado ${created.fullName} registrado con póliza ${created.policy.number} (clave temporal: Mutuality2026!).`
      );
    } catch (err) {
      setDirectError(err.message || 'No se pudo registrar al asociado directo.');
    }
  };

  return (
    <div className="space-y-6">
      {/* KPIs de Mi Franquicia */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Award className="h-4 w-4 text-brand-amber" />
            Rango Actual
          </span>
          <p className="mt-2 text-2xl font-extrabold text-brand-blue">{rank.name}</p>
          <p className="mt-1 text-xs text-slate-500">
            Niveles desbloqueados: <strong>1 a {rank.maxLevel}</strong>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Users className="h-4 w-4 text-brand-blue" />
            Directos / Red Total
          </span>
          <p className="mt-2 text-2xl font-extrabold text-brand-dark">
            {directAssociates.length}{' '}
            <span className="text-sm font-medium text-slate-400">/ {totalNetworkCount} red</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {activeDirectsCount} directos activos (mín. 3 para rango, ilimitados)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Wallet className="h-4 w-4 text-emerald-600" />
            Comisiones / Bonos del Mes
          </span>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {formatCurrency(totalEarnedMonth)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Base {formatCurrency(planConfig.monthlyCost, false)}/mes · Bolsa máx. 45%
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-500">Meta: {rank.next}</span>
            <span className="font-bold text-brand-blue">{Math.round(rank.progress)}%</span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              style={{ width: `${rank.progress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-amber"
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Mantén tu póliza activa para cobrar tus bonos mensuales.
          </p>
        </div>
      </div>

      {/* Enlace de Invitación + Registro de Asociado Directo */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-brand-dark">
              Mi Franquicia — Registro de Asociados Directos
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Comparte tu enlace personal o registra directamente a tus nuevos asociados (sin límite
              de directos).
            </p>
          </div>
          <span className="rounded-full bg-brand-blue/10 px-3 py-1 font-mono text-xs font-bold text-brand-blue">
            Código: {myReferralCode}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            readOnly
            value={myReferralUrl}
            className="flex-1 rounded-xl border border-slate-200 bg-brand-surface px-3.5 py-2.5 font-mono text-xs text-slate-700"
          />
          <button
            type="button"
            onClick={handleCopyReferral}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-blue px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-dark"
          >
            {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copiedLink ? 'Copiado' : 'Copiar enlace'}
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `Te invito a afiliarte a ${planConfig.companyName} con mi enlace directo: ${myReferralUrl}`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1EBE5D]"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </div>

        {directError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            {directError}
          </div>
        )}
        {directSuccess && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
            {directSuccess}
          </div>
        )}

        <form
          onSubmit={handleRegisterDirect}
          className="mt-4 grid gap-3 rounded-xl bg-brand-surface p-4 sm:grid-cols-12"
        >
          <div className="sm:col-span-4">
            <input
              type="text"
              required
              value={newDirect.fullName}
              onChange={(e) => setNewDirect({ ...newDirect, fullName: e.target.value })}
              placeholder="Nombre completo del asociado"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
            />
          </div>
          <div className="sm:col-span-3">
            <input
              type="tel"
              required
              value={newDirect.phone}
              onChange={(e) => setNewDirect({ ...newDirect, phone: e.target.value })}
              placeholder="Teléfono / WhatsApp"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
            />
          </div>
          <div className="sm:col-span-3">
            <input
              type="email"
              required
              value={newDirect.email}
              onChange={(e) => setNewDirect({ ...newDirect, email: e.target.value })}
              placeholder="Correo electrónico"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-brand-amber px-3 py-2 text-sm font-bold text-white hover:bg-brand-gold"
            >
              <UserPlus className="h-4 w-4" />
              Registrar
            </button>
          </div>
        </form>
      </div>

      {/* Desarrollo de Red (Árbol descendente) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-brand-blue" />
          <h3 className="text-base font-bold text-brand-dark">Desarrollo de tu Red</h3>
        </div>
        <p className="mb-4 mt-1 text-xs text-slate-500">
          Visualiza tus asociados directos (Nivel 1) y el crecimiento de tus niveles descendentes.
        </p>

        {directAssociates.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-brand-surface p-6 text-center text-sm text-slate-500">
            Aún no tienes asociados en tu red. Registra tu primer directo arriba o comparte tu enlace
            por WhatsApp.
          </div>
        ) : (
          <div className="overflow-x-auto">
            {directAssociates.map((node) => (
              <NetworkNodeItem key={node.id} node={node} allUsers={allUsers} level={1} />
            ))}
          </div>
        )}
      </div>

      {/* Tabla de Comisiones y Bonos por Nivel */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-bold text-brand-dark">
            Comisiones y Bonos Generados por Nivel (1 a 10)
          </h3>
          <p className="text-xs text-slate-500">
            Calculado sobre suscripción mensual de {formatCurrency(planConfig.monthlyCost)} (bolsa
            total 45%).
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-surface text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Nivel</th>
                <th className="px-5 py-3">% / Bono</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Activos / Total</th>
                <th className="px-5 py-3 text-right">Comisión del Mes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {commissionRows.map((row) => (
                <tr key={row.level} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-bold text-brand-dark">Nivel {row.level}</td>
                  <td className="px-5 py-3 text-xs text-slate-600">
                    <strong>{row.pct.toFixed(1)}%</strong> ({formatCurrency(row.perMember, false)} /
                    socio)
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        row.unlocked
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {row.unlocked ? 'Desbloqueado' : 'Bloqueado'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">
                    <strong>{row.activeCount}</strong> / {row.totalCount}
                  </td>
                  <td className="px-5 py-3 text-right font-bold text-brand-blue">
                    {formatCurrency(row.earned)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
