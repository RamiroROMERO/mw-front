import { describe, expect, test } from 'vitest';
import {
  validateRole, toggleAccess, setFlag, setMany, selectionFromRole, buildPayload, groupScreens, countSelected, normalizeRoles, normalizeCatalog, FULL, MAX_NAME, MAX_DESCRIPTION
} from './roleRules';

describe('Roles: validación', () => {
  test('nombre obligatorio y con tope; descripción con tope', () => {
    expect(validateRole({ name: 'Contador' })).toEqual({});
    expect(validateRole({ name: '  ' }).name).toBe('page.roles.error.name.required');
    expect(validateRole({}).name).toBe('page.roles.error.name.required');
    expect(validateRole({ name: 'x'.repeat(MAX_NAME + 1) }).name).toBe('page.roles.error.name.tooLong');
    expect(validateRole({ name: 'x'.repeat(MAX_NAME) })).toEqual({});
    expect(validateRole({ name: 'a', description: 'x'.repeat(MAX_DESCRIPTION + 1) }).description).toBe('page.roles.error.description.tooLong');
  });
});

describe('Roles: selección de accesos', () => {
  test('marcar y quitar una pantalla; las banderas empiezan apagadas', () => {
    const a = toggleAccess({}, '03.01.001', true);
    expect(a).toEqual({ '03.01.001': { fnCreate: 0, fnUpdate: 0, fnDelete: 0 } });
    expect(toggleAccess(a, '03.01.001')).toEqual({});
    expect(toggleAccess(a, '03.01.001', false)).toEqual({});
    expect(toggleAccess({ '03.01.001': FULL }, '03.01.001', true)['03.01.001']).toEqual(FULL); // marcar de nuevo no reinicia las banderas
  });

  test('las banderas solo se cambian en una pantalla marcada y no muta la entrada', () => {
    const a = { '03.01.001': { fnCreate: 0, fnUpdate: 0, fnDelete: 0 } };
    const b = setFlag(a, '03.01.001', 'fnCreate', true);
    expect(b['03.01.001'].fnCreate).toBe(1);
    expect(a['03.01.001'].fnCreate).toBe(0);
    expect(setFlag(a, '99.99.999', 'fnCreate', true)).toBe(a);
    expect(setFlag(a, '03.01.001', 'hack', true)).toBe(a);
  });

  test('marcar un módulo conserva lo ya elegido y quitarlo limpia solo esos códigos', () => {
    const start = { '03.01.001': { fnCreate: 1, fnUpdate: 0, fnDelete: 0 }, '05.02.003': FULL };
    const on = setMany(start, ['03.01.001', '03.01.002'], true);
    expect(on['03.01.001']).toEqual({ fnCreate: 1, fnUpdate: 0, fnDelete: 0 });
    expect(on['03.01.002']).toEqual({ fnCreate: 0, fnUpdate: 0, fnDelete: 0 });
    expect(setMany(on, ['03.01.001', '03.01.002'], false)).toEqual({ '05.02.003': FULL });
    expect(setMany({}, ['03.01.001'], true, FULL)['03.01.001']).toEqual(FULL);
  });

  test('del rol a la selección y de la selección al cuerpo (códigos ordenados, banderas 0/1)', () => {
    const selection = selectionFromRole({ accesses: [{ code: '04.01.001', fnCreate: true, fnUpdate: 0, fnDelete: 1 }, { code: '03.01.001', fnCreate: 0, fnUpdate: 0, fnDelete: 0 }] });
    expect(selection['04.01.001']).toEqual({ fnCreate: 1, fnUpdate: 0, fnDelete: 1 });
    expect(buildPayload({ name: ' Contador ', description: ' d ', status: true }, selection)).toEqual({
      name: 'Contador', description: 'd', status: 1,
      accesses: [{ code: '03.01.001', fnCreate: 0, fnUpdate: 0, fnDelete: 0 }, { code: '04.01.001', fnCreate: 1, fnUpdate: 0, fnDelete: 1 }]
    });
    expect(buildPayload({ name: 'a', status: false }, {}).status).toBe(0);
    expect(selectionFromRole(undefined)).toEqual({});
  });
});

describe('Roles: matriz de pantallas', () => {
  const catalog = {
    modules: [{ id: 4, code: '04.00', name: 'Impuestos' }, { id: 3, code: '03.00', name: 'Contabilidad' }],
    screens: [
      { code: '03.02.001', name: 'B', moduleId: 3 }, { code: '03.01.001', name: 'A', moduleId: 3 }, { code: '04.01.001', name: 'I', moduleId: 4 }, { code: '77.01.001', name: 'X', moduleId: 77 }
    ]
  };

  test('agrupa por módulo y ordena por código; un módulo desconocido va aparte', () => {
    const groups = groupScreens(catalog);
    expect(groups.map((g) => g.module.id)).toEqual([3, 4, 77]);
    expect(groups[0].screens.map((s) => s.code)).toEqual(['03.01.001', '03.02.001']);
    expect(groups[0].screens[0].section).toBe('01');
  });

  test('cuenta lo seleccionado de un módulo y tolera un catálogo vacío', () => {
    const [contabilidad] = groupScreens(catalog);
    expect(countSelected({ '03.01.001': FULL, '04.01.001': FULL }, contabilidad.screens)).toBe(1);
    expect(groupScreens(undefined)).toEqual([]);
    expect(groupScreens({ modules: 'x', screens: null })).toEqual([]);
  });

  test('respuestas del back normalizadas', () => {
    expect(normalizeRoles({ data: [{ id: '2', name: 'A', status: 1, users: '3', accessCount: 5 }, { id: 3, status: 0 }] })).toEqual([
      { id: 2, name: 'A', description: '', status: true, users: 3, accessCount: 5 }, { id: 3, name: '', description: '', status: false, users: 0, accessCount: 0 }
    ]);
    expect(normalizeRoles(undefined)).toEqual([]);
    expect(normalizeCatalog({ data: { modules: [{ id: 1 }], screens: [1] } })).toEqual({ modules: [{ id: 1 }], screens: [1] });
    expect(normalizeCatalog(null)).toEqual({ modules: [], screens: [] });
  });
});
