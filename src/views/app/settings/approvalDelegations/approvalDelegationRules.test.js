import { describe, expect, test } from 'vitest';
import { EMPTY_FORM, buildDelegationPayload, delegationState, validateDelegation } from './approvalDelegationRules';

const ok = () => ({ ...EMPTY_FORM(), delegateUserId: '9', dateFrom: '2026-12-22', dateTo: '2026-12-31' });

describe('Delegación de aprobaciones: reglas del front', () => {
  test('una delegación válida y sus errores', () => {
    expect(validateDelegation(ok(), { sessionUserId: 2 })).toEqual({});
    expect(validateDelegation({ ...ok(), delegateUserId: '' }, { sessionUserId: 2 })).toHaveProperty('delegateUserId');
    expect(validateDelegation({ ...ok(), delegateUserId: '2' }, { sessionUserId: 2 }).delegateUserId).toMatch(/self/);
    expect(validateDelegation({ ...ok(), delegatorUserId: '9' }, { sessionUserId: 2 }).delegateUserId).toMatch(/self/);
    expect(validateDelegation({ ...ok(), dateTo: '2026-12-21' }, { sessionUserId: 2 })).toHaveProperty('dateTo');
    expect(validateDelegation({ ...ok(), dateFrom: '' }, { sessionUserId: 2 })).toHaveProperty('dateFrom');
    expect(validateDelegation({ ...ok(), note: 'x'.repeat(201) }, { sessionUserId: 2 })).toHaveProperty('note');
  });
  test('el cuerpo solo manda quién delega cuando se eligió (administrador) y recorta la nota', () => {
    expect(buildDelegationPayload({ ...ok(), note: '  Vacaciones ' })).toEqual({ delegateUserId: 9, dateFrom: '2026-12-22', dateTo: '2026-12-31', note: 'Vacaciones' });
    expect(buildDelegationPayload({ ...ok(), delegatorUserId: '5' })).toMatchObject({ delegatorUserId: 5 });
  });
  test('estado respecto de hoy: futura, vigente (extremos incluidos) y vencida', () => {
    const row = { dateFrom: '2026-12-22', dateTo: '2026-12-31' };
    expect(delegationState(row, '2026-12-21')).toBe('future');
    expect(delegationState(row, '2026-12-22')).toBe('active');
    expect(delegationState(row, '2026-12-31')).toBe('active');
    expect(delegationState(row, '2027-01-01')).toBe('expired');
  });
});
