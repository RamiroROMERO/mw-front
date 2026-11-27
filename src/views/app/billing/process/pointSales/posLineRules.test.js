import { describe, expect, test } from 'vitest';
import { buildDetail, calculatePosLine, defaultPrice, discountPercentFromValue, exceedsStock, lineFromProductRow, priceChoices, totalsWithLine, validatePosLine } from './posLineRules';

// Fila del buscador del POS (una por unidad de venta). Valores derivados a mano en cada caso.
const ROW = { code: 'P1', name: 'PRODUCTO UNO', unitName: 'CAJA', unitId: 6, taxPercent: 15, minPrice: 100, midPrice: 110, maxPrice: 120, unitFactor: 12, hasCommission: true, kind: 1, stock: 30, suggestedPrice: 0 };

describe('calculatePosLine', () => {
  test('subtotal = cant x precio; descuento sobre el subtotal; ISV sobre lo descontado', () => {
    // 2 x 100 = 200; 10 % = 20; ISV 15 % de 180 = 27; total 207
    expect(calculatePosLine({ qty: 2, price: 100, discountPercent: 10, taxPercent: 15 })).toEqual({ subtotal: 200, discountValue: 20, taxValue: 27, total: 207 });
  });
  test('sin descuento ni impuesto el total es el subtotal; valores vacíos cuentan como 0', () => {
    expect(calculatePosLine({ qty: 3, price: 5, discountPercent: 0, taxPercent: 0 })).toEqual({ subtotal: 15, discountValue: 0, taxValue: 0, total: 15 });
    expect(calculatePosLine({ qty: '', price: 'x', discountPercent: '', taxPercent: '' })).toEqual({ subtotal: 0, discountValue: 0, taxValue: 0, total: 0 });
  });
});

describe('defaultPrice', () => {
  const prices = { min: 100, med: 110, max: 120, suggestedPrice: 105 };
  test('tipo 1, 2 y 3 toman el mínimo, el medio y el máximo', () => {
    expect([1, 2, 3].map((type) => defaultPrice(prices, type))).toEqual([100, 110, 120]);
    expect(defaultPrice(prices, '3')).toBe(120);
  });
  test('con otro tipo usa el sugerido y, sin sugerido, el medio', () => {
    expect(defaultPrice(prices, 4)).toBe(105);
    expect(defaultPrice({ ...prices, suggestedPrice: 0 }, 0)).toBe(110);
  });
});

describe('lineFromProductRow', () => {
  test('cantidad 1, precio del tipo de precio, factor de la unidad y los tres precios', () => {
    const line = lineFromProductRow(ROW, 2);
    expect(line).toMatchObject({ productCode: 'P1', description: 'PRODUCTO UNO', unitProd: 'CAJA', unitedOut: 'CAJA', qty: 1, price: 110, qtyDist: 12, taxPercent: 15, productTax: 15, productType: 1, stock: 30, haveComiss: 1 });
    expect([line.priceLocalMin, line.priceLocalMid, line.priceLocalMax]).toEqual([100, 110, 120]);
    // 1 x 110 = 110; ISV 15 % = 16.5; total 126.5
    expect(line).toMatchObject({ subtotal: 110, discountValue: 0, taxValue: 16.5, total: 126.5 });
  });
  test('un factor de unidad vacío o 0 cuenta como 1', () => {
    expect(lineFromProductRow({ ...ROW, unitFactor: 0 }, 1).qtyDist).toBe(1);
    expect(lineFromProductRow({ ...ROW, unitFactor: undefined }, 1).qtyDist).toBe(1);
  });
});

describe('priceChoices', () => {
  test('mínimo, medio y máximo sin repetir y mayores a 0', () => {
    expect(priceChoices({ priceLocalMin: 100, priceLocalMid: 100, priceLocalMax: 120 })).toEqual([100, 120]);
    expect(priceChoices({ priceLocalMin: 0, priceLocalMid: 0, priceLocalMax: 0 })).toEqual([]);
  });
});

describe('discountPercentFromValue', () => {
  test('el valor digitado se convierte a porcentaje del subtotal', () => {
    expect(discountPercentFromValue(20, 200)).toBe(10);
    expect(discountPercentFromValue(1, 3)).toBe(33.33);
    expect(discountPercentFromValue(5, 0)).toBe(0);
  });
});

describe('validatePosLine', () => {
  const ok = { productCode: 'P1', qty: 2, price: 100, discountPercent: 0 };
  test('línea válida', () => expect(validatePosLine(ok)).toBeNull());
  test('cantidad mayor a 0 y con máximo 2 decimales', () => {
    expect(validatePosLine({ ...ok, qty: 0 })).toBe('page.quotes.error.line.qty');
    expect(validatePosLine({ ...ok, qty: -1 })).toBe('page.quotes.error.line.qty');
    expect(validatePosLine({ ...ok, qty: 1.234 })).toBe('page.quotes.error.line.qty');
    expect(validatePosLine({ ...ok, qty: 0.5 })).toBeNull();
  });
  test('precio mayor a 0', () => expect(validatePosLine({ ...ok, price: 0 })).toBe('page.quotes.error.line.price'));
  test('descuento entre 0 y 100 y producto obligatorio', () => {
    expect(validatePosLine({ ...ok, discountPercent: 101 })).toBe('page.quotes.error.line.discount');
    expect(validatePosLine({ ...ok, discountPercent: -1 })).toBe('page.quotes.error.line.discount');
    expect(validatePosLine({ ...ok, productCode: '' })).toBe('page.quotes.error.line.product');
  });
});

describe('exceedsStock', () => {
  const line = { productType: 1, qty: 3, qtyDist: 12, stock: 30 };
  test('con control de existencias avisa cuando cantidad x factor supera la existencia', () => {
    // 3 x 12 = 36 > 30
    expect(exceedsStock({ controlStock: true, line })).toBe(30);
    expect(exceedsStock({ controlStock: true, line: { ...line, qty: 2 } })).toBeNull();
  });
  test('sin control de existencias, con servicios o sin dato no avisa; una existencia negativa se muestra como 0', () => {
    expect(exceedsStock({ controlStock: false, line })).toBeNull();
    expect(exceedsStock({ controlStock: true, line: { ...line, productType: 2 } })).toBeNull();
    expect(exceedsStock({ controlStock: true, line: { ...line, stock: undefined } })).toBeNull();
    expect(exceedsStock({ controlStock: true, line: { ...line, stock: -5 } })).toBe(0);
  });
});

describe('buildDetail y totalsWithLine', () => {
  const calc = (extra = {}) => ({ ...lineFromProductRow(ROW, 2), ...extra });
  const ctx = { id: 99, areaId: '3', storeId: '4', typePrice: '2', sellerCode: 'V1' };

  test('la línea del detalle lleva el contexto de la venta y la clasificación gravado/exento', () => {
    const detail = buildDetail(calc(), ctx);
    expect(detail).toMatchObject({ id: 99, productCode: 'P1', qty: 1, price: 110, subtotal: 110, taxValue: 16.5, total: 126.5, areaId: 3, storeId: 4, typePrice: 2, sellerCode: 'V1', qtyDist: 12, unitedOut: 'CAJA', haveComiss: 1, subtotTaxValue: 110, subTotExeValue: 0 });
    const exempt = buildDetail(calc({ taxPercent: 0, taxValue: 0, total: 110 }), ctx);
    expect(exempt).toMatchObject({ subtotTaxValue: 0, subTotExeValue: 110 });
  });

  test('el lote y el vencimiento viajan con la línea', () => {
    expect(buildDetail(calc({ lotCode: 'L-9', expirationDate: '2027-03-31' }), ctx)).toMatchObject({ lotCode: 'L-9', expirationDate: '2027-03-31' });
    expect(buildDetail(calc(), ctx)).toMatchObject({ lotCode: '', expirationDate: '' });
  });

  test('totales: suma de la línea nueva con las anteriores (gravado, exento, impuesto y total)', () => {
    const first = buildDetail(calc(), ctx); // 110 gravado, ISV 16.5, total 126.5
    const second = buildDetail(calc({ taxPercent: 0, taxValue: 0, subtotal: 50, total: 50 }), { ...ctx, id: 100 }); // 50 exento
    expect(totalsWithLine([first], second, false)).toEqual({ subTotalValue: 160, discountValue: 0, subTotExeValue: 50, subTotExoValue: 0, subtotTaxValue: 110, taxValue: 16.5, total: 176.5 });
  });

  test('documento exonerado: el gravado pasa a exonerado y el ISV no suma al total', () => {
    const first = buildDetail(calc(), ctx);
    const next = buildDetail(calc(), { ...ctx, id: 100 });
    // gravado 110 + 110 = 220 exonerado; total = (126.5 + 126.5) - (16.5 + 16.5) = 220
    expect(totalsWithLine([first], next, true)).toMatchObject({ subTotalValue: 220, subTotExoValue: 220, subtotTaxValue: 0, taxValue: 0, total: 220 });
    expect(totalsWithLine([first], next, 1).total).toBe(220);
  });

  test('con el detalle vacío los totales son los de la línea', () => {
    expect(totalsWithLine([], buildDetail(calc(), ctx), false)).toMatchObject({ subTotalValue: 110, subtotTaxValue: 110, taxValue: 16.5, total: 126.5 });
  });
});
