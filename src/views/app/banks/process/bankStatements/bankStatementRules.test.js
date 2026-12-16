import { describe, expect, test } from 'vitest';
import {
  typesForLine, lineDirection, lineAmount, canCreateFromLine, canConfirmSuggestion, canUndoLine, documentLabel, emptyForm, validateCreateForm, buildCreateBody,
  linesParams, statementOption, confirmationValues, TYPES_BY_DIRECTION
} from './bankStatementRules';

const debitLine = { id: 5, date: '2026-11-05', reference: 'ZZ1', checkNumber: '', description: 'COMISION ACH', debit: '123.45', credit: '0.00', matchStatus: 'NONE', bookId: 0, createdDocument: '' };
const creditLine = { ...debitLine, debit: '0.00', credit: '66.66' };

describe('dirección y tipos', () => {
  test('un débito del banco ofrece Nota de débito, Retiro, Cheque y Transferencia; un crédito, Nota de crédito y Depósito vario', () => {
    expect(lineDirection(debitLine)).toBe('debit');
    expect(typesForLine(debitLine)).toEqual(['DEBIT_NOTE', 'WITHDRAWAL', 'CHECK', 'TRANSFER']);
    expect(lineDirection(creditLine)).toBe('credit');
    expect(typesForLine(creditLine)).toEqual(['CREDIT_NOTE', 'DEPOSIT']);
    expect(TYPES_BY_DIRECTION.credit).not.toContain('CHECK');
    expect(TYPES_BY_DIRECTION.credit).not.toContain('TRANSFER');
  });
  test('el monto de la fila sale del lado que tiene valor', () => {
    expect(lineAmount(debitLine)).toBe(123.45);
    expect(lineAmount(creditLine)).toBe(66.66);
  });
});

describe('acciones por fila', () => {
  test('sin registro y sugerida se pueden crear; cruzada o con documento creado, no', () => {
    expect(canCreateFromLine(debitLine)).toBe(true);
    expect(canCreateFromLine({ ...debitLine, matchStatus: 'SUGGESTED', bookId: 9 })).toBe(true);
    expect(canCreateFromLine({ ...debitLine, matchStatus: 'MATCHED' })).toBe(false);
    expect(canCreateFromLine({ ...debitLine, createdDocument: 'RET-9' })).toBe(false);
  });
  test('solo una sugerencia con documento se puede confirmar', () => {
    expect(canConfirmSuggestion({ ...debitLine, matchStatus: 'SUGGESTED', bookId: 9 })).toBe(true);
    expect(canConfirmSuggestion({ ...debitLine, matchStatus: 'SUGGESTED', bookId: 0 })).toBe(false);
    expect(canConfirmSuggestion(debitLine)).toBe(false);
  });
  test('etiqueta del documento: el creado desde la fila o el del libro', () => {
    expect(documentLabel({ createdDocument: 'RET-9', bookDocumentCode: 'RET', bookDocumentId: 9 })).toBe('RET-9');
    expect(documentLabel({ createdDocument: '', bookDocumentCode: 'DEP', bookDocumentId: 11388 })).toBe('DEP-11388');
    expect(documentLabel({})).toBe('');
  });
});

describe('formulario de creación', () => {
  test('arranca con la descripción y la referencia de la fila (la referencia cae al número de cheque)', () => {
    expect(emptyForm(debitLine)).toMatchObject({ description: 'COMISION ACH', referenceCode: 'ZZ1', type: '', documentCode: '', accountCode: '' });
    expect(emptyForm({ ...debitLine, reference: '', checkNumber: '5521' }).referenceCode).toBe('5521');
  });
  test('sin tipo, documento ni cuenta marca los tres campos', () => {
    expect(Object.keys(validateCreateForm(emptyForm(debitLine), debitLine)).sort()).toEqual(['accountCode', 'documentCode', 'type']);
  });
  test('un tipo del otro lado no vale', () => {
    const form = { ...emptyForm(debitLine), type: 'DEPOSIT', documentCode: 'DEP', accountCode: '6010' };
    expect(validateCreateForm(form, debitLine).type).toBeDefined();
  });
  test('Retiro exige descripción y referencia de 5; Depósito, de 5 y 3', () => {
    const withdrawal = { ...emptyForm(debitLine), type: 'WITHDRAWAL', documentCode: 'RET', accountCode: '6010', description: 'abcd', referenceCode: 'abcd' };
    expect(Object.keys(validateCreateForm(withdrawal, debitLine)).sort()).toEqual(['description', 'referenceCode']);
    const deposit = { ...emptyForm(creditLine), type: 'DEPOSIT', documentCode: 'DEP', accountCode: '6010', description: 'abcde', referenceCode: 'ab' };
    expect(Object.keys(validateCreateForm(deposit, creditLine))).toEqual(['referenceCode']);
  });
  test('las notas no tienen mínimos', () => {
    const note = { ...emptyForm(debitLine), type: 'DEBIT_NOTE', documentCode: 'NDB', accountCode: '6010', description: '', referenceCode: '' };
    expect(validateCreateForm(note, debitLine)).toEqual({});
  });
  test('un depósito sin cliente usa la descripción; sin ninguna de las dos se marca', () => {
    const base = { ...emptyForm(creditLine), type: 'DEPOSIT', documentCode: 'DEP', accountCode: '6010' };
    expect(validateCreateForm(base, creditLine)).toEqual({});
    expect(validateCreateForm({ ...base, description: '     ', customerName: '' }, creditLine).description).toBeDefined();
  });
});

describe('Cheque y Transferencia', () => {
  const base = { ...emptyForm(debitLine), documentCode: 'CH', accountCode: '6010' };
  test('el número del cheque arranca con el del banco o con la referencia si es solo dígitos', () => {
    expect(emptyForm({ ...debitLine, reference: '4455', checkNumber: '' }).checkNumber).toBe('4455');
    expect(emptyForm({ ...debitLine, reference: 'FT25274W36SR', checkNumber: '' }).checkNumber).toBe('');
    expect(emptyForm({ ...debitLine, reference: 'X', checkNumber: '5521' }).checkNumber).toBe('5521');
  });
  test('el cheque exige número entero de hasta 9 dígitos', () => {
    const form = { ...base, type: 'CHECK', providerName: 'Prov' };
    expect(validateCreateForm({ ...form, checkNumber: '' }, debitLine).checkNumber).toBe('page.bankStatements.error.checkNumber');
    expect(validateCreateForm({ ...form, checkNumber: 'ABC' }, debitLine).checkNumber).toBe('page.bankStatements.error.checkNumberInvalid');
    expect(validateCreateForm({ ...form, checkNumber: '1234567890' }, debitLine).checkNumber).toBe('page.bankStatements.error.checkNumberInvalid');
    expect(validateCreateForm({ ...form, checkNumber: '123456789' }, debitLine)).toEqual({});
  });
  test('cheque y transferencia exigen beneficiario (la descripción vale)', () => {
    const check = { ...base, type: 'CHECK', checkNumber: '1', description: '', providerName: '' };
    expect(validateCreateForm(check, debitLine).providerName).toBeDefined();
    expect(validateCreateForm({ ...check, description: 'Pago' }, debitLine).providerName).toBeUndefined();
    const transfer = { ...base, type: 'TRANSFER', documentCode: 'TRB', description: '', providerName: '' };
    expect(validateCreateForm(transfer, debitLine).providerName).toBeDefined();
    expect(validateCreateForm({ ...transfer, providerName: 'Prov' }, debitLine)).toEqual({});
  });
  test('un depósito o una nota no piden beneficiario ni número de cheque', () => {
    expect(validateCreateForm({ ...base, type: 'DEBIT_NOTE', documentCode: 'NDB' }, debitLine)).toEqual({});
  });
  test('el cuerpo del cheque lleva número y beneficiario; el de la transferencia, solo beneficiario', () => {
    const check = buildCreateBody({ ...base, type: 'CHECK', checkNumber: ' 5521 ', providerName: ' Prov ' });
    expect(check).toMatchObject({ type: 'CHECK', documentCode: 'CH', checkNumber: '5521', providerName: 'Prov' });
    const transfer = buildCreateBody({ ...base, type: 'TRANSFER', documentCode: 'TRB', providerName: '', description: 'Pago' });
    expect(transfer.providerName).toBe('Pago');
    expect(transfer).not.toHaveProperty('checkNumber');
    expect(buildCreateBody({ ...base, type: 'WITHDRAWAL' })).not.toHaveProperty('providerName');
  });
  test('un tipo del lado crédito no vale para un débito y al revés', () => {
    expect(validateCreateForm({ ...base, type: 'CHECK', checkNumber: '1', providerName: 'P' }, creditLine).type).toBeDefined();
  });
});

describe('cuerpo de creación', () => {
  const form = { type: 'WITHDRAWAL', documentCode: ' RET ', accountCode: ' 6010 ', description: ' Pago ', referenceCode: ' ZZ1 ', customerName: '' };
  test('solo lleva lo que el usuario decide: nunca fecha, monto ni banco', () => {
    expect(buildCreateBody(form)).toEqual({ type: 'WITHDRAWAL', documentCode: 'RET', accountCode: '6010', description: 'Pago', referenceCode: 'ZZ1' });
  });
  test('el depósito lleva el cliente (la descripción si no se escribió)', () => {
    expect(buildCreateBody({ ...form, type: 'DEPOSIT' }).customerName).toBe('Pago');
    expect(buildCreateBody({ ...form, type: 'DEPOSIT', customerName: 'Juan' }).customerName).toBe('Juan');
  });
  test('los centros de costo solo viajan si hay', () => {
    expect(buildCreateBody(form, [])).not.toHaveProperty('costCenters');
    expect(buildCreateBody(form, [{ dimensionId: 1, centerId: 2 }]).costCenters).toEqual([{ dimensionId: 1, centerId: 2 }]);
  });
});

describe('listas', () => {
  test('parámetros de las filas: estado y texto válidos, paginación por offset', () => {
    expect(linesParams({ status: 'NONE', search: ' ach ', page: 3 })).toEqual({ status: 'NONE', search: 'ach', limit: 50, offset: 100 });
    expect(linesParams({ status: 'OTRO', page: 0 })).toEqual({ limit: 50, offset: 0 });
  });
  test('opción del estado importado', () => {
    expect(statementOption({ id: 2, bankName: 'BAC', bankCode: 'BAC', dateStart: '2025-11-01', dateEnd: '2025-11-30', fileName: 'a.xls' })).toEqual({ value: 2, label: 'BAC · 2025-11-01 / 2025-11-30 · a.xls' });
    expect(statementOption({ id: 3, bankCode: 'FCC', dateStart: 'a', dateEnd: 'b', fileName: '' }).label).toBe('FCC · a / b');
  });
  test('valores del resumen de confirmación salen de la fila', () => {
    expect(confirmationValues({ type: 'WITHDRAWAL', documentCode: 'RET', referenceCode: 'ZZ1', accountCode: '6010' }, debitLine, '6010 - GASTOS')).toEqual({
      type: 'WITHDRAWAL', documentCode: 'RET', date: '2026-11-05', amount: 123.45, reference: 'ZZ1', account: '6010 - GASTOS'
    });
  });
});
describe('canUndoLine', () => {
  test('solo una fila cruzada con documento creado y libro', () => {
    expect(canUndoLine({ matchStatus: 'MATCHED', createdDocument: 'RET-9', bookId: 7 })).toBe(true);
    expect(canUndoLine({ matchStatus: 'MATCHED', createdDocument: '', bookId: 7 })).toBe(false);
    expect(canUndoLine({ matchStatus: 'SUGGESTED', createdDocument: 'RET-9', bookId: 7 })).toBe(false);
    expect(canUndoLine({ matchStatus: 'MATCHED', createdDocument: 'RET-9', bookId: 0 })).toBe(false);
  });
});
