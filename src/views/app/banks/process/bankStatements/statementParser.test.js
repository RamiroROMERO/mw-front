import { describe, expect, test } from 'vitest';
import { parseAmount, parseDate, parseStatementRows, checkChain, summarizeParsed, buildImportBody } from './statementParser';

// Filas con la misma forma que `sheet_to_json(header: 1, defval: '', raw: false)` da con los archivos reales (anonimizados).
// Mismas posiciones de columna que los archivos reales (celdas combinadas: los valores no quedan junto a su rótulo).
const row = (cells, size = 11) => { const r = new Array(size).fill(''); Object.entries(cells).forEach(([i, v]) => { r[Number(i)] = v; }); return r; };
const BAC = [
  row({}), row({ 4: 'DETALLE DE MOVIMIENTOS DEL PERÍODO' }), row({}), row({}), row({ 0: 'Encabezado' }),
  row({ 0: 'Nombre', 1: 'EMPRESA DEMO S DE RL', 7: 'Saldo Inicial', 9: '2766.24' }),
  row({ 0: 'Producto', 1: '730442191', 5: 'LPS', 7: 'Saldo en Libros', 9: '370784.57' }),
  row({ 0: 'Fecha', 1: '09/12/2026  14:43:49', 7: 'Retenidos y diferidos', 9: '0.00' }),
  row({ 0: 'Mensaje', 7: 'Saldo Disponible', 9: '370784.57' }), row({}), row({}), row({}),
  row({ 0: 'Fecha', 1: 'Referencia', 3: 'Código', 4: 'Descripción', 7: 'Débitos', 8: 'Créditos', 9: 'Balance*' }),
  row({ 4: 'Saldo Inicial', 9: '2766.24' }),
  row({ 0: '01/11/2025', 1: '280568046', 3: 'TF', 4: 'TRASLADO ENTRE  CUENTAS', 7: '0.00', 8: '20,000.00', 9: '22,766.24' }),
  row({ 0: '01/11/2025', 1: '280568046', 3: 'ET', 4: 'COMI.DB ACH 22', 7: '25.00', 8: '0.00', 9: '22,741.24' }),
  row({ 0: '03/11/2025', 1: '515005522', 3: 'D4', 4: 'DEP_ATM_', 7: '0.00', 8: '6,053.00', 9: '28,794.24' }),
  row({}), row({}), row({ 0: '* El balance mostrado es el balance en libros.  Este balance puede contener depósitos de cheques de otros bancos' })
];
const FICOHSA = [
  row({}, 14), row({}, 14), row({}, 14), row({ 2: 'Titular: EMPRESA DEMO S DE RL' }, 14), row({}, 14),
  row({ 2: 'Cuenta #', 4: 'Moneda', 7: 'Fecha del reporte', 10: 'Balance' }, 14),
  row({ 2: '200010313658', 4: 'Lempiras', 7: '09/12/2026', 10: '7913.18' }, 14), row({}, 14), row({}, 14),
  row({ 1: 'Movimientos' }, 14), row({ 1: '01/10/2025 - 31/10/2025' }, 14), row({}, 14), row({}, 14), row({ 1: 'Movimientos' }, 14), row({}, 14),
  row({ 2: 'Fecha', 3: 'Descripción', 5: 'Número de referencia', 6: 'N° Cheque', 8: 'Débito', 9: 'Crédito', 11: 'Balance' }, 14),
  row({ 2: '01/10/2025', 3: 'Transferencia entre Cuentas-A-B', 5: 'FT25274W36SR', 8: '0.00', 9: '30,000.00', 11: '31,418.28' }, 14),
  row({ 2: '01/10/2025', 3: 'Transferencia entre Cuentas-B-C', 5: 'FT252746YRDD', 8: '10,000.00', 9: '0.00', 11: '21,418.28' }, 14),
  row({ 2: '31/10/2025', 3: 'Credito por Intereses', 5: '200010313658-20251031', 8: '0.00', 9: '24.43', 11: '21,442.71' }, 14),
  row({}, 14)
];const errorOf = (fn) => { try { fn(); } catch (e) { return e; } return null; };
const copy = (rows) => rows.map((r) => [...r]);

describe('parseAmount', () => {
  test.each([['20,000.00', 20000], ['0.00', 0], ['-6,570.62', -6570.62], [12.5, 12.5], [' 25.00 ', 25]])('%p -> %p', (v, n) => expect(parseAmount(v)).toBe(n));
  test.each([[''], ['abc'], [null], [undefined], ['1.2.3'], [NaN]])('%p -> NaN', (v) => expect(parseAmount(v)).toBeNaN());
});

describe('parseDate', () => {
  test.each([['01/11/2025', '2025-11-01'], ['1/2/2025', '2025-02-01'], ['2025-11-01', '2025-11-01'], ['29/02/2028', '2028-02-29']])('%p -> %p', (v, d) => expect(parseDate(v)).toBe(d));
  test.each([['29/02/2026'], ['31/04/2025'], ['32/01/2025'], ['09/12/2026  14:43:49'], [''], [null], ['Saldo Inicial']])('%p -> vacío', (v) => expect(parseDate(v)).toBe(''));
});

describe('BAC', () => {
  test('lee cuenta, saldo inicial y movimientos; ignora notas de pie y la fila Saldo Inicial', () => {
    const parsed = parseStatementRows(BAC);
    expect(parsed).toMatchObject({ bank: 'BAC', accountNumber: '730442191', currency: 'LPS', openingBalance: 2766.24 });
    expect(parsed.lines).toHaveLength(3);
    expect(parsed.lines[0]).toEqual({
      date: '2025-11-01', reference: '280568046', bankOpCode: 'TF', checkNumber: '', description: 'TRASLADO ENTRE  CUENTAS',
      debit: 0, credit: 20000, balance: 22766.24
    });
    expect(parsed.lines[1]).toMatchObject({ debit: 25, credit: 0, bankOpCode: 'ET' });
  });
  test('la fila de títulos puede estar en otra posición', () => {
    const shifted = [['x'], ['y'], ...copy(BAC)];
    expect(parseStatementRows(shifted).lines).toHaveLength(3);
  });
  test('el cuadre de saldos pasa', () => {
    expect(checkChain(parseStatementRows(BAC))).toEqual({ ok: true, closing: 28794.24 });
  });
  test('sin Saldo Inicial -> noOpening', () => {
    const rows = BAC.filter((r) => r[4] !== 'Saldo Inicial');
    expect(errorOf(() => parseStatementRows(rows)).code).toBe('noOpening');
  });
  test('sin Producto -> noAccount', () => {
    const rows = BAC.filter((r) => r[0] !== 'Producto');
    expect(errorOf(() => parseStatementRows(rows)).code).toBe('noAccount');
  });
  test('otra moneda -> currency', () => {
    const rows = copy(BAC); rows[6][5] = 'USD';
    const err = errorOf(() => parseStatementRows(rows));
    expect(err.code).toBe('currency');
    expect(err.values.currency).toBe('USD');
  });
  test('una fila con fecha y monto ilegible -> badRow con su número de fila', () => {
    const rows = copy(BAC); rows[14][8] = 'x';
    const err = errorOf(() => parseStatementRows(rows));
    expect(err.code).toBe('badRow');
    expect(err.values.row).toBe(15);
  });
});

describe('Ficohsa', () => {
  test('lee cuenta y movimientos; el saldo inicial se deriva de la primera fila', () => {
    const parsed = parseStatementRows(FICOHSA);
    expect(parsed).toMatchObject({ bank: 'FICOHSA', accountNumber: '200010313658', currency: 'Lempiras', openingBalance: 1418.28 });
    expect(parsed.lines).toHaveLength(3);
    expect(parsed.lines[0]).toMatchObject({ reference: 'FT25274W36SR', checkNumber: '', credit: 30000, balance: 31418.28 });
    expect(checkChain(parsed).ok).toBe(true);
  });
  test('un archivo del más nuevo al más viejo se invierte', () => {
    const rows = copy(FICOHSA);
    const movements = rows.slice(16, 19).reverse();
    rows.splice(16, 3, ...movements);
    const parsed = parseStatementRows(rows);
    expect(parsed.lines.map((l) => l.date)).toEqual(['2025-10-01', '2025-10-01', '2025-10-31']);
    expect(parsed.openingBalance).toBe(1418.28);
  });
  test('el número de cheque se conserva', () => {
    const rows = copy(FICOHSA); rows[17][6] = '5521';
    expect(parseStatementRows(rows).lines[1].checkNumber).toBe('5521');
  });
  test('sin cuenta -> noAccount', () => {
    const rows = copy(FICOHSA); rows[6][2] = '';
    expect(errorOf(() => parseStatementRows(rows)).code).toBe('noAccount');
  });
});

describe('errores comunes', () => {
  test.each([[[]], [null], [undefined]])('hoja vacía %p -> empty', (rows) => expect(errorOf(() => parseStatementRows(rows)).code).toBe('empty'));
  test('una hoja que no es de un banco -> unknown', () => {
    expect(errorOf(() => parseStatementRows([['a', 'b'], ['1', '2']])).code).toBe('unknown');
  });
  test('encabezado sin movimientos -> noLines', () => {
    expect(errorOf(() => parseStatementRows(BAC.slice(0, 14))).code).toBe('noLines');
  });
});

describe('checkChain y resumen', () => {
  test('un balance que no encadena indica la línea, lo esperado y lo que trae el archivo', () => {
    const parsed = parseStatementRows(BAC);
    parsed.lines[1].balance = 22741.25;
    expect(checkChain(parsed)).toEqual({ ok: false, line: 2, expected: 22741.24, actual: 22741.25 });
  });
  test('sumar centavos no deja ruido de coma flotante', () => {
    const lines = [0.1, 0.2, 0.3].map((credit, i) => ({ debit: 0, credit, balance: [0.1, 0.3, 0.6][i] }));
    expect(checkChain({ openingBalance: 0, lines })).toEqual({ ok: true, closing: 0.6 });
  });
  test('resumen con período, totales y saldo final', () => {
    expect(summarizeParsed(parseStatementRows(BAC))).toMatchObject({
      bank: 'BAC', accountNumber: '730442191', lines: 3, dateStart: '2025-11-01', dateEnd: '2025-11-03',
      openingBalance: 2766.24, totalDebit: 25, totalCredit: 26053, closingBalance: 28794.24
    });
  });
  test('el cuerpo para el back lleva banco, cuenta, archivo, saldo inicial y filas', () => {
    const body = buildImportBody(parseStatementRows(FICOHSA), 'oct.xls');
    expect(Object.keys(body).sort()).toEqual(['accountNumber', 'bank', 'fileName', 'lines', 'openingBalance']);
    expect(body.fileName).toBe('oct.xls');
  });
  test('applyRules solo viaja cuando se pide', () => {
    expect(buildImportBody(parseStatementRows(FICOHSA), 'a.xls', true).applyRules).toBe(true);
    expect('applyRules' in buildImportBody(parseStatementRows(FICOHSA), 'a.xls', false)).toBe(false);
  });
});