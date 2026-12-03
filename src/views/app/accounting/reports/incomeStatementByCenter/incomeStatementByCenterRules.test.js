import { describe, expect, test } from 'vitest';
import { BASE_PATH, buildQuery, cellText, columnLabel, hasColumns, normalizeReport, validateFilter } from './incomeStatementByCenterRules';

const OK = { dateStart: '2026-01-01', dateEnd: '2026-01-31', level: 4, dimensionId: 3 };

describe('validateFilter', () => {
  test('un filtro completo es válido', () => expect(validateFilter(OK)).toBe(''));
  test('la dimensión es obligatoria', () => {
    expect(validateFilter({ ...OK, dimensionId: 0 })).toBe('page.incomeStatementByCenter.msg.dimensionRequired');
    expect(validateFilter({ ...OK, dimensionId: '' })).toBe('page.incomeStatementByCenter.msg.dimensionRequired');
  });
  test('fechas y nivel con los mismos mensajes del Estado de Resultado', () => {
    expect(validateFilter({ ...OK, dateStart: '' })).toBe('page.incomeStatementByCenter.msg.rangeRequired');
    expect(validateFilter({ ...OK, dateStart: '2026-02-30' })).toBe('page.incomeStatementByCenter.msg.dateInvalid');
    expect(validateFilter({ ...OK, dateStart: '2026-03-01', dateEnd: '2026-01-31' })).toBe('page.incomeStatementByCenter.msg.rangeInverted');
    expect(validateFilter({ ...OK, level: 0 })).toBe('page.incomeStatementByCenter.msg.levelRequired');
  });
});

describe('buildQuery y respuesta', () => {
  test('envía números', () => expect(buildQuery({ ...OK, level: '4', dimensionId: '3' })).toEqual({ dateStart: '2026-01-01', dateEnd: '2026-01-31', level: 4, dimensionId: 3 }));
  test('ruta propia, distinta de la del Estado de Resultado', () => expect(BASE_PATH).toBe('accounting/reports/incomeStatementByCenter'));
  test('normalizeReport tolera una respuesta vacía', () => {
    const empty = normalizeReport(undefined);
    expect(empty).toMatchObject({ dimension: null, columns: [], rows: [] });
    expect(hasColumns(empty)).toBe(false);
    expect(empty.notices.nonResultAccounts.count).toBe(0);
  });
  test('etiqueta de columna: con código "código - nombre"; "Sin centro" sin código', () => {
    expect(columnLabel({ code: 'V1', name: 'Ventas' })).toBe('V1 - Ventas');
    expect(columnLabel({ code: '', name: 'Sin centro' })).toBe('Sin centro');
  });
  test('celda: vacía si no aplica, formateada si aplica (el 0 se muestra)', () => {
    const f = (v) => `#${v}`;
    expect(cellText(null, f)).toBe('');
    expect(cellText(undefined, f)).toBe('');
    expect(cellText(0, f)).toBe('#0');
    expect(cellText(5, f)).toBe('#5');
  });
});
