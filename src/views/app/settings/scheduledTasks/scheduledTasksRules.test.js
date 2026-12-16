import { describe, it, expect } from 'vitest';
import { validateSetting, buildSettingPayload, validatePeriod, buildRunPayload, normalizeRuns, stateColor, hourLabel, formFromTask, formatDateTime, formatPeriodKey } from './scheduledTasksRules';

const ok = { enabled: true, runHour: 2, runDay: 1, maxAttempts: 3, retryMinutes: 30 };
describe('scheduledTasksRules', () => {
  it('acepta una configuración válida', () => { expect(validateSetting(ok, 'MONTHLY')).toEqual({}); });
  it('rechaza límites', () => {
    expect(validateSetting({ ...ok, runHour: 24 }, 'DAILY').runHour).toBeTruthy();
    expect(validateSetting({ ...ok, runDay: 29 }, 'MONTHLY').runDay).toBeTruthy();
    expect(validateSetting({ ...ok, runDay: 29 }, 'DAILY').runDay).toBeUndefined();
    expect(validateSetting({ ...ok, maxAttempts: 0 }, 'DAILY').maxAttempts).toBeTruthy();
    expect(validateSetting({ ...ok, retryMinutes: 1441 }, 'DAILY').retryMinutes).toBeTruthy();
    expect(validateSetting({ ...ok, runHour: '1.5' }, 'DAILY').runHour).toBeTruthy();
  });
  it('el payload solo manda el día en tareas mensuales y convierte textos', () => {
    expect(buildSettingPayload({ ...ok, runHour: '3' }, 'DAILY')).toEqual({ enabled: 1, runHour: 3, maxAttempts: 3, retryMinutes: 30 });
    expect(buildSettingPayload({ ...ok, enabled: false }, 'MONTHLY')).toMatchObject({ enabled: 0, runDay: 1 });
  });
  it('valida el periodo según el calendario', () => {
    expect(validatePeriod('MONTHLY', '2026-11')).toBe('');
    expect(validatePeriod('MONTHLY', '2026-13')).toBeTruthy();
    expect(validatePeriod('DAILY', '2026-11-05')).toBe('');
    expect(validatePeriod('DAILY', '2026-11')).toBeTruthy();
    expect(validatePeriod('DAILY', '')).toBe('');
  });
  it('force solo viaja con el privilegio', () => {
    expect(buildRunPayload({ periodKey: ' 2026-11 ', force: true }, false)).toEqual({ periodKey: '2026-11' });
    expect(buildRunPayload({ periodKey: '', force: true }, true)).toEqual({ force: true });
    expect(buildRunPayload({}, true)).toEqual({});
  });
  it('normaliza y rotula', () => {
    expect(normalizeRuns({ data: [{ id: 1 }], pagination: { totalRecords: '5' } })).toEqual({ rows: [{ id: 1 }], totalRecords: 5 });
    expect(normalizeRuns(null)).toEqual({ rows: [], totalRecords: 0 });
    expect(stateColor('FAILED')).toBe('danger');
    expect(stateColor('x')).toBe('secondary');
    expect(hourLabel(2)).toBe('02:00');
    expect(formFromTask({ enabled: 1, runHour: 2, runDay: 0, maxAttempts: 3, retryMinutes: 30 }).runDay).toBe(1);
  });
});

describe('formatDateTime y formatPeriodKey (formato de fecha de la empresa)', () => {
  it('texto local del servidor usa el formato de la empresa', () => {
    expect(formatDateTime('2026-12-17 03:00:00', 'DMY')).toBe('17/12/2026 03:00:00');
    expect(formatDateTime('2026-12-17 03:00:00', 'AMERICAN')).toBe('12/17/2026 03:00:00');
    expect(formatDateTime('2026-12-17 03:00:00', 'GERMAN')).toBe('17.12.2026 03:00:00');
  });
  it('marca ISO con Z se pasa a hora local y vacío es guion', () => {
    const d = new Date('2026-12-16T12:08:19.000Z');
    const p = (n) => String(n).padStart(2, '0');
    expect(formatDateTime('2026-12-16T12:08:19.000Z', 'YMD')).toBe(`${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`);
    expect(formatDateTime('', 'DMY')).toBe('-');
    expect(formatDateTime(null, 'DMY')).toBe('-');
  });
  it('llave de periodo: diaria con formato, mensual tal cual', () => {
    expect(formatPeriodKey('2026-12-16', 'DMY')).toBe('16/12/2026');
    expect(formatPeriodKey('2026-12', 'DMY')).toBe('2026-12');
  });
});
