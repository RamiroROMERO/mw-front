import { describe, expect, test } from 'vitest';
import { availableRubros, buildBudgetPayload, canEditBudget, hasErrors, linesFromBudget, totalOfLines, validateBudgetLines } from './budgetRules';

describe('validateBudgetLines', () => {
  test('rubro obligatorio, monto > 0 con máximo 2 decimales, sin rubros repetidos', () => {
    const r = validateBudgetLines([{ rubroId: 0, amount: '5' }, { rubroId: 1, amount: '0' }, { rubroId: 2, amount: '1.234' }, { rubroId: 3, amount: 'abc' }, { rubroId: 4, amount: '10.5' }, { rubroId: 4, amount: '3' }]);
    expect(Object.keys(r.lines)).toEqual(['0', '1', '2', '3', '5']);
    expect(r.lines[5]).toMatch(/duplicated/);
    expect(hasErrors(r)).toBe(true);
  });
  test('una lista correcta (o vacía) no tiene errores', () => {
    expect(hasErrors(validateBudgetLines([{ rubroId: 1, amount: '100' }, { rubroId: 2, amount: '0.01' }]))).toBe(false);
    expect(hasErrors(validateBudgetLines([]))).toBe(false);
  });
  test('más de 200 líneas se rechaza', () => {
    expect(validateBudgetLines(Array.from({ length: 201 }, (_, i) => ({ rubroId: i + 1, amount: '1' }))).general).toBeTruthy();
  });
});

describe('totales y payload', () => {
  test('el total se suma en centavos', () => {
    expect(totalOfLines([{ amount: '0.1' }, { amount: '0.2' }, { amount: 'x' }])).toBe(0.3);
  });
  test('el payload omite renglones en blanco y manda números', () => {
    expect(buildBudgetPayload([{ rubroId: 2, amount: '10.50' }, { rubroId: 0, amount: '' }])).toEqual({ lines: [{ rubroId: 2, amount: 10.5 }] });
  });
  test('linesFromBudget tolera una respuesta rara', () => {
    expect(linesFromBudget(null)).toEqual([]);
    expect(linesFromBudget({ lines: [{ rubroId: '3', amount: 5 }] })).toEqual([{ rubroId: 3, amount: '5' }]);
  });
});

describe('opciones y edición', () => {
  test('un rubro elegido en otra línea no se ofrece, pero sí en la propia', () => {
    const rubros = [{ value: 1 }, { value: 2 }, { value: 3 }];
    const lines = [{ rubroId: 1 }, { rubroId: 2 }];
    expect(availableRubros(rubros, lines, 0).map((r) => r.value)).toEqual([1, 3]);
  });
  test('solo se edita sin congelar y con proyecto vivo', () => {
    expect(canEditBudget('EJECUCION', false)).toBe(true);
    expect(canEditBudget('EJECUCION', true)).toBe(false);
    expect(canEditBudget('CERRADO', false)).toBe(false);
    expect(canEditBudget('ABIERTO', false, false)).toBe(false);
  });
});
