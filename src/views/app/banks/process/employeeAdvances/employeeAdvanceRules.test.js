import { describe, expect, test } from 'vitest';
import { actionsFor, balanceKind, buildExpensesPayload, buildHeaderPayload, EMPTY_HEADER, expensesTotal, isValidAmount, validateCategory, validateExpenses, validateHeader, validateVoid } from './employeeAdvanceRules';

const cats = new Map([[1, { requiresReceipt: true }], [2, { requiresReceipt: false }]]);
const ok = () => ({ ...EMPTY_HEADER(), employeeId: '4', purpose: 'Viaje a la zona norte', amount: '500.00' });

describe('Anticipos de empleados: reglas del front', () => {
  test('montos: positivos y con máximo 2 decimales', () => {
    ['10', '10.5', '0.01'].forEach((v) => expect(isValidAmount(v)).toBe(true));
    ['0', '-1', '1.005', 'abc', ''].forEach((v) => expect(isValidAmount(v)).toBe(false));
  });

  test('encabezado válido y sus errores', () => {
    expect(validateHeader(ok())).toEqual({});
    expect(validateHeader({ ...ok(), employeeId: '' })).toHaveProperty('employeeId');
    expect(validateHeader({ ...ok(), purpose: 'abc' })).toHaveProperty('purpose');
    expect(validateHeader({ ...ok(), amount: '0' })).toHaveProperty('amount');
    expect(validateHeader({ ...ok(), tripFrom: '2026-12-15', tripTo: '2026-12-14' })).toHaveProperty('tripTo');
    expect(buildHeaderPayload({ ...ok(), purpose: '  Viaje largo  ', employeeId: '4' })).toMatchObject({ employeeId: 4, purpose: 'Viaje largo', amount: '500.00' });
  });

  test('gastos: categoría, fecha (no futura ni más de 30 días antes del anticipo), monto y comprobante según la categoría', () => {
    const ctx = { advanceDate: '2026-12-10', today: '2026-12-21' };
    const row = (o = {}) => ({ categoryId: '2', date: '2026-12-12', amount: '10', documentNumber: '', ...o });
    expect(validateExpenses([row()], cats, ctx)).toEqual({});
    expect(validateExpenses([], cats, ctx)).toHaveProperty('list');
    expect(validateExpenses([row({ categoryId: '' })], cats, ctx)[0]).toHaveProperty('categoryId');
    expect(validateExpenses([row({ date: '2026-12-22' })], cats, ctx)[0].date).toMatch(/Future/);
    expect(validateExpenses([row({ date: '2026-11-09' })], cats, ctx)[0].date).toMatch(/Old/);
    expect(validateExpenses([row({ date: '2026-11-10' })], cats, ctx)).toEqual({});
    expect(validateExpenses([row({ categoryId: '1' })], cats, ctx)[0]).toHaveProperty('documentNumber');
    expect(validateExpenses([row({ categoryId: '1', documentNumber: 'F-1' })], cats, ctx)).toEqual({});
    expect(validateExpenses([row(), row({ amount: 'x' })], cats, ctx)[1]).toHaveProperty('amount');
  });

  test('el cuerpo de gastos conserva los id y recorta textos; el total suma en centavos', () => {
    const rows = [{ id: 5, categoryId: '1', date: '2026-12-12', description: ' Almuerzo ', documentNumber: ' F-1 ', supplierName: '', amount: '0.10' }, { id: 0, categoryId: '2', date: '2026-12-12', amount: '0.20' }];
    const body = buildExpensesPayload(rows);
    expect(body.expenses[0]).toMatchObject({ id: 5, categoryId: 1, description: 'Almuerzo', documentNumber: 'F-1' });
    expect(body.expenses[1]).not.toHaveProperty('id');
    expect(expensesTotal(rows)).toBe(0.3);
  });

  test('motivo de anulación y categoría', () => {
    expect(validateVoid({ reason: 'abc' })).toHaveProperty('reason');
    expect(validateVoid({ reason: 'Ya no se necesita' })).toEqual({});
    expect(validateCategory({ name: 'A', expenseCta: '' })).toEqual({ name: 'page.expenseCategories.error.name', expenseCta: 'page.expenseCategories.error.account' });
    expect(validateCategory({ name: 'Comidas', expenseCta: '5010108111' })).toEqual({});
  });

  test('acciones por estado: borrador edita y envía; aprobado registra gastos, vincula pagos y liquida', () => {
    expect(actionsFor(null)).toMatchObject({ edit: true, submit: false, print: false, void: false });
    expect(actionsFor({ id: 1, state: 'DRAFT' })).toMatchObject({ edit: true, submit: true, remove: true, void: true, expenses: false });
    expect(actionsFor({ id: 1, state: 'SUBMITTED' })).toMatchObject({ edit: false, submit: false, void: true });
    const approved = { id: 1, state: 'APPROVED', settledPda: 0, paid: 0, returned: 0, balance: 0, movements: [], expenses: [] };
    expect(actionsFor(approved)).toMatchObject({ expenses: true, linkPayment: true, settle: false, linkReturn: false, void: true });
    const paid = { ...approved, paid: 500, balance: 500, movements: [{}], expenses: [{}] };
    expect(actionsFor(paid)).toMatchObject({ settle: true, linkReturn: true, void: false, printSettlement: true });
  });

  test('liquidado: el reembolso solo con saldo a favor del empleado y la devolución mientras haya algo que devolver', () => {
    const settled = { id: 1, state: 'APPROVED', settledPda: 9, paid: 100, returned: 0, balance: -60, movements: [{}], expenses: [{}] };
    expect(actionsFor(settled)).toMatchObject({ linkReimbursement: true, linkPayment: false, expenses: false, settle: false, void: false });
    expect(actionsFor({ ...settled, balance: 50, paid: 500 })).toMatchObject({ linkReimbursement: false, linkReturn: true });
    expect(actionsFor({ ...settled, state: 'SETTLED', balance: 0 })).toMatchObject({ linkPayment: false, linkReimbursement: false, unlink: true });
    expect(balanceKind({ settledPda: 0, balance: 5 })).toBe('open');
    expect(balanceKind({ settledPda: 9, balance: 50 })).toBe('return');
    expect(balanceKind({ settledPda: 9, balance: -60 })).toBe('reimburse');
    expect(balanceKind({ settledPda: 9, balance: 0 })).toBe('even');
  });
});
