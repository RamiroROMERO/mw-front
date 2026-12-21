import { describe, expect, test } from 'vitest';
import {
  buildDecision, canCancel, canDecide, canRequest, describeRanges, emptyRule, fromApiRules, needsApproval, normalizeInbox, normalizeState, normalizeSummary, rulesAreValid, statusColor, statusId,
  stepId, toApiRules, typeId, validateReason, validateRules
} from './approvalRules';

const state = (extra = {}) => normalizeState({ status: 'none', required: true, ...extra });

describe('estado y botones', () => {
  test('normaliza un estado ausente', () => {
    expect(normalizeState(undefined)).toEqual({ status: 'none', required: false, amount: 0, levelsForAmount: 0, request: null, steps: [], next: null });
  });
  test('colores y textos por estado', () => {
    expect(statusColor('pending')).toBe('warning'); expect(statusColor('approved')).toBe('success'); expect(statusColor('rejected')).toBe('danger'); expect(statusColor('x')).toBe('secondary');
    expect(statusId('approved')).toBe('approval.status.approved'); expect(statusId('x')).toBe('approval.status.none');
    expect(typeId('FUEL')).toBe('approval.type.FUEL'); expect(typeId('x')).toBe('approval.type.PO');
    expect(stepId('rejected')).toBe('approval.step.rejected'); expect(stepId('raro')).toBe('approval.step.requested');
  });
  test('solo se pide con el documento guardado, el tipo con reglas y sin aprobación vigente', () => {
    expect(canRequest({ documentId: 5, state: state() })).toBe(true);
    expect(canRequest({ documentId: 5, state: state({ status: 'rejected' }) })).toBe(true);
    expect(canRequest({ documentId: 0, state: state() })).toBe(false);
    expect(canRequest({ documentId: 5, state: state({ required: false }) })).toBe(false);
    expect(canRequest({ documentId: 5, state: state({ status: 'pending' }) })).toBe(false);
    expect(canRequest({ documentId: 5, state: state({ status: 'approved' }) })).toBe(false);
  });
  test('cancela quien la pidió, mientras está pendiente', () => {
    const pending = state({ status: 'pending', request: { requestedBy: 3 } });
    expect(canCancel({ state: pending, userId: 3 })).toBe(true);
    expect(canCancel({ state: pending, userId: 4 })).toBe(false);
    expect(canCancel({ state: state({ status: 'approved', request: { requestedBy: 3 } }), userId: 3 })).toBe(false);
  });
  test('decide el aprobador del nivel, no quien pidió', () => {
    const pending = state({ status: 'pending', request: { requestedBy: 3 }, next: { level: 1, approverUserId: 7 } });
    expect(canDecide({ state: pending, userId: 7 })).toBe(true);
    expect(canDecide({ state: pending, userId: 8 })).toBe(false);
    expect(canDecide({ state: { ...pending, request: { requestedBy: 7 } }, userId: 7 })).toBe(false);
    // delegación vigente (SPEC v2-219-sr): el delegado ve los botones, otro no, y quien pidió tampoco aunque sea delegado
    const delegated = { ...pending, next: { ...pending.next, delegateUserIds: [9] } };
    expect(canDecide({ state: delegated, userId: 9 })).toBe(true);
    expect(canDecide({ state: delegated, userId: 10 })).toBe(false);
    expect(canDecide({ state: { ...delegated, request: { requestedBy: 9 } }, userId: 9 })).toBe(false);
    expect(canDecide({ state: state({ status: 'approved', next: null }), userId: 7 })).toBe(false);
  });
  test('avisa que falta aprobación solo si el tipo la exige', () => {
    expect(needsApproval(state({ status: 'pending' }))).toBe(true);
    expect(needsApproval(state({ status: 'approved' }))).toBe(false);
    expect(needsApproval(state({ required: false }))).toBe(false);
  });
});

describe('decisión', () => {
  test('rechazar exige motivo; el motivo tiene tope', () => {
    expect(validateReason('reject', '  ')).toBe('approval.error.reasonRequired');
    expect(validateReason('approve', '')).toBeNull();
    expect(validateReason('reject', 'x'.repeat(201))).toBe('approval.error.reasonLong');
    expect(validateReason('reject', 'caro')).toBeNull();
    expect(buildDecision('reject', ' caro ')).toEqual({ decision: 'reject', reason: 'caro' });
  });
  test('bandeja y resumen seguros', () => {
    expect(normalizeInbox(undefined)).toEqual([]); expect(normalizeInbox([{ id: 1 }])).toHaveLength(1);
    expect(normalizeSummary(undefined)).toEqual({ pending: 0 }); expect(normalizeSummary({ pending: '3' })).toEqual({ pending: 3 }); expect(normalizeSummary({ pending: -2 })).toEqual({ pending: 0 });
  });
});

const rule = (minAmount, maxAmount, level, approverUserId = 5) => ({ minAmount: String(minAmount), maxAmount: maxAmount === null ? '' : String(maxAmount), level, approverUserId });

describe('reglas', () => {
  test('ida y vuelta con la API', () => {
    const rows = fromApiRules([{ minAmount: 5000, maxAmount: null, level: 1, approverUserId: 7, approverName: 'x' }]);
    expect(rows).toEqual([{ minAmount: '5000', maxAmount: '', level: 1, approverUserId: 7 }]);
    expect(toApiRules(rows)).toEqual([{ minAmount: '5000', maxAmount: null, level: 1, approverUserId: 7 }]);
    expect(fromApiRules(undefined)).toEqual([]);
    expect(emptyRule(2)).toEqual({ minAmount: '', maxAmount: '', level: 2, approverUserId: 0 });
  });
  test('errores por campo: monto, máximo, nivel y aprobador', () => {
    const v = validateRules([{ minAmount: 'x', maxAmount: '1.234', level: 9, approverUserId: 0 }]);
    expect(v.rowErrors[0]).toEqual({ minAmount: 'approval.error.min', maxAmount: 'approval.error.max', level: 'approval.error.level', approverUserId: 'approval.error.approver' });
    expect(validateRules([rule(100, 100, 1)]).rowErrors[0].maxAmount).toBe('approval.error.maxLess');
    expect(validateRules([rule(100, 50, 1)]).rowErrors[0].maxAmount).toBe('approval.error.maxLess');
  });
  test('los niveles de cada tramo deben ser 1, 2, 3 sin saltos ni repetidos', () => {
    expect(validateRules([rule(100, null, 2)]).general).toBe('approval.error.levels');
    expect(validateRules([rule(100, null, 1), rule(100, null, 1, 9)]).general).toBe('approval.error.levels');
    expect(validateRules([rule(100, null, 1), rule(200, null, 3)]).general).toBe('approval.error.levels');
    expect(validateRules([rule(5000, null, 1), rule(25000, null, 2), rule(100000, null, 3)])).toEqual({ rowErrors: {}, general: null });
    expect(rulesAreValid([rule(100, 200, 1), rule(200, null, 1, 9)])).toBe(true);
    expect(rulesAreValid([])).toBe(true);
  });
  test('resumen por tramo', () => {
    expect(describeRanges([rule(5000, null, 1), rule(25000, null, 2)])).toEqual([{ from: 0, to: 5000, levels: 0 }, { from: 5000, to: 25000, levels: 1 }, { from: 25000, to: null, levels: 2 }]);
    expect(describeRanges([])).toEqual([{ from: 0, to: null, levels: 0 }]);
  });
});
