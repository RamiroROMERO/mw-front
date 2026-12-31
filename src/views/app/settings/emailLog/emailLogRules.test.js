import { describe, expect, test } from 'vitest';
import { buildParams, validateRange, localDayAndTime, normalizeLog, PAGE_SIZE } from './emailLogRules';

describe('Bitácora de Correos: reglas', () => {
  test('parámetros: solo los que tienen valor y son opciones conocidas', () => {
    expect(buildParams({ dateStart: '', documentType: '0', result: '0', to: '  ' })).toEqual({ limit: PAGE_SIZE, offset: 0 });
    expect(buildParams({ dateStart: '2026-01-01', dateEnd: '2026-01-31', documentType: 'factura', result: 'SENT', to: ' a@x.com ' }, { offset: 50 }))
      .toEqual({ dateStart: '2026-01-01', dateEnd: '2026-01-31', documentType: 'factura', result: 'SENT', to: 'a@x.com', limit: PAGE_SIZE, offset: 50 });
  });

  test('la fecha inicial no puede pasar de la final', () => {
    expect(validateRange({ dateStart: '2026-02-01', dateEnd: '2026-01-01' })).toBe('page.emailLog.error.range');
    expect(validateRange({ dateStart: '2026-01-01', dateEnd: '' })).toBe('');
  });

  test('día y hora locales; un valor vacío o raro no rompe', () => {
    expect(localDayAndTime(new Date(2026, 11, 31, 9, 5).toISOString())).toEqual({ day: '2026-12-31', time: '09:05' });
    expect(localDayAndTime('x')).toEqual({ day: '', time: '' });
    expect(localDayAndTime(null)).toEqual({ day: '', time: '' });
    expect(normalizeLog(undefined)).toEqual({ rows: [], totalRecords: 0 });
  });
});
