import { describe, expect, test } from 'vitest';
import { actionKey, buildTaskPayload, buildTemplatePayload, defaultPeriod, isPeriod, reportRequest, shiftPeriod, taskActions, validateTaskEdit, validateTemplate } from './closeChecklistRules';

describe('closeChecklistRules', () => {
  test('período', () => {
    expect(isPeriod('2026-11')).toBe(true);
    expect(isPeriod('2026-13')).toBe(false);
    expect(defaultPeriod(new Date(2026, 0, 10))).toBe('2025-12');
    expect(shiftPeriod('2026-12', 1)).toBe('2027-01');
    expect(shiftPeriod('2026-01', -1)).toBe('2025-12');
  });
  test('acciones por rol', () => {
    const t = { state: 'PENDING', responsibleId: 5, reviewerId: 6, doneBy: 0 };
    expect(taskActions(t, { userId: 5 })).toEqual(['INPROCESS', 'DONE']);
    expect(taskActions(t, { userId: 9 })).toEqual([]);
    const done = { state: 'DONE', responsibleId: 5, reviewerId: 6, doneBy: 5 };
    expect(taskActions(done, { userId: 6 })).toEqual(['REVIEWED']);
    expect(taskActions(done, { userId: 5 })).toEqual(['PENDING']);
    expect(taskActions({ ...done, state: 'REVIEWED' }, { userId: 6 })).toEqual([]);
    expect(taskActions({ ...done, state: 'REVIEWED' }, { userId: 6, canReopen: true })).toEqual(['PENDING']);
    expect(taskActions(done, { userId: 5, isManager: true })).toEqual(['PENDING']);
    expect(actionKey(done, 'PENDING')).toBe('reopen');
  });
  test('plantilla', () => {
    expect(Object.keys(validateTemplate({ name: 'ab', dueDays: 5 }))).toEqual(['name']);
    expect(validateTemplate({ name: 'Conciliar', dueDays: 61 }).dueDays).toBeTruthy();
    expect(validateTemplate({ name: 'Conciliar', dueDays: 3, responsibleId: 4, reviewerId: 4 }).reviewerId).toBeTruthy();
    expect(buildTemplatePayload({ name: ' Conciliar ', dueDays: '3', responsibleId: '4' })).toMatchObject({ name: 'Conciliar', dueDays: 3, responsibleId: 4, reviewerId: 0 });
  });
  test('edición de tarea', () => {
    expect(validateTaskEdit({ note: 'x'.repeat(301) }).note).toBeTruthy();
    expect(buildTaskPayload({ note: 'n', responsibleId: 2 }, false)).toEqual({ note: 'n' });
    expect(buildTaskPayload({ note: 'n', responsibleId: 2, reviewerId: 3, dueDate: '2026-12-05' }, true)).toMatchObject({ responsibleId: 2, dueDate: '2026-12-05' });
  });
  test('reporte', () => {
    expect(reportRequest('2026-11', 'xlsx').fileName).toBe('ChecklistCierre.xlsx');
  });
});
