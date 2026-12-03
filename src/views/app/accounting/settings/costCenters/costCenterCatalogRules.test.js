import { describe, expect, test } from 'vitest';
import { validateDimension, validateCenter, dimensionBody, normalizeDimensions, normalizeDetail, normalizeCode } from './costCenterCatalogRules';

describe('validación del catálogo', () => {
  test('dimensión: código de 1 a 3 letras o números y nombre de 3 a 120', () => {
    expect(validateDimension({ code: 'dp', name: 'Departamento' })).toEqual({});
    expect(validateDimension({ code: '', name: 'Departamento' }).code).toBe('page.costCenters.error.code.required');
    expect(validateDimension({ code: 'ABCD', name: 'Departamento' }).code).toBe('page.costCenters.error.dimensionCode.invalid');
    expect(validateDimension({ code: 'A-1', name: 'Departamento' }).code).toBe('page.costCenters.error.dimensionCode.invalid');
    expect(validateDimension({ code: 'DP', name: 'ab' }).name).toBe('page.costCenters.error.name.invalid');
    expect(validateDimension({ code: 'DP', name: 'x'.repeat(121) }).name).toBe('page.costCenters.error.name.invalid');
  });
  test('centro: código de 1 a 10 con punto, guion y guion bajo', () => {
    expect(validateCenter({ code: 'ventas-1', name: 'Ventas' })).toEqual({});
    expect(validateCenter({ code: 'A'.repeat(11), name: 'Ventas' }).code).toBe('page.costCenters.error.centerCode.invalid');
    expect(validateCenter({ code: 'A B', name: 'Ventas' }).code).toBe('page.costCenters.error.centerCode.invalid');
  });
});

describe('cuerpos y respuestas', () => {
  test('el cuerpo lleva el código en mayúsculas, el nombre recortado y el estado 0 o 1', () => {
    expect(dimensionBody({ code: ' dp ', name: ' Depto ', status: false })).toEqual({ code: 'DP', name: 'Depto', status: 0 });
    expect(normalizeCode(undefined)).toBe('');
  });
  test('normaliza la lista y el detalle', () => {
    expect(normalizeDimensions({ data: [{ id: '2', code: 'DP', name: 'D', status: 1, centers: '3', activeCenters: 2 }] })).toEqual([{ id: 2, code: 'DP', name: 'D', status: true, centers: 3, activeCenters: 2 }]);
    expect(normalizeDimensions(undefined)).toEqual([]);
    expect(normalizeDetail({ data: { id: 1, code: 'DP', name: 'D', status: 0, centers: [{ id: 5, code: 'V1', name: 'Ventas', status: 1 }] } })).toEqual({ id: 1, code: 'DP', name: 'D', status: false, centers: [{ id: 5, code: 'V1', name: 'Ventas', status: true }] });
    expect(normalizeDetail(null)).toBeNull();
  });
});
