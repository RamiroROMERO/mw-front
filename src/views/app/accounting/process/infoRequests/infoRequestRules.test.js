import { describe, expect, test } from 'vitest';
import { EMPTY_FORM, buildPayload, validateForm } from './infoRequestRules';

const form = { ...EMPTY_FORM, subject: ' Factura ', assigneeId: '3', dueDate: '2026-12-30' };

describe('solicitudes entre áreas', () => {
  test('asunto, destinatario y fecha son obligatorios', () => {
    expect(Object.keys(validateForm(EMPTY_FORM, '2026-12-21'))).toEqual(['subject', 'assigneeId', 'dueDate']);
    expect(validateForm(form, '2026-12-21')).toEqual({});
  });
  test('la fecha pasada solo se rechaza al crear; el período va como AAAA-MM', () => {
    expect(validateForm({ ...form, dueDate: '2026-01-01' }, '2026-12-21').dueDate).toBe('page.infoRequests.error.dueDatePast');
    expect(validateForm({ ...form, id: 5, dueDate: '2026-01-01' }, '2026-12-21')).toEqual({});
    expect(validateForm({ ...form, periodKey: '2026-13' }, '2026-12-21').periodKey).toBe('page.infoRequests.error.period');
  });
  test('el envío recorta y convierte', () => {
    expect(buildPayload(form)).toMatchObject({ subject: 'Factura', assigneeId: 3 });
  });
});
