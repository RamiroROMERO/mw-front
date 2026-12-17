import { describe, it, expect } from 'vitest';
import { isMonday, validateAdjustment, buildAdjustmentPayload, weekParam, normalizeProjection, normalizeRows } from './cashFlowProjectionRules';

describe('cashFlowProjectionRules', () => {
  it('reconoce lunes reales', () => {
    expect(isMonday('2026-12-14')).toBe(true);
    expect(isMonday('2026-12-15')).toBe(false);
    expect(isMonday('2026-02-30')).toBe(false);
    expect(isMonday('')).toBe(false);
  });
  it('valida el ajuste con las reglas del back', () => {
    expect(validateAdjustment({ weekStart: '2026-12-14', direction: 'IN', amount: '10.50', description: 'abc' })).toEqual({});
    const errors = validateAdjustment({ weekStart: '2026-12-15', direction: 'X', amount: '0', description: 'ab' });
    expect(Object.keys(errors).sort()).toEqual(['amount', 'description', 'direction', 'weekStart']);
    expect(validateAdjustment({ weekStart: '2026-12-14', direction: 'IN', amount: '1.234', description: 'abc' }).amount).toBeTruthy();
  });
  it('arma el cuerpo con monto numérico y texto recortado', () => {
    expect(buildAdjustmentPayload({ weekStart: '2026-12-14', direction: 'OUT', amount: ' 5 ', description: ' hola ' })).toEqual({ weekStart: '2026-12-14', direction: 'OUT', amount: 5, description: 'hola' });
  });
  it('traduce la columna a semana o posterior', () => {
    expect(weekParam(0)).toBe('1');
    expect(weekParam(12)).toBe('13');
    expect(weekParam(13)).toBe('later');
  });
  it('normaliza respuestas raras', () => {
    expect(normalizeProjection(null).weeks).toEqual([]);
    expect(normalizeProjection({ data: { bankTotal: '5' } }).bankTotal).toBe(5);
    expect(normalizeRows({})).toEqual([]);
  });
});
