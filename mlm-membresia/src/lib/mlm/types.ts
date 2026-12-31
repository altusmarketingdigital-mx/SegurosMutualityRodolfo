export type PlanMode = 'MATRIX_3X10' | 'BINARY_10';
export type UserRole = 'ADMIN' | 'ASOCIADO';
export type MembershipStatus = 'ACTIVA' | 'PENDIENTE' | 'VENCIDA';
export type ServiceProcessStatus = 'EN_TRAMITE' | 'ACTIVO' | 'SUSPENDIDO';
export type MatrixRankCode = 'ASOCIADO' | 'LIDER' | 'DIRECTOR' | 'EMBAJADOR';
export type BinaryRankCode = 'BRONCE' | 'PLATA' | 'ORO' | 'PLATINO' | 'DIAMANTE';
export type RankCode = MatrixRankCode | BinaryRankCode;

export interface MatrixLevelRule {
  level: number;
  percentage: number; // e.g. 10.0 = 10%
  maxPositions: number;
}

export interface SystemSettings {
  planMode: PlanMode;
  membershipPriceMxn: number; // $500.00 MXN
  maxCommissionPct: number; // 45%
  operatingMarginPct: number; // 55%
  fastStartMonths: number; // 2 meses
  binaryCarryoverMax: number; // 2 meses
  matrixRules: MatrixLevelRule[];
}

export interface EngineMemberInput {
  id: string;
  fullName: string;
  sponsorId: string | null;
  placementId: string | null;
  leg?: 'LEFT' | 'RIGHT' | null;
  isActiveThisPeriod: boolean;
  monthsActive: number; // 1 o 2 => elegible a liberación semanal de Bono Inicio Rápido
  carryoverLeft?: number;
  carryoverRight?: number;
}

export interface LedgerEntry {
  receiverUserId: string;
  sourceUserId: string;
  level: number;
  compressedSkipped: number;
  percentage: number;
  amountMxn: number;
  commissionType: 'MATRIX_LEVEL' | 'FAST_START' | 'BINARY_PAIR';
  isFastStartWeekly: boolean;
}

export interface ClosingSummary {
  periodKey: string;
  planMode: PlanMode;
  totalPaidMemberships: number;
  totalRevenueMxn: number;
  maxCommissionPoolMxn: number;
  totalCommissionsMxn: number;
  operatingMarginMxn: number;
  commissionPctOfBv: number;
  withinCap: boolean;
  prorationFactor: number;
  ranksByUser: Record<string, RankCode>;
  totalsByReceiver: Record<string, number>;
  ledger: LedgerEntry[];
}
