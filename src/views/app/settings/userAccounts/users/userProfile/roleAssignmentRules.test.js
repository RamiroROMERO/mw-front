import { describe, expect, test } from 'vitest';
import { normalizeRoleOptions, normalizePreview, hasChanges, canApply, previewParams, assignBody, roleName } from './roleAssignmentRules';

describe('Asignación de rol: reglas', () => {
  test('opciones del combo: solo roles con id y nombre', () => {
    expect(normalizeRoleOptions({ data: [{ id: '2', name: 'Contador' }, { id: 0, name: 'x' }, null, { id: 3 }] })).toEqual([{ id: 2, name: 'Contador' }, { id: 3, name: '' }]);
    expect(normalizeRoleOptions(undefined)).toEqual([]);
    expect(normalizeRoleOptions({ data: 'x' })).toEqual([]);
  });

  test('vista previa: números seguros y respuesta vacía', () => {
    expect(normalizePreview({ data: { created: '2', updated: 1, deleted: 0, keptManual: '5', manualToRemove: 3, missing: ['x'] } })).toEqual({ created: 2, updated: 1, deleted: 0, keptManual: 5, unchanged: 0, manualToRemove: 3, missing: ['x'] });
    expect(normalizePreview(null)).toEqual({ created: 0, updated: 0, deleted: 0, keptManual: 0, unchanged: 0, manualToRemove: 0, missing: [] });
  });

  test('hay cambios si algo se crea, actualiza, borra o se reemplaza', () => {
    const base = normalizePreview(null);
    expect(hasChanges(base)).toBe(false);
    expect(hasChanges({ ...base, created: 1 })).toBe(true);
    expect(hasChanges({ ...base, manualToRemove: 2 })).toBe(true);
    expect(hasChanges({ ...base, keptManual: 9, unchanged: 4 })).toBe(false);
    expect(hasChanges(null)).toBe(false);
  });

  test('solo se puede aplicar con vista previa y algo que hacer (otro rol, o cambios)', () => {
    const none = normalizePreview(null);
    expect(canApply({ selectedRoleId: 3, currentRoleId: 0, preview: null })).toBe(false);
    expect(canApply({ selectedRoleId: 3, currentRoleId: 0, preview: none })).toBe(true); // otro rol aunque no cambie accesos
    expect(canApply({ selectedRoleId: 3, currentRoleId: 3, preview: none })).toBe(false);
    expect(canApply({ selectedRoleId: 3, currentRoleId: 3, preview: { ...none, updated: 1 } })).toBe(true);
    expect(canApply({ selectedRoleId: 0, currentRoleId: 3, preview: none })).toBe(true); // quitar el rol
  });

  test('petición y cuerpo con los tipos que espera el back', () => {
    expect(previewParams(6, '3', true)).toEqual({ userId: 6, roleId: 3, replaceManual: 'true' });
    expect(previewParams(6, '', false)).toEqual({ userId: 6, roleId: 0, replaceManual: 'false' });
    expect(assignBody('6', '3', 1)).toEqual({ userId: 6, roleId: 3, replaceManual: true });
    expect(assignBody(6, 0, undefined)).toEqual({ userId: 6, roleId: 0, replaceManual: false });
  });

  test('nombre del rol actual', () => {
    const options = [{ id: 2, name: 'Contador' }];
    expect(roleName(options, 2)).toBe('Contador');
    expect(roleName(options, 0)).toBe('');
    expect(roleName(options, 9)).toBe('');
  });
});
