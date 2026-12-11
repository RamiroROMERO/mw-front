import { describe, expect, test } from 'vitest';
import { buildReleasePayload, canRelease, normalizeRetention, releasePath, undoPath, validateRelease } from './retentionRules';

describe('retención de garantía (parte E3)', () => {
  test('rutas', () => {
    expect(releasePath(4)).toBe('accounting/process/projects/4/retention/release');
    expect(undoPath(4, 9)).toBe('accounting/process/projects/4/retention/9');
  });
  test('solo se libera con el proyecto cerrado y retención pendiente', () => {
    expect(canRelease('CERRADO', 10)).toBe(true);
    expect(canRelease('CERRADO', 0)).toBe(false);
    expect(canRelease('EJECUCION', 10)).toBe(false);
  });
  test('valida fecha real y no futura, y vencimiento no anterior', () => {
    expect(validateRelease({ date: '2026-02-30' }, '2026-12-01').date).toBeTruthy();
    expect(validateRelease({ date: '2027-01-01' }, '2026-12-01').date).toBeTruthy();
    expect(validateRelease({ date: '2026-06-01', dueDate: '2026-05-01' }, '2026-12-01').dueDate).toBeTruthy();
    expect(validateRelease({ date: '2026-06-01', dueDate: '' }, '2026-12-01')).toEqual({});
  });
  test('la liberación no puede ser anterior al cierre del proyecto', () => {
    expect(validateRelease({ date: '2026-05-31' }, '2026-12-01', '2026-06-01').date).toBe('page.accProjects.retention.error.dateBeforeClose');
    expect(validateRelease({ date: '2026-06-01' }, '2026-12-01', '2026-06-01')).toEqual({});
    expect(validateRelease({ date: '2026-05-31' }, '2026-12-01')).toEqual({});
  });
  test('el cuerpo omite un vencimiento vacío', () => {
    expect(buildReleasePayload({ date: '2026-06-01', dueDate: '' })).toEqual({ date: '2026-06-01' });
    expect(buildReleasePayload({ date: '2026-06-01', dueDate: '2026-07-01' })).toEqual({ date: '2026-06-01', dueDate: '2026-07-01' });
  });
  test('normaliza una respuesta ausente', () => {
    expect(normalizeRetention()).toEqual({ warrantyMonths: 0, plannedDate: '', daysLeft: null, mayRelease: false, held: 0, released: 0, estimates: 0, releases: [] });
    expect(normalizeRetention({ warrantyMonths: '6', plannedDate: '2027-02-28T00:00:00Z', daysLeft: 70, mayRelease: false })).toMatchObject({ warrantyMonths: 6, plannedDate: '2027-02-28', daysLeft: 70, mayRelease: false });
  });
});
