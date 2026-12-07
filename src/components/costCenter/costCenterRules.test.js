import { describe, expect, test } from 'vitest';
import {
  centerQuery, isResultApplyTo, isResultAccount, toCenterMap, fromCenterMap, needsCenters, missingDimensions, centerProblem, describeCenters, linesNeedingCenters, centersPayload, showAreaNotice
} from './costCenterRules';

const structure = [
  { id: 1, code: 'DP', name: 'Departamento', centers: [{ id: 10, code: 'V1', name: 'Ventas' }, { id: 11, code: 'A1', name: 'Admin' }] },
  { id: 2, code: 'SU', name: 'Sucursal', centers: [{ id: 20, code: 'S1', name: 'SPS' }] }
];

describe('cuentas de resultados', () => {
  test.each([['Ingresos', true], ['costos', true], [' Gastos ', true], ['Activo', false], ['Pasivo', false], ['', false], [undefined, false]])('%s -> %s', (type, expected) => {
    expect(isResultAccount(type)).toBe(expected);
  });
});

describe('mapas de centros', () => {
  test('ida y vuelta, descartando vacíos', () => {
    expect(toCenterMap([{ dimensionId: '1', centerId: 10 }])).toEqual({ 1: 10 });
    expect(fromCenterMap({ 1: 10, 2: '', 3: 0 })).toEqual([{ dimensionId: 1, centerId: 10 }]);
    expect(toCenterMap(undefined)).toEqual({});
    expect(centersPayload([{ dimensionId: '2', centerId: '20' }, { dimensionId: 1, centerId: 0 }])).toEqual([{ dimensionId: 2, centerId: 20 }]);
  });
});

describe('cuándo se exige el centro', () => {
  const base = { control: true, structure, accountType: 'Gastos' };
  test('solo con control, dimensiones y cuenta de resultados', () => {
    expect(needsCenters(base)).toBe(true);
    expect(needsCenters({ ...base, control: false })).toBe(false);
    expect(needsCenters({ ...base, accountType: 'Activo' })).toBe(false);
    expect(needsCenters({ ...base, structure: [] })).toBe(false);
  });
  test('faltantes: las dimensiones sin centro elegido', () => {
    expect(missingDimensions({ ...base, centers: [] }).map((d) => d.code)).toEqual(['DP', 'SU']);
    expect(missingDimensions({ ...base, centers: [{ dimensionId: 1, centerId: 10 }] }).map((d) => d.code)).toEqual(['SU']);
    expect(missingDimensions({ ...base, centers: [{ dimensionId: 1, centerId: 10 }, { dimensionId: 2, centerId: 20 }] })).toEqual([]);
    expect(missingDimensions({ ...base, accountType: 'Activo', centers: [] })).toEqual([]);
  });
  test('problema al agregar: nombra las dimensiones que faltan; null si no hay', () => {
    expect(centerProblem({ ...base, centers: [] })).toEqual({ id: 'costCenter.msg.select', values: { dimensions: 'Departamento, Sucursal' } });
    expect(centerProblem({ ...base, centers: [{ dimensionId: 1, centerId: 10 }] }).values.dimensions).toBe('Sucursal');
    expect(centerProblem({ ...base, control: false, centers: [] })).toBeNull();
  });
});

describe('texto y líneas pendientes', () => {
  test('describe los centros con código de dimensión y de centro', () => {
    expect(describeCenters(structure, [{ dimensionId: 1, centerId: 11 }, { dimensionId: 2, centerId: 20 }])).toBe('DP-A1 · SU-S1');
    expect(describeCenters(structure, [{ dimensionId: 1, centerId: 999 }])).toBe('');
    expect(describeCenters(undefined, [])).toBe('');
  });
  test('líneas que todavía necesitan centros, con su número', () => {
    const types = { 6010: 'Gastos', 1010: 'Activo' };
    const lines = [{ accountNumber: '1010' }, { accountNumber: '6010' }, { accountNumber: '6010', costCenters: [{ dimensionId: 1, centerId: 10 }, { dimensionId: 2, centerId: 20 }] }];
    const pending = linesNeedingCenters({ control: true, structure, lines, accountTypeOf: (n) => types[n] });
    expect(pending.map((p) => p.index)).toEqual([2]);
    expect(linesNeedingCenters({ control: false, structure, lines, accountTypeOf: (n) => types[n] })).toEqual([]);
  });
});

describe('isResultApplyTo (Aplicar a de Inventario)', () => {
  test('Costo y Gasto van a cuentas de resultados; Inventario no', () => {
    expect(isResultApplyTo('Costo')).toBe(true);
    expect(isResultApplyTo(' gasto ')).toBe(true);
    expect(isResultApplyTo('Inventario')).toBe(false);
    expect(isResultApplyTo('')).toBe(false);
    expect(isResultApplyTo(undefined)).toBe(false);
  });
});

describe('centerQuery (filtro de los reportes)', () => {
  test('solo envía lo elegido', () => {
    expect(centerQuery({})).toEqual({});
    expect(centerQuery({ dimensionId: 0, centerId: 0 })).toEqual({});
    expect(centerQuery({ dimensionId: 3, centerId: 0 })).toEqual({ dimensionId: 3 });
    expect(centerQuery({ dimensionId: '3', centerId: '9' })).toEqual({ dimensionId: 3, centerId: 9 });
    expect(centerQuery()).toEqual({});
  });
  test('un valor no numérico no se envía', () => {
    expect(centerQuery({ centerId: 'abc' })).toEqual({});
  });
});

describe('showAreaNotice', () => {
  test('solo con el control activo y al menos una dimensión', () => {
    expect(showAreaNotice({ control: true, dimensions: [{ id: 1 }] })).toBe(true);
    expect(showAreaNotice({ control: false, dimensions: [{ id: 1 }] })).toBe(false);
    expect(showAreaNotice({ control: true, dimensions: [] })).toBe(false);
    expect(showAreaNotice({ control: true })).toBe(false);
    expect(showAreaNotice()).toBe(false);
  });
});
