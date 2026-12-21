import { describe, expect, test } from 'vitest';
import {
  applyDraft, buildFilePayload, buildGeneratePayload, buildPayload, buildPayPayload, buildTypePayload, daysText, fieldsOf, toFileForm, toForm, validateFile, validateForm, validateGenerate, validatePay, validateType
} from './declarationRules';

describe('declaraciones fiscales: reglas de pantalla', () => {
  test('generar valida el año', () => {
    expect(validateGenerate({ year: 2026 })).toEqual({});
    expect(validateGenerate({ year: 1999 }).year).toBeDefined();
    expect(validateGenerate({ year: 'x' }).year).toBeDefined();
    expect(buildGeneratePayload({ year: '2026', typeId: '' })).toEqual({ year: 2026, typeId: undefined });
  });
  test('alta: período en orden, fechas reales y cifras conservadas en el payload', () => {
    const ok = { typeId: 1, periodStart: '2026-01-01', periodEnd: '2026-01-31', dueDate: '2026-02-10', notes: '', declared: { salesTax: '10.5', withheld: '' } };
    expect(validateForm(ok)).toEqual({});
    expect(validateForm({ ...ok, periodEnd: '2025-12-31' }).periodEnd).toBe('page.declarations.error.periodOrder');
    expect(validateForm({ ...ok, dueDate: '2026-02-31' }).dueDate).toBeDefined();
    expect(validateForm({ ...ok, typeId: '' }).typeId).toBeDefined();
    expect(buildPayload(ok)).toMatchObject({ typeId: 1, salesTax: 10.5, withheld: null, purchasesTax: null });
  });
  test('toForm convierte null en vacío', () => {
    expect(toForm({ id: 3, typeId: 1, salesTax: null, withheld: 5 }).declared).toMatchObject({ salesTax: '', withheld: '5' });
  });
  test('presentar: fecha no futura, acuse y montos; solo manda las cifras del origen', () => {
    const row = { source: 'ISV' };
    const form = { ...toFileForm({ salesTax: 7 }), filedDate: '2026-02-04', receiptNumber: ' A1 ', amountPayable: '3' };
    expect(validateFile(form, row, '2026-02-05')).toEqual({});
    expect(validateFile({ ...form, filedDate: '2026-02-06' }, row, '2026-02-05').filedDate).toBe('page.declarations.error.filedDateFuture');
    expect(validateFile({ ...form, receiptNumber: 'x'.repeat(41) }, row, '2026-02-05').receiptNumber).toBeDefined();
    expect(validateFile({ ...form, declared: { salesTax: '-1' } }, row, '2026-02-05').salesTax).toBeDefined();
    const p = buildFilePayload(form, row);
    expect(p).toMatchObject({ receiptNumber: 'A1', amountPayable: 3, salesTax: 7 });
    expect(p.withheld).toBeUndefined();
    expect(fieldsOf('NONE')).toEqual([]);
  });
  test('usar el borrador rellena solo las cifras del origen', () => {
    const f = applyDraft({ declared: { salesTax: '' } }, { salesTax: 150, withheld: 9, balance: 1 }, { source: 'ISV' });
    expect(f.declared).toEqual({ salesTax: '150' });
  });
  test('pagar: monto obligatorio y fecha entre la presentación y hoy', () => {
    const row = { filedDate: '2026-02-05' };
    expect(validatePay({ paidDate: '2026-02-06', amountPaid: '0' }, row, '2026-02-08')).toEqual({});
    expect(validatePay({ paidDate: '2026-02-06', amountPaid: '' }, row, '2026-02-08').amountPaid).toBeDefined();
    expect(validatePay({ paidDate: '2026-02-04', amountPaid: '1' }, row, '2026-02-08').paidDate).toBe('page.declarations.error.paidDateBefore');
    expect(validatePay({ paidDate: '2026-02-09', amountPaid: '1' }, row, '2026-02-08').paidDate).toBe('page.declarations.error.paidDateFuture');
    expect(buildPayPayload({ paidDate: '', amountPaid: '5' })).toEqual({ paidDate: undefined, amountPaid: 5 });
  });
  test('tipos: código, rangos y payload en mayúsculas', () => {
    const t = { code: 'isv', name: 'ISV', source: 'ISV', frequency: 'MONTHLY', dueDay: 10, monthOffset: 1, alertDays: 7, responsibleId: 0, notes: '', status: 1 };
    expect(validateType(t)).toEqual({});
    expect(validateType({ ...t, code: 'a b' }).code).toBe('page.declarationTypes.error.codeFormat');
    expect(validateType({ ...t, dueDay: 32 }).dueDay).toBeDefined();
    expect(validateType({ ...t, monthOffset: 13 }).monthOffset).toBeDefined();
    expect(validateType({ ...t, alertDays: 1.5 }).alertDays).toBeDefined();
    expect(buildTypePayload(t).code).toBe('ISV');
  });
  test('texto de días', () => {
    expect(daysText(-3)).toEqual({ id: 'page.declarations.days.overdue', values: { n: 3 } });
    expect(daysText(0).id).toBe('page.declarations.days.today');
    expect(daysText(4)).toEqual({ id: 'page.declarations.days.left', values: { n: 4 } });
  });
});
