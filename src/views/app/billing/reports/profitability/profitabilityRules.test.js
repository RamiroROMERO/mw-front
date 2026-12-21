import { describe, expect, test } from 'vitest';
import { accountsFromApi, addAccount, buildRequest, defaultForm, normalizeReport, removeAccount, validateForm } from './profitabilityRules';

describe('Rentabilidad por capas: reglas del front', () => {
  test('el formulario por defecto es el año en curso por cliente', () => {
    expect(defaultForm(new Date(2026, 11, 21))).toEqual({ type: 'customer', dateStart: '2026-01-01', dateEnd: '2026-12-21' });
  });
  test('rango obligatorio, en orden y de hasta 366 días', () => {
    const ok = { type: 'customer', dateStart: '2026-01-01', dateEnd: '2026-12-31' };
    expect(validateForm(ok)).toEqual({});
    expect(validateForm({ ...ok, dateStart: '' })).toHaveProperty('dateStart');
    expect(validateForm({ ...ok, dateEnd: '2025-12-31' }).dateEnd).toMatch(/order/);
    expect(validateForm({ ...ok, dateStart: '2025-01-01' }).dateEnd).toMatch(/range/);
  });
  test('la petición va por tipo y el formato solo al exportar', () => {
    const form = { type: 'product', dateStart: '2026-01-01', dateEnd: '2026-02-01' };
    expect(buildRequest(form)).toEqual({ url: 'billing/reports/profitability/product', params: { dateStart: '2026-01-01', dateEnd: '2026-02-01' } });
    expect(buildRequest(form, 'xlsx').params.format).toBe('xlsx');
    expect(normalizeReport()).toEqual({ rows: [], totals: {} });
  });
  test('cuentas: sin repetir ni en las dos listas', () => {
    let acc = accountsFromApi({ selling: [{ code: '501' }], operating: [] });
    acc = addAccount(acc, 'operating', '501');
    expect(acc.operating).toEqual([]);
    acc = addAccount(acc, 'operating', '601');
    expect(addAccount(acc, 'selling', '')).toBe(acc);
    expect(removeAccount(acc, 'selling', '501')).toEqual({ selling: [], operating: ['601'] });
  });
});
