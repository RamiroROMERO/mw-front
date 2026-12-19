import { describe, expect, test } from 'vitest';
import { buildFulfillPayload, buildMonthGrid, buildPayload, daysText, EMPTY_FORM, groupByDate, gridRange, isDate, shiftMonth, situationColor, toForm, validateForm, validateFulfill } from './obligationRules';

const valid = { ...EMPTY_FORM, name: 'Póliza', dueDate: '2026-12-31' };

describe('obligationRules', () => {
  test('fechas reales', () => {
    expect(isDate('2026-12-31')).toBe(true);
    expect(isDate('2026-02-31')).toBe(false);
    expect(isDate('')).toBe(false);
  });
  test('validateForm', () => {
    expect(validateForm(valid)).toEqual({});
    expect(validateForm({ ...valid, name: ' ' }).name).toBeTruthy();
    expect(validateForm({ ...valid, dueDate: '' }).dueDate).toBeTruthy();
    expect(validateForm({ ...valid, alertDays: 366 }).alertDays).toBeTruthy();
    expect(validateForm({ ...valid, alertDays: 1.5 }).alertDays).toBeTruthy();
    expect(validateForm({ ...valid, amount: '-1' }).amount).toBeTruthy();
    expect(validateForm({ ...valid, amount: '0' })).toEqual({});
    expect(validateForm({ ...valid, notes: 'x'.repeat(501) }).notes).toBeTruthy();
  });
  test('buildPayload limpia y convierte', () => {
    expect(buildPayload({ ...valid, name: ' Póliza ', amount: '1500.5', responsibleId: '3', alertDays: '15' })).toMatchObject({ name: 'Póliza', amount: 1500.5, responsibleId: 3, alertDays: 15 });
    expect(buildPayload(valid).amount).toBeNull();
  });
  test('toForm reconstruye el formulario', () => {
    expect(toForm({ id: 4, name: 'X', amount: 10, dueDate: '2027-01-01', alertDays: 5, responsibleId: 2, recurrence: 'MONTHLY', category: 'LEASE' })).toMatchObject({ id: 4, amount: '10', alertDays: 5, recurrence: 'MONTHLY' });
  });
  test('validateFulfill', () => {
    expect(validateFulfill({ doneDate: '2026-12-18' }, '2026-12-18')).toEqual({});
    expect(validateFulfill({ doneDate: '2026-12-19' }, '2026-12-18').doneDate).toBeTruthy();
    expect(validateFulfill({ amountPaid: 'abc' }, '2026-12-18').amountPaid).toBeTruthy();
    expect(buildFulfillPayload({ doneDate: '', amountPaid: '', notes: ' ok ' })).toEqual({ doneDate: undefined, amountPaid: null, notes: 'ok' });
  });
  test('daysText', () => {
    expect(daysText(-3)).toEqual({ id: 'page.obligations.days.overdue', values: { n: 3 } });
    expect(daysText(0).id).toBe('page.obligations.days.today');
    expect(daysText(7)).toEqual({ id: 'page.obligations.days.left', values: { n: 7 } });
  });
  test('colores', () => {
    expect(situationColor('OVERDUE')).toBe('danger');
    expect(situationColor('xx')).toBe('secondary');
  });
  test('rejilla del mes: semanas completas de lunes a domingo', () => {
    const weeks = buildMonthGrid('2026-12'); // 1 dic 2026 = martes
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[0][0].date).toBe('2026-11-30');
    expect(weeks[0][1]).toMatchObject({ date: '2026-12-01', inMonth: true });
    expect(weeks[weeks.length - 1][6].date).toBe('2027-01-03');
    expect(gridRange('2026-12')).toEqual({ from: '2026-11-30', to: '2027-01-03' });
  });
  test('shiftMonth cruza el año', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  });
  test('groupByDate', () => {
    expect(groupByDate([{ date: 'a', n: 1 }, { date: 'a', n: 2 }, { date: 'b', n: 3 }]).a).toHaveLength(2);
    expect(groupByDate(null)).toEqual({});
  });
});
