import { describe, expect, it } from 'vitest';
import { buildPayload, contractActions, emptyContract, isDate, lineFromProduct, lineTotal, runActions, validateAdjustment, validateHeader, validateLines } from './contractRules';

const ok = { ...emptyContract(), name: 'Mantenimiento', customerId: 5, documentCode: 'FAC', startDate: '2027-01-01', issueDay: 5, periodMonths: 3 };

describe('contractRules', () => {
  it('valida fechas de calendario', () => {
    expect(isDate('2028-02-29')).toBe(true);
    expect(isDate('2027-02-29')).toBe(false);
    expect(isDate('')).toBe(false);
  });
  it('valida la cabecera', () => {
    expect(validateHeader(ok)).toEqual({});
    const e = validateHeader({ ...ok, name: 'ab', customerId: 0, documentCode: '', periodMonths: 5, issueDay: 29, startDate: '2027-13-01' });
    expect(Object.keys(e).sort()).toEqual(['customerId', 'documentCode', 'issueDay', 'name', 'periodMonths', 'startDate']);
    expect(validateHeader({ ...ok, endDate: '2026-12-31' }).endDate).toBeTruthy();
    expect(validateHeader({ ...ok, notifyEmail: 'x@' }).notifyEmail).toBeTruthy();
  });
  it('valida las líneas', () => {
    expect(validateLines([])).toBeTruthy();
    expect(validateLines([{ qty: '1', price: '10', discountPercent: '0', taxPercent: '15' }])).toBe('');
    expect(validateLines([{ qty: '1.234', price: '10' }])).toBe('page.contracts.error.qty');
    expect(validateLines([{ qty: '1', price: '0' }])).toBe('page.contracts.error.price');
    expect(validateLines([{ qty: '1', price: '5', discountPercent: '101' }])).toBe('page.contracts.error.percent');
  });
  it('valida el ajuste: fecha no pasada y porcentaje distinto de 0', () => {
    expect(validateAdjustment({ effectiveDate: '2027-01-01', percent: '5' }, '2026-12-17')).toEqual({});
    expect(validateAdjustment({ effectiveDate: '2026-12-01', percent: '0' }, '2026-12-17')).toEqual({ effectiveDate: expect.any(String), percent: expect.any(String) });
    expect(validateAdjustment({ effectiveDate: '2027-01-01', percent: '600' }, '2026-12-17').percent).toBeTruthy();
  });
  it('arma la línea desde el producto y el payload', () => {
    const l = lineFromProduct({ code: 'A', name: 'x', unitId: 2, price1: '10.5', chargesTax: 1, percentTax: '15', kind: 1 }, { areaId: 3, storeId: 1 });
    expect(l).toMatchObject({ productCode: 'A', unitId: 2, price: '10.5', taxPercent: '15', areaId: 3, storeId: 1 });
    expect(lineFromProduct({ code: 'S', unitId: 1, price1: 5, chargesTax: 0, kind: 2 }, { storeId: 1 }).storeId).toBe(0);
    const p = buildPayload(ok, [l]);
    expect(p.lines[0]).toEqual({ productCode: 'A', unitId: 2, qty: '1', price: 10.5, discountPercent: 0, taxPercent: 15, areaId: 3, storeId: 1 });
    expect(p.requireApproval).toBe(false);
  });
  it('calcula el total de la línea en centavos', () => {
    expect(lineTotal({ qty: '2', price: '100', discountPercent: '10', taxPercent: '15' })).toBe(207);
  });
  it('acciones por estado', () => {
    expect(contractActions({ state: 'ACTIVE' }, { canApprove: true })).toMatchObject({ runNow: true, suspend: true, resume: false, adjust: true });
    expect(contractActions({ state: 'SUSPENDED' }, { canApprove: false })).toMatchObject({ runNow: false, resume: true, adjust: false });
    expect(contractActions({ state: 'CANCELLED' }, { canApprove: true })).toMatchObject({ edit: false, cancel: false });
    expect(runActions({ state: 'DRAFT' }, { canApprove: true }).approve).toBe(true);
    expect(runActions({ state: 'DONE' }, { canApprove: true }).approve).toBe(false);
  });
});
