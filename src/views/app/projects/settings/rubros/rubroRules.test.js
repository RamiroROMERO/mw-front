import { describe, expect, test } from 'vitest';
import { buildRubroPayload, mapRubroToForm, validateRubro } from './rubroRules';

describe('validateRubro', () => {
  test('el alta exige código (hasta 10, sin espacios) y nombre (3 a 80)', () => {
    expect(Object.keys(validateRubro({}))).toEqual(['code', 'name']);
    expect(validateRubro({ code: 'A'.repeat(11), name: 'Materiales' }).code).toBeTruthy();
    expect(validateRubro({ code: 'MA T', name: 'Materiales' }).code).toBeTruthy();
    expect(validateRubro({ code: 'MAT', name: 'ab' }).name).toBeTruthy();
    expect(validateRubro({ code: 'MAT', name: 'a'.repeat(81) }).name).toBeTruthy();
    expect(validateRubro({ code: 'MAT', name: 'Materiales' })).toEqual({});
  });
  test('en edición el código no se valida', () => {
    expect(validateRubro({ code: '', name: 'Materiales' }, { isNew: false })).toEqual({});
  });
});

describe('buildRubroPayload', () => {
  test('alta: código en mayúsculas, nombre sin espacios repetidos y estado 1/0', () => {
    expect(buildRubroPayload({ code: ' mat ', name: ' Mano   de obra ', status: false })).toEqual({ code: 'MAT', name: 'Mano de obra', status: 0 });
  });
  test('edición: nunca envía el código', () => {
    expect(buildRubroPayload({ code: 'MAT', name: 'Materiales', status: true }, { isNew: false })).toEqual({ name: 'Materiales', status: 1 });
  });
  test('mapRubroToForm convierte el estado numérico', () => {
    expect(mapRubroToForm({ id: '3', code: 'MAT', name: 'X', status: 0 })).toEqual({ id: 3, code: 'MAT', name: 'X', status: false });
  });
});
