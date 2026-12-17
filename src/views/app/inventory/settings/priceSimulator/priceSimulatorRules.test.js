import { describe, it, expect } from 'vitest';
import { validateSimulation, buildParams, toggleLevel, validateReason, buildApplyBody, INITIAL_SIM } from './priceSimulatorRules';

describe('priceSimulatorRules', () => {
  it('exige valor y respeta rangos por modo', () => {
    expect(validateSimulation({ ...INITIAL_SIM, value: '' }).value).toBeTruthy();
    expect(validateSimulation({ ...INITIAL_SIM, value: '600' }).value).toBeTruthy();
    expect(validateSimulation({ ...INITIAL_SIM, value: '-91' }).value).toBeTruthy();
    expect(validateSimulation({ ...INITIAL_SIM, value: '10' })).toEqual({});
    expect(validateSimulation({ ...INITIAL_SIM, mode: 'margin', value: '100' }).value).toBeTruthy();
    expect(validateSimulation({ ...INITIAL_SIM, mode: 'margin', value: '0' }).value).toBeTruthy();
    expect(validateSimulation({ ...INITIAL_SIM, mode: 'margin', value: '30' })).toEqual({});
  });
  it('exige al menos un nivel', () => {
    expect(validateSimulation({ ...INITIAL_SIM, value: '5', levels: [] }).levels).toBeTruthy();
  });
  it('arma parámetros solo con filtros con valor', () => {
    expect(buildParams({ ...INITIAL_SIM, value: '10', levels: [2, 1] })).toEqual({ mode: 'percent', value: 10, levels: '1,2' });
    expect(buildParams({ ...INITIAL_SIM, value: '10', typeId: 3, productCode: ' A1 ' })).toMatchObject({ typeId: 3, productCode: 'A1' });
  });
  it('alterna niveles', () => {
    expect(toggleLevel([1, 2], 2)).toEqual([1]);
    expect(toggleLevel([1], 3)).toEqual([1, 3]);
  });
  it('motivo de 3 a 200 caracteres', () => {
    expect(validateReason('ab')).toBeTruthy();
    expect(validateReason('x'.repeat(201))).toBeTruthy();
    expect(validateReason('Ajuste anual')).toBeNull();
    expect(buildApplyBody(' Ajuste ', new Set([4]))).toEqual({ reason: 'Ajuste', excludedDistIds: [4] });
  });
});
