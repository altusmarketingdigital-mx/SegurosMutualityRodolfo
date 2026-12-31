import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MATRIX_3X10_RULES,
  DEFAULT_SYSTEM_SETTINGS,
  evaluateMatrixRanks,
  runMatrix3x10Closing,
  runBinary10Closing,
} from './commissionEngine';
import { EngineMemberInput } from './types';

test('La tabla Matriz 3x10 suma exactamente 45.0% ($225 MXN sobre $500 MXN)', () => {
  const totalPct = DEFAULT_MATRIX_3X10_RULES.reduce((acc, r) => acc + r.percentage, 0);
  assert.equal(totalPct, 45);
  assert.equal(500 * (totalPct / 100), 225);
});

test('Desbloqueo de rangos: Líder con 3 directos activos cobra Niveles 1 a 3', () => {
  const members: EngineMemberInput[] = [
    { id: 'root', fullName: 'Raíz', sponsorId: null, placementId: null, isActiveThisPeriod: true, monthsActive: 6 },
    { id: 'd1', fullName: 'D1', sponsorId: 'root', placementId: 'root', isActiveThisPeriod: true, monthsActive: 4 },
    { id: 'd2', fullName: 'D2', sponsorId: 'root', placementId: 'root', isActiveThisPeriod: true, monthsActive: 3 },
    { id: 'd3', fullName: 'D3', sponsorId: 'root', placementId: 'root', isActiveThisPeriod: true, monthsActive: 1 }, // Fast start
    { id: 'n2_1', fullName: 'N2-1', sponsorId: 'd1', placementId: 'd1', isActiveThisPeriod: true, monthsActive: 2 },
    { id: 'n3_1', fullName: 'N3-1', sponsorId: 'n2_1', placementId: 'n2_1', isActiveThisPeriod: true, monthsActive: 2 },
  ];

  const ranks = evaluateMatrixRanks(members);
  assert.equal(ranks.root, 'LIDER');
  assert.equal(ranks.d1, 'ASOCIADO');

  const result = runMatrix3x10Closing('2026-12', members, DEFAULT_SYSTEM_SETTINGS);
  // Root cobra: 3 directos ($50 c/u = $150) + 1 en N2 ($40) + 1 en N3 ($30) = $220 MXN
  assert.equal(result.totalsByReceiver.root, 220);
  assert.equal(result.withinCap, true);
  assert.ok(result.commissionPctOfBv <= 45);

  // D3 tiene monthsActive = 1 => su comisión a root es FAST_START semanal
  const fastStartEntry = result.ledger.find(
    (e) => e.receiverUserId === 'root' && e.sourceUserId === 'd3'
  );
  assert.equal(fastStartEntry?.isFastStartWeekly, true);
  assert.equal(fastStartEntry?.commissionType, 'FAST_START');
});

test('Compresión dinámica: un inactivo no cobra y compacta hacia el siguiente activo superior', () => {
  const members: EngineMemberInput[] = [
    { id: 'root', fullName: 'Raíz', sponsorId: null, placementId: null, isActiveThisPeriod: true, monthsActive: 6 },
    { id: 'inactive_mid', fullName: 'Inactivo', sponsorId: 'root', placementId: 'root', isActiveThisPeriod: false, monthsActive: 5 },
    { id: 'active_child', fullName: 'Activo Hijo', sponsorId: 'inactive_mid', placementId: 'inactive_mid', isActiveThisPeriod: true, monthsActive: 3 },
  ];

  const result = runMatrix3x10Closing('2026-12', members, DEFAULT_SYSTEM_SETTINGS);
  // inactive_mid no cobra nada
  assert.equal(result.totalsByReceiver.inactive_mid, undefined);
  // active_child se compacta al Nivel 1 de root ($50 MXN) con compressedSkipped = 1
  const compressed = result.ledger.find(
    (e) => e.receiverUserId === 'root' && e.sourceUserId === 'active_child'
  );
  assert.ok(compressed);
  assert.equal(compressed.level, 1);
  assert.equal(compressed.compressedSkipped, 1);
  assert.equal(compressed.amountMxn, 50);
});

test('Modo Binario 10 respeta el tope del 45% mediante prorrateo automático', () => {
  const members: EngineMemberInput[] = [
    { id: 'b_root', fullName: 'Binario Root', sponsorId: null, placementId: null, isActiveThisPeriod: true, monthsActive: 6, carryoverLeft: 5000, carryoverRight: 5000 },
    { id: 'b_left', fullName: 'Left', sponsorId: 'b_root', placementId: 'b_root', leg: 'LEFT', isActiveThisPeriod: true, monthsActive: 3 },
    { id: 'b_right', fullName: 'Right', sponsorId: 'b_root', placementId: 'b_root', leg: 'RIGHT', isActiveThisPeriod: true, monthsActive: 3 },
  ];

  const result = runBinary10Closing('2026-12', members, {
    ...DEFAULT_SYSTEM_SETTINGS,
    planMode: 'BINARY_10',
  });
  assert.equal(result.withinCap, true);
  assert.ok(result.commissionPctOfBv <= 45);
  assert.ok(result.prorationFactor < 1);
});
