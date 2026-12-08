import { describe, expect, test } from 'vitest';
import {
  currentMonth, isValidMonth, isFutureMonth, monthOptions, formatMonth, buildPreviewQuery, buildRunBody, undoPath,
  previewSummary, blockerTexts, warningTexts, canRun, resolveUndoAction, runRow
} from './wipRules';

describe('período', () => {
  test('mes en curso y validación', () => {
    expect(currentMonth(new Date(2026, 11, 8))).toBe('2026-12');
    expect(isValidMonth('2026-12')).toBe(true);
    ['2026-13', '2026-1', '', null, '2026-12-01'].forEach((v) => expect(isValidMonth(v)).toBe(false));
  });
  test('un mes futuro no se ofrece', () => {
    expect(isFutureMonth('2027-01', new Date(2026, 11, 8))).toBe(true);
    expect(isFutureMonth('2026-12', new Date(2026, 11, 8))).toBe(false);
    const options = monthOptions(new Date(2026, 0, 15), 3).map((o) => o.value);
    expect(options).toEqual(['2026-01', '2025-12', '2025-11']);
  });
  test('etiqueta con los nombres de mes', () => {
    expect(formatMonth('2026-11', ['E', 'F', 'M', 'A', 'My', 'J', 'Jl', 'Ag', 'S', 'O', 'Noviembre', 'D'])).toBe('Noviembre 2026');
    expect(formatMonth('x', [])).toBe('x');
  });
  test('peticiones', () => {
    expect(buildPreviewQuery(' 2026-11 ')).toEqual({ period: '2026-11' });
    expect(buildRunBody('2026-11')).toEqual({ period: '2026-11' });
    expect(undoPath('accounting/process/projectWip', { id: '9' })).toBe('accounting/process/projectWip/9');
  });
});

describe('vista previa', () => {
  const preview = { period: '2026-11', date: '2026-11-30', total: 30000, blockers: [], projects: [{ projectId: 1, warnings: ['Sin presupuesto'] }, { projectId: 2, warnings: ['Sin presupuesto'] }] };
  test('resumen, avisos y rechazos sin repetir', () => {
    expect(previewSummary(preview)).toEqual({ period: '2026-11', date: '2026-11-30', total: 30000, projectsCount: 2, blockersCount: 0 });
    expect(warningTexts(preview)).toEqual(['Sin presupuesto']);
    expect(blockerTexts({ blockers: [{ description: 'a' }, { description: 'a' }, { description: 'b' }] })).toEqual(['a', 'b']);
    expect(previewSummary(null).projectsCount).toBe(0);
  });
  test('ejecutar exige algo que ajustar, ningún rechazo y sin operación en curso', () => {
    expect(canRun(preview)).toBe(true);
    expect(canRun(preview, true)).toBe(false);
    expect(canRun({ ...preview, blockers: [{ description: 'x' }] })).toBe(false);
    expect(canRun({ ...preview, projects: [] })).toBe(false);
    expect(canRun(null)).toBe(false);
  });
});

describe('deshacer', () => {
  const history = [runRow({ id: 9, period: '2026-11', status: 1 }), runRow({ id: 7, period: '2026-09', status: 1 }), runRow({ id: 8, period: '2026-10', status: 0 })];
  test('solo la última activa; sin 99.20.004 avisa', () => {
    expect(resolveUndoAction(history[0], history, true)).toBe('confirm');
    expect(resolveUndoAction(history[0], history, false)).toBe('forbidden');
    expect(resolveUndoAction(history[1], history, true)).toBe('none');
    expect(resolveUndoAction(history[2], history, true)).toBe('none');
    expect(resolveUndoAction(null, history, true)).toBe('none');
  });
  test('runRow normaliza', () => {
    expect(runRow({ id: '3', period: '2026-11', date: '2026-11-30', pdaNumber: '12', total: '5', status: 1 })).toEqual({ id: 3, period: '2026-11', date: '2026-11-30', pdaNumber: 12, total: 5, active: true });
  });
});
