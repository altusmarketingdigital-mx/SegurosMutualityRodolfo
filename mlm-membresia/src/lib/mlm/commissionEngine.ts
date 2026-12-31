/**
 * ============================================================================
 * MOTOR PURO DE CÁLCULO DE COMISIONES MLM
 * ============================================================================
 * Soporta:
 * 1) MATRIZ 3x10 (Tradicional):
 *    - 10 niveles con suma exacta del 45.0% ($225 MXN sobre $500 MXN).
 *    - Desbloqueo de niveles por rango (Asociado N1, Líder N1-N3, Director N1-N6, Embajador N1-N10).
 *    - Compresión dinámica: si un socio no pagó su membresía en el mes, no cobra y
 *      el nivel se compacta hacia el siguiente patrocinador activo superior.
 *    - Bono de inicio rápido: durante los primeros 2 meses de un directo nuevo, el 10%
 *      de Nivel 1 ($50 MXN) se marca como liberable semanalmente (dentro del mismo 45%).
 * 2) BINARIO POR NIVELES (Modo opcional BINARY_10):
 *    - Pareo 1:1 mensual entre pierna izquierda y derecha con arrastre (carryover).
 *    - Topes mensuales por rango y prorrateo automático si el total supera el 45% del BV.
 */

import {
  ClosingSummary,
  EngineMemberInput,
  LedgerEntry,
  MatrixLevelRule,
  MatrixRankCode,
  RankCode,
  SystemSettings,
} from './types';

export const DEFAULT_MATRIX_3X10_RULES: MatrixLevelRule[] = [
  { level: 1, percentage: 10.0, maxPositions: 3 },
  { level: 2, percentage: 8.0, maxPositions: 9 },
  { level: 3, percentage: 6.0, maxPositions: 27 },
  { level: 4, percentage: 5.0, maxPositions: 81 },
  { level: 5, percentage: 4.0, maxPositions: 243 },
  { level: 6, percentage: 3.0, maxPositions: 729 },
  { level: 7, percentage: 3.0, maxPositions: 2187 },
  { level: 8, percentage: 2.5, maxPositions: 6561 },
  { level: 9, percentage: 2.0, maxPositions: 19683 },
  { level: 10, percentage: 1.5, maxPositions: 59049 },
];

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  planMode: 'MATRIX_3X10',
  membershipPriceMxn: 500,
  maxCommissionPct: 45,
  operatingMarginPct: 55,
  fastStartMonths: 2,
  binaryCarryoverMax: 2,
  matrixRules: DEFAULT_MATRIX_3X10_RULES,
};

export const MATRIX_RANK_MAX_DEPTH: Record<MatrixRankCode, number> = {
  ASOCIADO: 1,
  LIDER: 3,
  DIRECTOR: 6,
  EMBAJADOR: 10,
};

export const MATRIX_RANK_ORDER: Record<MatrixRankCode, number> = {
  ASOCIADO: 1,
  LIDER: 2,
  DIRECTOR: 3,
  EMBAJADOR: 4,
};

export const BINARY_RANK_CAPS: Record<string, number> = {
  BRONCE: 550,
  PLATA: 1150,
  ORO: 2800,
  PLATINO: 5000,
  DIAMANTE: 18250,
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Evalúa el rango de cada asociado en Matriz 3x10 de abajo hacia arriba (iterativo
 * hasta convergencia) según las reglas de negocio:
 * - Asociado: Membresía activa -> Nivel 1
 * - Líder: 3 patrocinados directos activos -> Niveles 1 a 3
 * - Director: 3 directos activos y 2 con rango Líder+ -> Niveles 1 a 6
 * - Embajador: 3 directos con rango Líder+, uno de ellos Director+ -> Niveles 1 a 10
 */
export function evaluateMatrixRanks(
  members: EngineMemberInput[]
): Record<string, MatrixRankCode> {
  const bySponsor = new Map<string, EngineMemberInput[]>();
  for (const m of members) {
    if (m.sponsorId) {
      const list = bySponsor.get(m.sponsorId) || [];
      list.push(m);
      bySponsor.set(m.sponsorId, list);
    }
  }

  const ranks: Record<string, MatrixRankCode> = {};
  for (const m of members) {
    ranks[m.id] = 'ASOCIADO';
  }

  // Iteramos hasta que ningún rango cambie (máx. 12 pasadas para profundidad 10)
  for (let pass = 0; pass < 12; pass++) {
    let changed = false;
    for (const m of members) {
      if (!m.isActiveThisPeriod) {
        if (ranks[m.id] !== 'ASOCIADO') {
          ranks[m.id] = 'ASOCIADO';
          changed = true;
        }
        continue;
      }

      const activeDirects = (bySponsor.get(m.id) || []).filter((d) => d.isActiveThisPeriod);
      const leaderOrHigherCount = activeDirects.filter(
        (d) => MATRIX_RANK_ORDER[ranks[d.id]] >= MATRIX_RANK_ORDER.LIDER
      ).length;
      const directorOrHigherCount = activeDirects.filter(
        (d) => MATRIX_RANK_ORDER[ranks[d.id]] >= MATRIX_RANK_ORDER.DIRECTOR
      ).length;

      let nextRank: MatrixRankCode = 'ASOCIADO';
      if (leaderOrHigherCount >= 3 && directorOrHigherCount >= 1) {
        nextRank = 'EMBAJADOR';
      } else if (activeDirects.length >= 3 && leaderOrHigherCount >= 2) {
        nextRank = 'DIRECTOR';
      } else if (activeDirects.length >= 3) {
        nextRank = 'LIDER';
      }

      if (ranks[m.id] !== nextRank) {
        ranks[m.id] = nextRank;
        changed = true;
      }
    }
    if (!changed) break;
  }

  return ranks;
}

/**
 * Ejecuta el cálculo de cierre mensual en modo MATRIZ 3x10 con compresión dinámica.
 */
export function runMatrix3x10Closing(
  periodKey: string,
  members: EngineMemberInput[],
  settings: SystemSettings = DEFAULT_SYSTEM_SETTINGS
): ClosingSummary {
  const memberMap = new Map<string, EngineMemberInput>();
  for (const m of members) {
    memberMap.set(m.id, m);
  }

  const ruleMap = new Map<number, MatrixLevelRule>();
  for (const r of settings.matrixRules) {
    ruleMap.set(r.level, r);
  }

  const ranksByUser = evaluateMatrixRanks(members);
  const activeMembers = members.filter((m) => m.isActiveThisPeriod);
  const totalPaidMemberships = activeMembers.length;
  const totalRevenueMxn = round2(totalPaidMemberships * settings.membershipPriceMxn);
  const maxCommissionPoolMxn = round2(totalRevenueMxn * (settings.maxCommissionPct / 100));

  const ledger: LedgerEntry[] = [];
  const totalsByReceiver: Record<string, number> = {};

  for (const source of activeMembers) {
    let currentParentId = source.placementId ?? source.sponsorId;
    let effectiveLevel = 1;
    let skippedInactive = 0;
    const visited = new Set<string>([source.id]);

    while (currentParentId && effectiveLevel <= 10) {
      if (visited.has(currentParentId)) break; // Protección contra ciclos
      visited.add(currentParentId);

      const upline = memberMap.get(currentParentId);
      if (!upline) break;

      if (!upline.isActiveThisPeriod) {
        // Compresión dinámica: el inactivo no cobra y NO consume un nivel
        skippedInactive += 1;
        currentParentId = upline.placementId ?? upline.sponsorId;
        continue;
      }

      const uplineRank = ranksByUser[upline.id] || 'ASOCIADO';
      const maxUnlockedLevel = MATRIX_RANK_MAX_DEPTH[uplineRank];

      if (effectiveLevel <= maxUnlockedLevel) {
        const rule = ruleMap.get(effectiveLevel);
        if (rule && rule.percentage > 0) {
          const amountMxn = round2(settings.membershipPriceMxn * (rule.percentage / 100));
          const isFastStartWeekly =
            effectiveLevel === 1 && source.monthsActive <= settings.fastStartMonths;

          ledger.push({
            receiverUserId: upline.id,
            sourceUserId: source.id,
            level: effectiveLevel,
            compressedSkipped: skippedInactive,
            percentage: rule.percentage,
            amountMxn,
            commissionType: isFastStartWeekly ? 'FAST_START' : 'MATRIX_LEVEL',
            isFastStartWeekly,
          });

          totalsByReceiver[upline.id] = round2((totalsByReceiver[upline.id] || 0) + amountMxn);
        }
      }

      effectiveLevel += 1;
      currentParentId = upline.placementId ?? upline.sponsorId;
    }
  }

  let totalCommissionsMxn = round2(ledger.reduce((acc, e) => acc + e.amountMxn, 0));
  let prorationFactor = 1;

  // Salvaguarda financiera: nunca exceder la bolsa máxima del 45%
  if (totalCommissionsMxn > maxCommissionPoolMxn && totalCommissionsMxn > 0) {
    prorationFactor = Number((maxCommissionPoolMxn / totalCommissionsMxn).toFixed(4));
    for (const entry of ledger) {
      entry.amountMxn = round2(entry.amountMxn * prorationFactor);
    }
    for (const uid of Object.keys(totalsByReceiver)) {
      totalsByReceiver[uid] = round2(totalsByReceiver[uid] * prorationFactor);
    }
    totalCommissionsMxn = round2(ledger.reduce((acc, e) => acc + e.amountMxn, 0));
  }

  const operatingMarginMxn = round2(totalRevenueMxn - totalCommissionsMxn);
  const commissionPctOfBv =
    totalRevenueMxn > 0 ? round2((totalCommissionsMxn / totalRevenueMxn) * 100) : 0;

  return {
    periodKey,
    planMode: 'MATRIX_3X10',
    totalPaidMemberships,
    totalRevenueMxn,
    maxCommissionPoolMxn,
    totalCommissionsMxn,
    operatingMarginMxn,
    commissionPctOfBv,
    withinCap: commissionPctOfBv <= settings.maxCommissionPct,
    prorationFactor,
    ranksByUser,
    totalsByReceiver,
    ledger,
  };
}

/**
 * Ejecuta el cierre en modo opcional BINARIO POR NIVELES (BINARY_10)
 * con pareo 1:1 mensual, arrastre (carryover), topes por rango y prorrateo automático al 45%.
 */
export function runBinary10Closing(
  periodKey: string,
  members: EngineMemberInput[],
  settings: SystemSettings = DEFAULT_SYSTEM_SETTINGS
): ClosingSummary {
  const activeMembers = members.filter((m) => m.isActiveThisPeriod);
  const totalPaidMemberships = activeMembers.length;
  const totalRevenueMxn = round2(totalPaidMemberships * settings.membershipPriceMxn);
  const maxCommissionPoolMxn = round2(totalRevenueMxn * (settings.maxCommissionPct / 100));

  const childrenByPlacement = new Map<string, EngineMemberInput[]>();
  for (const m of members) {
    if (m.placementId) {
      const list = childrenByPlacement.get(m.placementId) || [];
      list.push(m);
      childrenByPlacement.set(m.placementId, list);
    }
  }

  function countSubtreeActive(rootId: string, maxDepth = 10): number {
    let count = 0;
    const queue: Array<{ id: string; depth: number }> = [{ id: rootId, depth: 1 }];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const kids = childrenByPlacement.get(cur.id) || [];
      for (const k of kids) {
        if (k.isActiveThisPeriod) count += 1;
        if (cur.depth < maxDepth) {
          queue.push({ id: k.id, depth: cur.depth + 1 });
        }
      }
    }
    return count;
  }

  const ledger: LedgerEntry[] = [];
  const totalsByReceiver: Record<string, number> = {};
  const ranksByUser: Record<string, RankCode> = {};

  for (const m of activeMembers) {
    const kids = childrenByPlacement.get(m.id) || [];
    const leftChild = kids.find((k) => k.leg === 'LEFT');
    const rightChild = kids.find((k) => k.leg === 'RIGHT');

    const leftVol =
      (m.carryoverLeft || 0) +
      (leftChild ? (leftChild.isActiveThisPeriod ? 1 : 0) + countSubtreeActive(leftChild.id, 9) : 0) *
        settings.membershipPriceMxn;
    const rightVol =
      (m.carryoverRight || 0) +
      (rightChild ? (rightChild.isActiveThisPeriod ? 1 : 0) + countSubtreeActive(rightChild.id, 9) : 0) *
        settings.membershipPriceMxn;

    const pairedVolume = Math.min(leftVol, rightVol);
    const rank: RankCode =
      pairedVolume >= 25000
        ? 'DIAMANTE'
        : pairedVolume >= 10000
          ? 'PLATINO'
          : pairedVolume >= 5000
            ? 'ORO'
            : pairedVolume >= 2000
              ? 'PLATA'
              : 'BRONCE';
    ranksByUser[m.id] = rank;

    if (pairedVolume > 0) {
      // 20% sobre pierna menor pareada, limitado al tope mensual del rango
      const rawBonus = round2(pairedVolume * 0.2);
      const cappedBonus = Math.min(rawBonus, BINARY_RANK_CAPS[rank]);

      ledger.push({
        receiverUserId: m.id,
        sourceUserId: m.id,
        level: 1,
        compressedSkipped: 0,
        percentage: 20,
        amountMxn: cappedBonus,
        commissionType: 'BINARY_PAIR',
        isFastStartWeekly: false,
      });
      totalsByReceiver[m.id] = cappedBonus;
    }
  }

  let totalCommissionsMxn = round2(ledger.reduce((acc, e) => acc + e.amountMxn, 0));
  let prorationFactor = 1;

  if (totalCommissionsMxn > maxCommissionPoolMxn && totalCommissionsMxn > 0) {
    prorationFactor = Number((maxCommissionPoolMxn / totalCommissionsMxn).toFixed(4));
    for (const entry of ledger) {
      entry.amountMxn = round2(entry.amountMxn * prorationFactor);
    }
    for (const uid of Object.keys(totalsByReceiver)) {
      totalsByReceiver[uid] = round2(totalsByReceiver[uid] * prorationFactor);
    }
    totalCommissionsMxn = round2(ledger.reduce((acc, e) => acc + e.amountMxn, 0));
  }

  const operatingMarginMxn = round2(totalRevenueMxn - totalCommissionsMxn);
  const commissionPctOfBv =
    totalRevenueMxn > 0 ? round2((totalCommissionsMxn / totalRevenueMxn) * 100) : 0;

  return {
    periodKey,
    planMode: 'BINARY_10',
    totalPaidMemberships,
    totalRevenueMxn,
    maxCommissionPoolMxn,
    totalCommissionsMxn,
    operatingMarginMxn,
    commissionPctOfBv,
    withinCap: commissionPctOfBv <= settings.maxCommissionPct,
    prorationFactor,
    ranksByUser,
    totalsByReceiver,
    ledger,
  };
}

export function runMonthlyClosing(
  periodKey: string,
  members: EngineMemberInput[],
  settings: SystemSettings = DEFAULT_SYSTEM_SETTINGS
): ClosingSummary {
  if (settings.planMode === 'BINARY_10') {
    return runBinary10Closing(periodKey, members, settings);
  }
  return runMatrix3x10Closing(periodKey, members, settings);
}
