import { describe, expect, it } from 'vitest';
import { EMPTY_RULE, buildRulePayload, formFromRule, isStale, percentTotal, toggleTarget, validatePeriod, validateRule } from './allocationRules';

const form = { ...EMPTY_RULE, name: ' Alquiler ', dimensionId: '1', accounts: ['6010101'], validFrom: '2026-01-01', targets: [{ centerId: 1, percent: '33.3333' }, { centerId: 2, percent: '66.6667' }] };

describe('Distribución de Gastos: reglas del front', () => {
  it('acepta porcentajes que suman 100 sin error de coma flotante', () => {
    expect(percentTotal(form.targets)).toBe(100);
    expect(validateRule(form)).toEqual({});
  });

  it('marca lo que falta', () => {
    expect(validateRule({ ...EMPTY_RULE })).toMatchObject({ name: expect.any(String), dimensionId: expect.any(String), accounts: expect.any(String), targets: expect.any(String), validFrom: expect.any(String) });
    expect(validateRule({ ...form, targets: [{ centerId: 1, percent: '90' }] }).targets).toBe('page.allocations.error.percentTotal');
    expect(validateRule({ ...form, basis: 'STAT' }).driverId).toBeTruthy();
    expect(validateRule({ ...form, validTo: '2025-12-31' }).validTo).toBeTruthy();
  });

  it('arma el envío y vuelve del registro guardado', () => {
    expect(buildRulePayload(form)).toMatchObject({ name: 'Alquiler', dimensionId: 1, sourceCenterId: 0, driverId: 0 });
    expect(buildRulePayload({ ...form, basis: 'SALES' }).targets).toEqual([{ centerId: 1 }, { centerId: 2 }]);
    const back = formFromRule({ id: 3, name: 'x', dimensionId: 1, sourceCenterId: 0, basis: 'PCT', accounts: ['1'], targets: [{ centerId: 2, percent: 100 }], priority: 1, dayRun: 5, autoPost: false, validFrom: '2026-01-01', validTo: null });
    expect(back).toMatchObject({ sourceCenterId: '', validTo: '', targets: [{ centerId: 2, percent: '100' }] });
  });

  it('marca y desmarca destinos; solo meses terminados; avisa la diferencia', () => {
    expect(toggleTarget(toggleTarget([], 4), 4)).toEqual([]);
    expect(validatePeriod('2026-12', new Date(2026, 11, 21))).toBe('page.allocations.error.periodOpen');
    expect(validatePeriod('2026-11', new Date(2026, 11, 21))).toBe('');
    expect(isStale({ state: 'POSTED', amount: 10.5, posted: 10, error: '' })).toBe(true);
    expect(isStale({ state: 'PENDING', amount: 10, posted: 0 })).toBe(false);
  });
});
