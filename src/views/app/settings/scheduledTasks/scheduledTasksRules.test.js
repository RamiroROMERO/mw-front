import { describe, it, expect } from 'vitest';
import { validateSetting, buildSettingPayload, validatePeriod, buildRunPayload, normalizeRuns, stateColor, hourLabel, formFromTask } from './scheduledTasksRules';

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
