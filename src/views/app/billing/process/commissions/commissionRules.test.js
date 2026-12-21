import { describe, expect, it } from 'vitest';
import { buildStatementQuery, currentPeriod, isFuturePeriod, isValidPeriod, normalizePreview, runActions, validatePeriod, validateTier } from './commissionRules';

describe('commissionRules', () => {
  it('valida el período', () => {
    const today = new Date(2026, 11, 17);
    expect(currentPeriod(today)).toBe('2026-12');
    expect(isValidPeriod('2026-13')).toBe(false);
    expect(isFuturePeriod('2027-01', today)).toBe(true);
    expect(validatePeriod('abc', today)).toBe('page.commissions.error.period');
    expect(validatePeriod('2027-01', today)).toBe('page.commissions.error.periodFuture');
    expect(validatePeriod('2026-11', today)).toBe('');
  });
  it('valida la escala', () => {
    expect(validateTier({ fromAmount: '100', extraPercent: '1' })).toEqual({});
    expect(Object.keys(validateTier({ fromAmount: '', extraPercent: '0' }))).toEqual(['fromAmount', 'extraPercent']);
    expect(validateTier({ fromAmount: '-1', extraPercent: '101' })).toHaveProperty('fromAmount');
  });
  it('acciones por estado', () => {
    expect(runActions({ state: 'DRAFT' }, { canManage: true })).toEqual({ approve: true, pay: false, undo: true });
    expect(runActions({ state: 'APPROVED' }, { canManage: true })).toEqual({ approve: false, pay: true, undo: true });
    expect(runActions({ state: 'PAID' }, { canManage: true })).toEqual({ approve: false, pay: false, undo: false });
    expect(runActions({ state: 'DRAFT' }, { canManage: false }).approve).toBe(false);
  });
  it('normaliza y arma consultas', () => {
    expect(normalizePreview(undefined)).toEqual({ period: '', lines: [], total: 0, existing: null, duplicateCodes: [] });
    expect(buildStatementQuery('pdf', 'KARL')).toEqual({ format: 'pdf', sellerCode: 'KARL' });
  });
});
