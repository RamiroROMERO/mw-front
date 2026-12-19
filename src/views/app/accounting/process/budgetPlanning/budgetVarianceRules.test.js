import { describe, expect, it } from 'vitest';
import { validateConfig, validateJustification, buildConfigPayload, buildJustifyPayload, configToForm } from './budgetVarianceRules';

describe('budgetVarianceRules', () => {
  it('valida el umbral y el monto mínimo', () => {
    expect(validateConfig({ thresholdPct: '10', minAmount: '0' })).toEqual({});
    expect(validateConfig({ thresholdPct: '-1', minAmount: '' })).toHaveProperty('thresholdPct');
    expect(validateConfig({ thresholdPct: '10', minAmount: '1.234' })).toHaveProperty('minAmount');
    expect(validateConfig({ thresholdPct: '1001', minAmount: '' })).toHaveProperty('thresholdPct');
  });
  it('la justificación pide de 10 a 500 caracteres', () => {
    expect(validateJustification('corta')).not.toBe('');
    expect(validateJustification('  Compra extraordinaria  ')).toBe('');
    expect(validateJustification('x'.repeat(501))).not.toBe('');
  });
  it('arma los cuerpos', () => {
    expect(buildConfigPayload({ thresholdPct: ' 5 ', minAmount: '', responsibleId: '3' })).toEqual({ thresholdPct: '5', minAmount: '0', responsibleId: 3 });
    expect(buildJustifyPayload({ accountCode: '61', centerId: 0, month: 2 }, ' texto largo ok ')).toEqual({ accountCode: '61', centerId: 0, month: 2, justification: 'texto largo ok' });
    expect(configToForm(null)).toEqual({ thresholdPct: '10', minAmount: '0', responsibleId: 0 });
  });
});
