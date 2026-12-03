import { describe, expect, test } from 'vitest';
import {
  validateQuery, buildParams, isValidDate, actionKey, actionColor, formatValue, formatDateTime, normalizeHistory, normalizeTables, hasMore, PAGE_SIZE
} from './changeHistoryRules';

const OK = { table: 'fac_facturas', id: '12' };

describe('Historial de Cambios: reglas', () => {
  test('tabla e identificador obligatorios; fechas y campo clave opcionales', () => {
    expect(validateQuery(OK)).toEqual({});
    expect(validateQuery({}).table).toBe('page.changeHistory.error.table.required');
    expect(validateQuery({ table: 'a;b', id: '1' }).table).toBe('page.changeHistory.error.table.invalid');
    expect(validateQuery({ table: 'Fac', id: '1' }).table).toBe('page.changeHistory.error.table.invalid');
    expect(validateQuery({ table: 'fac_facturas' }).id).toBe('page.changeHistory.error.id.required');
    expect(validateQuery({ table: 'fac_facturas', id: "1' OR 1=1" }).id).toBe('page.changeHistory.error.id.invalid');
    expect(validateQuery({ ...OK, keyField: '$.a' }).keyField).toBe('page.changeHistory.error.key.invalid');
    expect(validateQuery({ ...OK, keyField: 'login' })).toEqual({});
  });

  test('fechas: reales, y la inicial no puede pasar de la final', () => {
    expect(isValidDate('2028-02-29')).toBe(true);
    expect(isValidDate('2026-02-30')).toBe(false);
    expect(validateQuery({ ...OK, dateStart: '2026-02-30' }).dateStart).toBe('page.changeHistory.error.date.invalid');
    expect(validateQuery({ ...OK, dateEnd: 'abc' }).dateEnd).toBe('page.changeHistory.error.date.invalid');
    expect(validateQuery({ ...OK, dateStart: '2026-03-02', dateEnd: '2026-03-01' }).dateEnd).toBe('page.changeHistory.error.date.range');
    expect(validateQuery({ ...OK, dateStart: '2026-03-01', dateEnd: '2026-03-01' })).toEqual({});
  });

  test('parámetros: solo los que tienen valor y la paginación', () => {
    expect(buildParams(OK)).toEqual({ table: 'fac_facturas', id: '12', limit: PAGE_SIZE, offset: 0 });
    expect(buildParams({ ...OK, keyField: ' login ', dateStart: '2026-01-01', dateEnd: '' }, { offset: 50 })).toEqual({
      table: 'fac_facturas', id: '12', keyField: 'login', dateStart: '2026-01-01', limit: PAGE_SIZE, offset: 50
    });
  });

  test('acción: etiqueta y color; una desconocida no rompe', () => {
    expect(actionKey('update')).toBe('page.changeHistory.action.update');
    expect(actionColor('DELETE')).toBe('danger');
    expect(actionKey('otra')).toBeNull();
    expect(actionColor(undefined)).toBe('secondary');
  });

  test('valores: no existía frente a vacío, números, booleanos y objetos', () => {
    expect(formatValue(null)).toBe('—');
    expect(formatValue(undefined)).toBe('—');
    expect(formatValue('')).toBe('(vacío)');
    expect(formatValue(0)).toBe('0');
    expect(formatValue(true)).toBe('true');
    expect(formatValue({ a: 1 })).toBe('{"a":1}');
    expect(formatValue('[oculto]')).toBe('[oculto]');
  });

  test('fecha del movimiento: día y hora sin segundos', () => {
    expect(formatDateTime('2026-12-01T10:05:33.000Z')).toBe('2026-12-01 10:05');
    expect(formatDateTime('2026-12-01 10:05:33')).toBe('2026-12-01 10:05');
    expect(formatDateTime('')).toBe('');
  });

  test('respuesta segura: cuerpo vacío o raro', () => {
    expect(normalizeHistory(undefined)).toEqual({ rows: [], totalRecords: 0, truncated: false });
    expect(normalizeHistory({ data: 'x', pagination: null })).toEqual({ rows: [], totalRecords: 0, truncated: false });
    const out = normalizeHistory({ data: [{ id: 3, date: 'd', action: 'UPDATE', userId: '7', userName: null, changes: 'no' }], pagination: { totalRecords: '9', truncated: 1 } });
    expect(out.rows[0]).toEqual({ id: 3, date: 'd', action: 'UPDATE', userId: 7, userName: null, changes: [] });
    expect(out.totalRecords).toBe(9);
    expect(out.truncated).toBe(true);
    expect(normalizeTables({ data: [{ name: 'a', total: '3' }, { name: 5 }, null] })).toEqual([{ name: 'a', total: 3 }]);
    expect(normalizeTables(null)).toEqual([]);
  });

  test('hay más movimientos mientras lo mostrado sea menor al total', () => {
    expect(hasMore(50, 120)).toBe(true);
    expect(hasMore(120, 120)).toBe(false);
  });
});
