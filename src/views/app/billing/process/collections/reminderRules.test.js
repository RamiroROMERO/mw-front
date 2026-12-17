import { describe, expect, test } from 'vitest';
import { buildLevelPayload, normalizeDso, normalizePreview, reasonId, validateLevel } from './reminderRules';

const ok = { name: 'Amable', subject: 'Recordatorio', introText: '', minDays: '1', repeatDays: '15', minBalance: '', active: true };

describe('reminderRules', () => {
  test('nivel válido no da errores', () => expect(validateLevel(ok)).toEqual({}));
  test.each([
    ['name', { name: 'ab' }], ['minDays', { minDays: '0' }], ['minDays', { minDays: '366' }], ['repeatDays', { repeatDays: 'x' }],
    ['minBalance', { minBalance: '-1' }], ['subject', { subject: 'a' }], ['introText', { introText: 'x'.repeat(501) }]
  ])('rechaza %s', (field, patch) => expect(validateLevel({ ...ok, ...patch })[field]).toBeTruthy());
  test('el cuerpo convierte a números y recorta', () => {
    expect(buildLevelPayload({ ...ok, name: ' Amable ', minBalance: '' })).toMatchObject({ name: 'Amable', minDays: 1, repeatDays: 15, minBalance: 0, active: true });
  });
  test('motivo desconocido cae en other', () => {
    expect(reasonId('optOut')).toMatch(/optOut$/);
    expect(reasonId('raro')).toMatch(/other$/);
  });
  test('normaliza respuestas vacías', () => {
    expect(normalizePreview(undefined)).toEqual({ date: '', enabled: false, willSend: 0, rows: [] });
    expect(normalizeDso(null).trend).toEqual([]);
  });
});
