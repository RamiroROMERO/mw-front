import { describe, it, expect } from 'vitest';
import {
  LIMITS, MAX_ROWS, PRODUCT_FIELDS, EDITABLE_FIELDS, COSTS_PRIVILEGE_CODE, hasCostsPrivilege, hasCostChanged, validateRow, validateRows, firstProblem,
  applyRowChange, buildSavePayload, mapOriginalCosts
} from './costsAndPricesRules';

// Mismos casos que CostsAndPricesRowsDTO.test.js y CostsAndPricesService.test.js del back: la pantalla SOLO edita costo y precios.
const ROW = {
  rowKey: '5_70', productId: 5, distId: 70, code: 'A-1', productType: 1, name: 'Arroz', costValue: 10, undOutName: 'Caja',
  localMinPrice: 12, localMedPrice: 13, localMaxPrice: 14, foranMinPrice: 15, foranMedPrice: 16, foranMaxPrice: 17, edited: true
};
const ctx = { originalCost: 10, canEditCosts: true };
const fieldsOf = (patch, context = ctx) => Object.keys(validateRow({ ...ROW, ...patch }, context)).sort();

describe('alcance: solo costo y precios', () => {
  it('los únicos campos editables son el costo y los seis precios', () => {
    expect(EDITABLE_FIELDS).toEqual(['costValue', 'localMinPrice', 'localMedPrice', 'localMaxPrice', 'foranMinPrice', 'foranMedPrice', 'foranMaxPrice']);
    expect(PRODUCT_FIELDS).toEqual(['costValue']);
  });
  it('applyRowChange ignora cualquier otro campo (nombre, marca, impuesto, factor...)', () => {
    const rows = [{ ...ROW, edited: false }];
    for (const field of ['name', 'description', 'typeId', 'tradeId', 'packId', 'undinId', 'submConversion', 'paymentTax', 'percentTax', 'valChange', 'undoutId']) {
      expect(applyRowChange(rows, '5_70', field, 'X')).toBe(rows);
    }
  });
  it('buildSavePayload envía solo costo y precios (nada del producto)', () => {
    const [p] = buildSavePayload([{ ...ROW, name: 'HACK', typeId: 9, percentTax: 18, valChange: 50 }]);
    expect(Object.keys(p).sort()).toEqual(['code', 'costValue', 'distId', 'foranMaxPrice', 'foranMedPrice', 'foranMinPrice', 'localMaxPrice', 'localMedPrice', 'localMinPrice', 'productId']);
  });
});

describe('validateRow: costo', () => {
  it('una fila válida no tiene errores', () => expect(validateRow(ROW, ctx)).toEqual({}));
  it('costValue obligatorio, número, no negativo y con tope decimal(17,5)', () => {
    [undefined, '', 'x'].forEach((v) => expect(fieldsOf({ costValue: v })).toEqual(['costValue']));
    expect(validateRow({ ...ROW, costValue: -1 }, ctx).costValue).toBe('page.costsAndPrices.error.negative');
    expect(fieldsOf({ costValue: LIMITS.costValue }, { originalCost: LIMITS.costValue, canEditCosts: true })).toEqual([]);
    expect(fieldsOf({ costValue: 100000000000 })).toEqual(['costValue']);
  });
  it('cambiar el costo sin el privilegio se rechaza; sin cambiarlo no importa el privilegio', () => {
    expect(validateRow({ ...ROW, costValue: 11 }, { originalCost: 10, canEditCosts: false })).toEqual({ costValue: 'page.costsAndPrices.error.costForbidden' });
    expect(validateRow(ROW, { originalCost: 10, canEditCosts: false })).toEqual({});
  });
  it('un producto no puede quedar en costo 0 al cambiarlo; un servicio sí; el costo 0 que ya tenía no estorba', () => {
    expect(validateRow({ ...ROW, costValue: 0 }, ctx)).toEqual({ costValue: 'page.costsAndPrices.error.costZero' });
    expect(validateRow({ ...ROW, productType: 2, costValue: 0 }, ctx)).toEqual({});
    expect(validateRow({ ...ROW, costValue: 0 }, { originalCost: 0, canEditCosts: false })).toEqual({});
  });
  it('el costo se compara a 5 decimales', () => {
    expect(hasCostChanged({ costValue: '10.000001' }, 10)).toBe(false);
    expect(hasCostChanged({ costValue: '10.00001' }, 10)).toBe(true);
  });
});

describe('validateRow: precios', () => {
  it.each(['localMinPrice', 'localMedPrice', 'localMaxPrice'])('%s obligatorio y mayor a 0, tope decimal(12,2)', (field) => {
    [undefined, '', 0, -1, 'x'].forEach((v) => expect(fieldsOf({ [field]: v })).toEqual([field]));
    expect(fieldsOf({ [field]: 0.01 })).toEqual([]);
    expect(fieldsOf({ [field]: LIMITS.localPrice })).toEqual([]);
    expect(fieldsOf({ [field]: 10000000000 })).toEqual([field]);
  });
  it.each(['foranMinPrice', 'foranMedPrice', 'foranMaxPrice'])('%s opcional, no negativo, tope 999999.99', (field) => {
    [undefined, null, '', 0].forEach((v) => expect(fieldsOf({ [field]: v })).toEqual([]));
    [-1, 'x'].forEach((v) => expect(fieldsOf({ [field]: v })).toEqual([field]));
    expect(fieldsOf({ [field]: LIMITS.foranPrice })).toEqual([]);
    expect(fieldsOf({ [field]: 1000000 })).toEqual([field]);
  });
  it('una fila sin distribución no valida precios (solo el costo)', () => {
    expect(validateRow({ ...ROW, distId: null, localMinPrice: '', localMedPrice: undefined, localMaxPrice: 0 }, ctx)).toEqual({});
  });
  it('varios errores en una fila se reportan todos', () => {
    expect(fieldsOf({ costValue: '', localMinPrice: 0, localMaxPrice: 'x' })).toEqual(['costValue', 'localMaxPrice', 'localMinPrice']);
  });
});

describe('validateRows y firstProblem', () => {
  it('valida solo lo recibido y usa el costo original de cada fila', () => {
    const rows = [{ ...ROW, rowKey: 'a', costValue: 11 }, { ...ROW, rowKey: 'b', localMinPrice: 0 }];
    const { rowErrors, tooMany } = validateRows(rows, { originalCosts: { a: 10, b: 10 }, canEditCosts: false });
    expect(Object.keys(rowErrors).sort()).toEqual(['a', 'b']);
    expect(rowErrors.a).toEqual({ costValue: 'page.costsAndPrices.error.costForbidden' });
    expect(tooMany).toBe(false);
    expect(validateRows(Array.from({ length: MAX_ROWS + 1 }, (_, i) => ({ ...ROW, rowKey: String(i) })), { originalCosts: {}, canEditCosts: true }).tooMany).toBe(true);
  });
  it('firstProblem devuelve el primero con su código de producto', () => {
    expect(firstProblem([{ ...ROW, rowKey: 'a', code: 'X-9' }], { a: { localMedPrice: 'e1', costValue: 'e2' } })).toEqual({ rowKey: 'a', code: 'X-9', field: 'localMedPrice', id: 'e1' });
    expect(firstProblem([ROW], {})).toBeNull();
  });
});

describe('applyRowChange', () => {
  const rows = [
    { ...ROW, rowKey: '5_70', distId: 70, edited: false }, { ...ROW, rowKey: '5_71', distId: 71, edited: false },
    { ...ROW, rowKey: '6_80', productId: 6, distId: 80, edited: false }
  ];
  it('el costo se copia a las demás filas del mismo producto y no a otros productos', () => {
    const next = applyRowChange(rows, '5_70', 'costValue', '20');
    expect(next.map((r) => r.costValue)).toEqual(['20', '20', 10]);
    expect(next.map((r) => r.edited)).toEqual([true, true, false]);
  });
  it('un precio solo cambia su fila', () => {
    const next = applyRowChange(rows, '5_70', 'localMinPrice', '99');
    expect(next.map((r) => r.localMinPrice)).toEqual(['99', 12, 12]);
    expect(next.map((r) => r.edited)).toEqual([true, false, false]);
  });
  it('una fila inexistente no cambia nada', () => expect(applyRowChange(rows, 'x', 'costValue', '1')).toBe(rows));
});

describe('buildSavePayload y privilegio', () => {
  it('solo las editadas; foráneos vacíos como 0', () => {
    const out = buildSavePayload([{ ...ROW, foranMinPrice: '', foranMedPrice: undefined, foranMaxPrice: null }, { ...ROW, rowKey: 'z', edited: false }]);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ productId: 5, distId: 70, costValue: 10, foranMinPrice: 0, foranMedPrice: 0, foranMaxPrice: 0 });
  });
  it('costos originales por fila y privilegio 99.02.005', () => {
    expect(mapOriginalCosts([{ rowKey: 'a', costValue: 3 }])).toEqual({ a: 3 });
    expect(COSTS_PRIVILEGE_CODE).toBe('99.02.005');
    expect(hasCostsPrivilege({ active: 1 })).toBe(true);
    expect(hasCostsPrivilege(null)).toBe(false);
  });
});
