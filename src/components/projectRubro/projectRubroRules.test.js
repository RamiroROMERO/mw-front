import { describe, expect, test } from 'vitest';
import { rubroOptions, rubroValue } from './projectRubroRules';

describe('rubro del proyecto en un documento', () => {
  test('sin proyecto el rubro va 0 aunque el formulario traiga uno', () => {
    expect(rubroValue({ workOrderId: 0, rubroId: 3 })).toBe(0);
    expect(rubroValue({ workOrderId: '', rubroId: '3' })).toBe(0);
  });
  test('con proyecto va el rubro como número; vacío es 0', () => {
    expect(rubroValue({ workOrderId: 4, rubroId: '3' })).toBe(3);
    expect(rubroValue({ workOrderId: 4, rubroId: '' })).toBe(0);
    expect(rubroValue({ workOrderId: 4 })).toBe(0);
  });
  test('las opciones muestran código y nombre; una respuesta rara da lista vacía', () => {
    expect(rubroOptions([{ id: '2', code: 'MAT', name: 'Materiales' }])).toEqual([{ value: 2, label: 'MAT - Materiales' }]);
    expect(rubroOptions(null)).toEqual([]);
  });
});
