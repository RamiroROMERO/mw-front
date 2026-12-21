import { describe, expect, it } from 'vitest';
import {
  actionsFor, buildGeneratePayload, buildPayload, groupSelection, isValidAmount, pendingProviders, selectionFromLines, selectionTotal, toggleSelection, validateGenerate, validateHeader, validateSign, validateVoid
} from './payPromiseRules';

const row = (id, providerId, providerName, available, extra = {}) => ({ id, providerId, providerName, documentCode: `F-${id}`, dueDate: '2026-12-01', balance: available, available, ...extra });

describe('selección de facturas', () => {
  it('marca la factura con su disponible como monto y la desmarca al repetir', () => {
    const a = toggleSelection({}, row(1, 10, 'Alfa', 100.5));
    expect(a[1]).toMatchObject({ cxpId: 1, amount: '100.5', available: 100.5 });
    expect(toggleSelection(a, row(1, 10, 'Alfa', 100.5))).toEqual({});
  });

  it('agrupa por proveedor con total exacto, sin ruido de coma flotante', () => {
    let s = {};
    [row(1, 20, 'Zeta', 10.1), row(2, 10, 'Alfa', 0.1), row(3, 10, 'Alfa', 0.2)].forEach((r) => { s = toggleSelection(s, r); });
    expect(groupSelection(s).map((g) => [g.providerName, g.count, g.total])).toEqual([['Alfa', 2, 0.3], ['Zeta', 1, 10.1]]);
    expect(selectionTotal(s)).toBe(10.4);
  });

  it('al abrir una promesa la selección sale de sus líneas y toma el disponible de la lista', () => {
    const s = selectionFromLines([{ cxpId: 1, providerId: 10, providerName: 'Alfa', documentCode: 'F-1', dueDate: '2026-12-01', currentBalance: 100, amount: 40 }], [row(1, 10, 'Alfa', 90)]);
    expect(s[1]).toMatchObject({ amount: '40', available: 90, balance: 100 });
  });
});

describe('validaciones', () => {
  const sel = toggleSelection({}, row(1, 10, 'Alfa', 100));
  it('monto: positivo y máximo 2 decimales', () => {
    ['10', '10.5', '0.01'].forEach((v) => expect(isValidAmount(v)).toBe(true));
    ['0', '-1', '1.234', 'a', ''].forEach((v) => expect(isValidAmount(v)).toBe(false));
  });
  it('encabezado y líneas', () => {
    expect(validateHeader({ date: '2026-12-21', title: '', notes: '' }, sel)).toEqual({});
    expect(validateHeader({ date: '', title: '', notes: '' }, sel).date).toBeDefined();
    expect(validateHeader({ date: '2026-12-21' }, {}).lines).toBe('page.payPromise.error.noLines');
    expect(validateHeader({ date: '2026-12-21' }, { 1: { ...sel[1], amount: '0' } }).lines).toBe('page.payPromise.error.amount');
    expect(validateHeader({ date: '2026-12-21' }, { 1: { ...sel[1], amount: '100.01' } }).lines).toBe('page.payPromise.error.exceeds');
  });
  it('el cuerpo trae fecha, textos recortados y solo cxpId y monto', () => {
    expect(buildPayload({ date: '2026-12-21', title: ' Pagos ', notes: ' ' }, sel)).toEqual({ date: '2026-12-21', title: 'Pagos', notes: '', lines: [{ cxpId: 1, amount: '100' }] });
  });
  it('firma y anulación', () => {
    expect(validateSign({ signedBy: 'Ana Pérez', signedDate: '2026-12-21' })).toEqual({});
    expect(Object.keys(validateSign({ signedBy: 'Al', signedDate: 'x' }))).toEqual(['signedBy', 'signedDate']);
    expect(validateVoid({ reason: 'no' }).reason).toBeDefined();
    expect(validateVoid({ reason: 'Cambió la lista' })).toEqual({});
  });
});

describe('acciones por estado y permisos', () => {
  const base = { id: 5, providers: [{ providerId: 1, pending: 2 }], hasRequests: false };
  it('borrador: se edita, elimina y anula; firmar solo con el permiso especial', () => {
    expect(actionsFor({ ...base, state: 'DRAFT' }, { canSign: false })).toMatchObject({ edit: true, sign: false, remove: true, void: true, generate: false });
    expect(actionsFor({ ...base, state: 'DRAFT' }, { canSign: true }).sign).toBe(true);
  });
  it('firmada: deshacer y anular mientras no haya solicitudes; generar con permiso y pendientes', () => {
    const a = actionsFor({ ...base, state: 'SIGNED' }, { canSign: true, canRequest: true });
    expect(a).toMatchObject({ edit: false, unsign: true, void: true, generate: true, remove: false });
    const b = actionsFor({ ...base, state: 'SIGNED', hasRequests: true }, { canSign: true, canRequest: true });
    expect(b).toMatchObject({ unsign: false, void: false, generate: true });
    expect(actionsFor({ ...base, state: 'SIGNED', providers: [{ providerId: 1, pending: 0 }] }, { canRequest: true }).generate).toBe(false);
  });
  it('cerrada y anulada solo se imprimen; una nueva no se imprime todavía', () => {
    expect(actionsFor({ ...base, state: 'CLOSED' }, { canSign: true, canRequest: true })).toMatchObject({ print: true, edit: false, sign: false, generate: false });
    expect(actionsFor({ ...base, state: 'VOIDED' }, {})).toMatchObject({ print: true, void: false });
    expect(actionsFor({ id: 0, state: 'DRAFT' }, {})).toMatchObject({ edit: true, print: false });
  });
  it('proveedores con facturas sin solicitud', () => {
    expect(pendingProviders({ providers: [{ providerId: 1, pending: 0 }, { providerId: 2, pending: 3 }] }).map((p) => p.providerId)).toEqual([2]);
  });
});

describe('generar solicitudes', () => {
  const providers = [{ providerId: 1, accounts: [{ id: 5 }, { id: 6 }] }, { providerId: 2, accounts: [{ id: 7 }] }];
  it('el tipo es obligatorio y por proveedor exige el proveedor', () => {
    expect(validateGenerate({ scope: 'ALL', typeId: 2 }, providers).typeId).toBeDefined();
    expect(validateGenerate({ scope: 'PROVIDER', typeId: 1, providerId: '' }, providers).providerId).toBeDefined();
    expect(validateGenerate({ scope: 'ALL', typeId: 1 }, providers)).toEqual({});
  });
  it('transferencia: con varias cuentas hay que elegir una por proveedor', () => {
    expect(validateGenerate({ scope: 'ALL', typeId: 3, bankAccounts: {} }, providers).bankAccounts).toBeDefined();
    expect(validateGenerate({ scope: 'ALL', typeId: 3, bankAccounts: { 1: 6 } }, providers)).toEqual({});
    expect(validateGenerate({ scope: 'PROVIDER', typeId: 3, providerId: 2, bankAccounts: {} }, providers)).toEqual({});
  });
  it('el cuerpo trae solo las cuentas elegidas', () => {
    expect(buildGeneratePayload({ scope: 'ALL', typeId: '3', providerId: 9, bankAccounts: { 1: '6', 2: '' } })).toEqual({ scope: 'ALL', providerId: 0, typeId: 3, bankAccounts: { 1: 6 } });
    expect(buildGeneratePayload({ scope: 'PROVIDER', typeId: 1, providerId: '2' }).providerId).toBe(2);
  });
});
