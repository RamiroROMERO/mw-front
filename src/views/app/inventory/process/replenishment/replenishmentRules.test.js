import { describe, it, expect } from 'vitest';
import { lineKey, canSelect, validateQty, validateOrder, buildOrderBody, validateLimit, changedLimits, validateLimits } from './replenishmentRules';

const row = (o = {}) => ({ storeId: 1, productCode: 'A', suggested: 5, providerId: 3, min: 2, max: 10, ...o });

describe('replenishmentRules', () => {
  it('llave y selección', () => {
    expect(lineKey(row())).toBe('1|A');
    expect(canSelect(row())).toBe(true);
    expect(canSelect(row({ providerId: 0 }))).toBe(false);
    expect(canSelect(row({ suggested: 0 }))).toBe(false);
  });
  it('cantidad', () => {
    expect(validateQty('1.5')).toBeNull();
    expect(validateQty('0')).not.toBeNull();
    expect(validateQty('')).not.toBeNull();
    expect(validateQty('1.123456')).not.toBeNull();
    expect(validateQty('10000001')).not.toBeNull();
  });
  it('orden: forma de pago, líneas y cantidades', () => {
    expect(validateOrder({ selected: new Set(), qtys: {}, paymentTypeId: 0 })).toEqual({ lines: 'replenishment.lines.empty', paymentTypeId: 'replenishment.paymentType.required' });
    const e = validateOrder({ selected: new Set(['1|A']), qtys: { '1|A': '-1' }, paymentTypeId: 2 });
    expect(e['1|A']).toBe('replenishment.qty.invalid');
    expect(validateOrder({ selected: new Set(['1|A']), qtys: { '1|A': '3' }, paymentTypeId: 2 })).toEqual({});
  });
  it('cuerpo de la orden', () => {
    const rows = [row(), row({ productCode: 'B' })];
    expect(buildOrderBody({ rows, selected: new Set(['1|B']), qtys: { '1|B': '4' }, paymentTypeId: '2' }))
      .toEqual({ paymentTypeId: 2, lines: [{ productCode: 'B', storeId: 1, qty: 4 }] });
  });
  it('límites', () => {
    expect(validateLimit({ min: '2', max: '10' })).toEqual({});
    expect(validateLimit({ min: '-1', max: '10' }).min).toBeDefined();
    expect(validateLimit({ min: '5', max: '3' }).max).toBe('replenishment.limit.maxLessMin');
    expect(validateLimit({ min: '5', max: '0' })).toEqual({});
    expect(validateLimit({ min: '1.234', max: '3' }).min).toBeDefined();
  });
  it('solo viajan las filas cambiadas', () => {
    const rows = [row(), row({ productCode: 'B' })];
    const edits = { '1|A': { min: '2', max: '10' }, '1|B': { min: '3', max: '12' } };
    expect(changedLimits(rows, edits)).toEqual([{ storeId: 1, productCode: 'B', min: 3, max: 12 }]);
    expect(validateLimits(rows, { '1|A': { min: '2', max: '10' } }).rows).toBe('replenishment.limits.empty');
    expect(validateLimits(rows, { '1|B': { min: '9', max: '3' } })['1|B'].max).toBe('replenishment.limit.maxLessMin');
  });
});

describe('puntos de reorden', () => {
  it('valida período y días', async () => {
    const { validateReorderParams, REORDER_DEFAULTS } = await import('./replenishmentRules');
    expect(validateReorderParams(REORDER_DEFAULTS)).toEqual({});
    expect(validateReorderParams({ ...REORDER_DEFAULTS, months: 9 }).months).toBeTruthy();
    expect(validateReorderParams({ ...REORDER_DEFAULTS, leadDays: '1.5' }).leadDays).toBeTruthy();
    expect(validateReorderParams({ ...REORDER_DEFAULTS, cycleDays: 400 }).cycleDays).toBeTruthy();
    expect(validateReorderParams({ ...REORDER_DEFAULTS, safetyDays: '' }).safetyDays).toBeTruthy();
  });
  it('solo aplica las filas cambiadas y elegidas, en bloques de 200', async () => {
    const { reorderChunks } = await import('./replenishmentRules');
    const rows = Array.from({ length: 450 }, (_, i) => ({ storeId: 1, productCode: `P${i}`, proposedMin: 1, proposedMax: 2, changed: i !== 0 }));
    const selected = new Set(rows.map((r) => `${r.storeId}|${r.productCode}`));
    const chunks = reorderChunks(rows, selected);
    expect(chunks.map((c) => c.length)).toEqual([200, 200, 49]);
    expect(chunks[0][0]).toEqual({ storeId: 1, productCode: 'P1', min: 1, max: 2 });
  });
});
