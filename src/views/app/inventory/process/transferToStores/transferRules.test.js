import { describe, expect, test } from 'vitest';
import {
  buildTransferPayload, canOpenAddMany, detailsFromApi, exceedsStock, isValidLineQty, lineFromProduct, lineKey, linesFromSelection, mergeLine, replaceLine, transferState, validateTransfer, warningTexts
} from './transferRules';

const TODAY = '2026-11-17';
const FORM = {
  documentCode: 'TRL', date: '2026-11-16', sourceStoreId: 11, assignStoreId: 1, applyTo: 'Inventario', physicalNumber: 0,
  senderName: 'Ana', receiverName: 'Luis', notes: ''
};
const LINES = [{ productCode: 'A', qty: 2, lotCode: '', expirationDate: '' }];
const run = (changes = {}, details = LINES) => validateTransfer({ ...FORM, ...changes }, details, { today: TODAY });

describe('validateTransfer', () => {
  test('un traslado válido no tiene errores', () => expect(run()).toEqual({}));

  test.each([['documentCode', ''], ['date', ''], ['sourceStoreId', 0], ['assignStoreId', 0], ['assignStoreId', '-1']])('%s vacío (%s) es error', (field, value) => {
    expect(run({ [field]: value })[field]).toBeTruthy();
  });

  test('destino igual al origen (también como texto)', () => {
    expect(run({ assignStoreId: 11 }).assignStoreId).toBe('page.transfersToStores.error.sameStores');
    expect(run({ assignStoreId: '11' }).assignStoreId).toBe('page.transfersToStores.error.sameStores');
  });

  test('fecha futura, hoy y la fecha vacía de 1900', () => {
    expect(run({ date: '2026-11-18' }).date).toBe('page.transfersToStores.error.dateFuture');
    expect(run({ date: TODAY })).toEqual({});
    expect(run({ date: '1900-01-01' }).date).toBeTruthy();
  });

  test('máximos en el borde: documento 5, enviado y recibido 50', () => {
    expect(run({ documentCode: 'ABCDE' })).toEqual({});
    expect(run({ documentCode: 'ABCDEF' }).documentCode).toBeTruthy();
    expect(run({ senderName: 'x'.repeat(50) })).toEqual({});
    expect(run({ senderName: 'x'.repeat(51) }).senderName).toBeTruthy();
    expect(run({ receiverName: 'x'.repeat(51) }).receiverName).toBeTruthy();
  });

  test('applyTo y número físico', () => {
    expect(run({ applyTo: 'Gasto' })).toEqual({});
    expect(run({ applyTo: 'Otro' }).applyTo).toBeTruthy();
    expect(run({ physicalNumber: '' })).toEqual({});
    expect(run({ physicalNumber: -1 }).physicalNumber).toBeTruthy();
    expect(run({ physicalNumber: 1.5 }).physicalNumber).toBeTruthy();
  });

  test('detalle: vacío, hasta 200 líneas, cantidad mayor que 0 y líneas repetidas', () => {
    expect(run({}, []).details).toBe('msg.required.documentDetail');
    const many = (n) => Array.from({ length: n }, (_, i) => ({ productCode: `P${i}`, qty: 1 }));
    expect(run({}, many(200))).toEqual({});
    expect(run({}, many(201)).details).toBe('page.transfersToStores.error.tooManyLines');
    expect(run({}, [{ productCode: 'A', qty: 0 }]).details).toBeTruthy();
    expect(run({}, [{ productCode: 'A', qty: 'x' }]).details).toBeTruthy();
    expect(run({}, [{ productCode: '', qty: 1 }]).details).toBeTruthy();
    expect(run({}, [{ productCode: 'A', qty: 1 }, { productCode: 'A', qty: 2 }]).details).toBe('page.transfersToStores.error.duplicateLine');
  });

  test('mismo producto con otro lote o vencimiento no es repetido', () => {
    expect(run({}, [{ productCode: 'A', qty: 1, lotCode: '1' }, { productCode: 'A', qty: 1, lotCode: '2' }])).toEqual({});
    expect(run({}, [{ productCode: 'A', qty: 1, expirationDate: '2027-01-01' }, { productCode: 'A', qty: 1, expirationDate: '2027-02-01' }])).toEqual({});
  });
});

describe('lineKey y mergeLine', () => {
  test('el vencimiento vacío o 1900-01-01 es la misma llave', () => {
    expect(lineKey({ productCode: ' A ', lotCode: '', expirationDate: '' })).toBe(lineKey({ productCode: 'A', expirationDate: '1900-01-01' }));
  });

  test('suma la cantidad si la llave ya está y recalcula el total sin mutar', () => {
    const original = [{ productCode: 'A', qty: 2, cost: 12.5, total: 25, lotCode: '', expirationDate: '' }];
    const result = mergeLine(original, { productCode: 'A', qty: 3, cost: 12.5, total: 37.5, lotCode: '', expirationDate: '' });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ qty: 5, total: 62.5 });
    expect(original[0].qty).toBe(2);
  });

  test('agrega una línea nueva si la llave es otra', () => {
    const result = mergeLine([{ productCode: 'A', qty: 1, lotCode: 'x' }], { productCode: 'A', qty: 1, lotCode: 'y' });
    expect(result).toHaveLength(2);
  });

  test('0.1 + 0.2 no deja ruido de coma flotante', () => {
    const result = mergeLine([{ productCode: 'A', qty: 0.1, cost: 10 }], { productCode: 'A', qty: 0.2, cost: 10 });
    expect(result[0].qty).toBe(0.3);
    expect(result[0].total).toBe(3);
  });
});

describe('buildTransferPayload', () => {
  test('solo manda lo que el back acepta, sin costo, total, cuentas ni estado', () => {
    const payload = buildTransferPayload(
      { ...FORM, id: 5, documentId: 9, pdaNumber: 3, status: false, originCtaCode: 'x', notes: ' n ', physicalNumber: '' },
      [{ productCode: ' A ', qty: '2', cost: 99, total: 1, originCtaCode: 'x', nameProduct: 'N', lotCode: ' L ', expirationDate: '1900-01-01' }]
    );
    expect(payload).toEqual({
      documentCode: 'TRL', date: '2026-11-16', sourceStoreId: 11, assignStoreId: 1, applyTo: 'Inventario', physicalNumber: 0,
      notes: 'n', senderName: 'Ana', receiverName: 'Luis',
      details: [{ productCode: 'A', qty: 2, lotCode: 'L', expirationDate: '' }]
    });
  });
});

describe('detailsFromApi', () => {
  test('toma el nombre del producto, números y el vencimiento vacío', () => {
    expect(detailsFromApi([{ id: 1, productCode: 'A', qty: '2.00000', cost: '12.50000', total: '25.00000', expirationDate: '1900-01-01', invProduct: { name: 'JABON' } }]))
      .toEqual([expect.objectContaining({ nameProduct: 'JABON', qty: 2, cost: 12.5, total: 25, expirationDate: '' })]);
    expect(detailsFromApi(undefined)).toEqual([]);
  });
});

describe('warningTexts', () => {
  test('toma el mensaje de cada aviso y descarta lo inválido', () => {
    expect(warningTexts([{ code: 'a', message: 'uno' }, { code: 'b' }, null])).toEqual(['uno']);
    expect(warningTexts(undefined)).toEqual([]);
  });
});

describe('Agregar varios', () => {
  test('solo se abre con origen y destino y el documento sin aplicar', () => {
    expect(canOpenAddMany({ sourceStoreId: 11, assignStoreId: 1, disabled: false })).toBe(true);
    expect(canOpenAddMany({ sourceStoreId: 0, assignStoreId: 1 })).toBe(false);
    expect(canOpenAddMany({ sourceStoreId: 11, assignStoreId: 0 })).toBe(false);
    expect(canOpenAddMany({ sourceStoreId: 11, assignStoreId: 1, disabled: true })).toBe(false);
  });

  test('linesFromSelection ignora cantidades 0 y calcula el total a 5 decimales', () => {
    const lines = linesFromSelection({
      A: { product: { productCode: 'A', name: 'ALFA', cost: 2.5 }, qty: 3 },
      B: { product: { productCode: 'B', name: 'BETA', cost: 1 }, qty: 0 },
      C: { product: { productCode: 'C', name: 'GAMMA', cost: 3.33333 }, qty: 1.5 }
    });
    expect(lines.map((l) => l.productCode)).toEqual(['A', 'C']);
    expect(lines[0]).toMatchObject({ nameProduct: 'ALFA', qty: 3, cost: 2.5, total: 7.5, lotCode: '', expirationDate: '' });
    expect(lines[1].total).toBe(5);
  });
});

describe('transferState', () => {
  test('un documento nuevo (sin guardar) no ofrece contabilizar ni anular y no está bloqueado', () => {
    expect(transferState({ id: 0, isApplied: false, pdaNumber: 0, status: true }))
      .toEqual({ saved: false, applied: false, voided: false, canProcess: false, canVoid: false, locked: false });
  });

  test('guardado y sin aplicar: solo contabilizar', () => {
    expect(transferState({ id: 5, isApplied: false, pdaNumber: 0, status: true }))
      .toEqual({ saved: true, applied: false, voided: false, canProcess: true, canVoid: false, locked: false });
  });

  test('aplicado por isApplied (Contabilidad apagada, sin partida) o por partida: solo anular y bloqueado', () => {
    [{ isApplied: true, pdaNumber: 0 }, { isApplied: 1, pdaNumber: 0 }, { isApplied: false, pdaNumber: 9 }].forEach((patch) => {
      expect(transferState({ id: 5, status: true, ...patch }))
        .toEqual({ saved: true, applied: true, voided: false, canProcess: false, canVoid: true, locked: true });
    });
  });

  test('anulado (status false o 0): ninguna acción y bloqueado', () => {
    [false, 0].forEach((status) => {
      expect(transferState({ id: 5, isApplied: true, pdaNumber: 9, status }))
        .toEqual({ saved: true, applied: false, voided: true, canProcess: false, canVoid: false, locked: true });
    });
  });

  test('un documento sin guardar nunca cuenta como anulado aunque status sea falso', () => {
    expect(transferState({ id: 0, status: false }).voided).toBe(false);
  });

  test('sin argumentos no falla', () => {
    expect(transferState()).toMatchObject({ saved: false, canProcess: false, canVoid: false });
  });
});

// Agregar producto (buscador y modal de cantidad) y editar una línea ya agregada.
describe('lineFromProduct', () => {
  const PRODUCT = { productCode: 'HPL-1', name: 'ATOMIZADOR', cost: '10.5', stock: '8' };

  test('arma la línea con costo y total a 5 decimales y la existencia para avisar', () => {
    const line = lineFromProduct(PRODUCT, { qty: '3', lotCode: ' L1 ', expirationDate: '2027-01-31' });
    expect(line).toMatchObject({ productCode: 'HPL-1', nameProduct: 'ATOMIZADOR', qty: 3, cost: 10.5, total: 31.5, stock: 8, lotCode: 'L1', expirationDate: '2027-01-31' });
    expect(String(line.idTemp)).toMatch(/^HPL-1-/);
  });

  test('el total no arrastra ruido de coma flotante (0.1 x 3)', () => {
    expect(lineFromProduct({ productCode: 'X', name: 'x', cost: 0.1 }, { qty: 3 }).total).toBe(0.3);
  });

  test('sin existencia conocida (una línea editada) stock es null y no avisa', () => {
    const line = lineFromProduct({ productCode: 'X', name: 'x', cost: 1 }, { qty: 2 });
    expect(line.stock).toBeNull();
    expect(exceedsStock(2, line.stock)).toBe(false);
  });

  test('dos líneas del mismo producto y llave se suman al agregarlas', () => {
    const a = lineFromProduct(PRODUCT, { qty: 2 });
    const b = lineFromProduct(PRODUCT, { qty: 3 });
    const merged = mergeLine([a], b);
    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({ qty: 5, total: 52.5 });
  });
});

describe('isValidLineQty y exceedsStock', () => {
  test.each([['1', true], [0.5, true], ['0', false], ['', false], ['abc', false], [-1, false], [null, false]])('isValidLineQty(%j) = %s', (qty, expected) => {
    expect(isValidLineQty(qty)).toBe(expected);
  });

  test.each([[9, 8, true], [8, 8, false], [1, 8, false], [1, 0, true], [5, null, false], [5, undefined, false]])('exceedsStock(%s, %s) = %s', (qty, stock, expected) => {
    expect(exceedsStock(qty, stock)).toBe(expected);
  });
});

describe('replaceLine', () => {
  const A = { idTemp: 'A-1', productCode: 'A', nameProduct: 'A', qty: 2, cost: 10, total: 20, lotCode: '', expirationDate: '' };
  const B = { id: 7, productCode: 'B', nameProduct: 'B', qty: 1, cost: 5, total: 5, lotCode: '', expirationDate: '' };

  test('cambia cantidad, lote y vencimiento y recalcula el total (línea temporal o del back)', () => {
    expect(replaceLine([A, B], A, { qty: 4, lotCode: 'L9', expirationDate: '2027-02-01' }).find((l) => l.productCode === 'A')).toMatchObject({ qty: 4, total: 40, lotCode: 'L9', expirationDate: '2027-02-01' });
    expect(replaceLine([A, B], B, { qty: 3 }).find((l) => l.productCode === 'B')).toMatchObject({ id: 7, qty: 3, total: 15 });
  });

  test('no muta el detalle ni cambia las demás líneas', () => {
    const details = [A, B];
    const result = replaceLine(details, A, { qty: 9 });
    expect(details).toEqual([A, B]);
    expect(result.find((l) => l.productCode === 'B')).toEqual(B);
  });

  test('si la nueva llave coincide con otra línea, se suman', () => {
    const A2 = { ...A, idTemp: 'A-2', lotCode: 'L1' };
    const result = replaceLine([A, A2], A, { qty: 1, lotCode: 'L1' });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ productCode: 'A', lotCode: 'L1', qty: 3 });
  });

  test('un id del back y un idTemp con el mismo valor no se confunden', () => {
    const X = { id: 5, productCode: 'X', qty: 1, cost: 1, total: 1, lotCode: '', expirationDate: '' };
    const Y = { idTemp: 5, productCode: 'Y', qty: 1, cost: 1, total: 1, lotCode: '', expirationDate: '' };
    const result = replaceLine([X, Y], Y, { qty: 4 });
    expect(result.find((l) => l.productCode === 'X').qty).toBe(1);
    expect(result.find((l) => l.productCode === 'Y').qty).toBe(4);
  });
});
