import { describe, expect, test } from 'vitest';
import { buildEstimatePayload, canAddEstimate, canApproveEstimate, canEditEstimate, canVoidEstimate, mapEstimateToForm, normalizeEstimates, validateEstimate } from './estimateRules';

const OPTS = { startDate: '2026-01-10', today: '2026-06-15' };

describe('validateEstimate', () => {
  test('fecha real, no futura y no anterior al inicio; avance mayor a 0 con máximo 2 decimales', () => {
    expect(validateEstimate({ date: '2026-03-01', grossAmount: '100' }, OPTS)).toEqual({});
    expect(validateEstimate({ date: '2026-02-30', grossAmount: '100' }, OPTS).date).toMatch(/error\.date$/);
    expect(validateEstimate({ date: '2026-07-01', grossAmount: '100' }, OPTS).date).toMatch(/dateFuture/);
    expect(validateEstimate({ date: '2026-01-09', grossAmount: '100' }, OPTS).date).toMatch(/dateBeforeStart/);
    ['', '0', '-5', '1.234', 'abc'].forEach((v) => expect(validateEstimate({ date: '2026-03-01', grossAmount: v }, OPTS).grossAmount).toBeTruthy());
  });
  test('la descripción no pasa de 200 caracteres', () => {
    expect(validateEstimate({ date: '2026-03-01', grossAmount: '1', description: 'x'.repeat(201) }, OPTS).description).toBeTruthy();
  });
});

describe('payload, mapeo y acciones', () => {
  test('el payload manda solo fecha, descripción y avance (nunca el cálculo)', () => {
    expect(buildEstimatePayload({ date: '2026-03-01', description: ' Avance   1 ', grossAmount: '100.5', netAmount: 9 })).toEqual({ date: '2026-03-01', description: 'Avance 1', grossAmount: 100.5 });
  });
  test('mapEstimateToForm', () => {
    expect(mapEstimateToForm({ id: 3, date: '2026-03-01T00:00:00', description: 'A', grossAmount: '100.50' })).toEqual({ id: 3, date: '2026-03-01', description: 'A', grossAmount: '100.5' });
  });
  test('qué se puede hacer según el estado', () => {
    expect([canEditEstimate('BORRADOR'), canEditEstimate('APROBADA')]).toEqual([true, false]);
    expect([canApproveEstimate('BORRADOR'), canApproveEstimate('FACTURADA')]).toEqual([true, false]);
    expect(['BORRADOR', 'APROBADA'].map(canVoidEstimate)).toEqual([true, true]);
    expect(['FACTURADA', 'ANULADA'].map(canVoidEstimate)).toEqual([false, false]);
  });
  test('solo un proyecto externo, vivo y guardado recibe estimaciones', () => {
    expect(canAddEstimate(2, 'EJECUCION', true)).toBe(true);
    expect(canAddEstimate(1, 'EJECUCION', true)).toBe(false);
    expect(canAddEstimate(2, 'CERRADO', true)).toBe(false);
    expect(canAddEstimate(2, 'ABIERTO', false)).toBe(false);
  });
  test('una respuesta rara se normaliza a vacío', () => {
    expect(normalizeEstimates(null)).toEqual({ summary: {}, rows: [] });
  });
});
