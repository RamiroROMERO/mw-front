import { describe, expect, test } from 'vitest';
import { buildActionPayload, buildQueueParams, canCancel, canResolve, initialAction, normalizeQueue, normalizeSummary, rowPromise, statusId, typeId, validateAction } from './collectionRules';

const TODAY = '2026-12-03';
describe('validateAction', () => {
  test('una llamada válida no tiene errores', () => expect(validateAction({ ...initialAction(TODAY), notes: 'Llamé' }, TODAY)).toEqual({}));
  test('sin nota solo falla si no es promesa', () => {
    expect(validateAction({ ...initialAction(TODAY), type: 'visit', notes: '  ' }, TODAY).notes).toBeTruthy();
    expect(validateAction({ ...initialAction(TODAY), type: 'promise', promiseAmount: 100 }, TODAY)).toEqual({});
  });
  test('fecha inexistente o futura', () => {
    expect(validateAction({ ...initialAction(TODAY), notes: 'a', actionDate: '2026-02-30' }, TODAY).actionDate).toBeTruthy();
    expect(validateAction({ ...initialAction(TODAY), notes: 'a', actionDate: '2026-12-04' }, TODAY).actionDate).toBeTruthy();
  });
  test('promesa: fecha no anterior a la gestión y monto mayor que 0', () => {
    const base = { ...initialAction(TODAY), type: 'promise' };
    expect(validateAction({ ...base, promiseDate: '2026-12-02', promiseAmount: 5 }, TODAY).promiseDate).toBeTruthy();
    expect(validateAction({ ...base, promiseAmount: 0 }, TODAY).promiseAmount).toBeTruthy();
    expect(validateAction({ ...base, promiseAmount: '' }, TODAY).promiseAmount).toBeTruthy();
    expect(validateAction({ ...base, promiseAmount: 0.004 }, TODAY).promiseAmount).toBeTruthy();
    expect(validateAction({ ...base, promiseAmount: 10 }, TODAY)).toEqual({});
  });
  test('nota y contacto demasiado largos', () => {
    expect(validateAction({ ...initialAction(TODAY), notes: 'a'.repeat(501) }, TODAY).notes).toBeTruthy();
    expect(validateAction({ ...initialAction(TODAY), notes: 'a', contactName: 'a'.repeat(81) }, TODAY).contactName).toBeTruthy();
  });
});

describe('buildActionPayload', () => {
  test('solo manda lo que el back acepta', () => {
    expect(buildActionPayload({ ...initialAction(TODAY), notes: ' hola ', contactName: ' Ana ', id: 9, status: 'kept', promiseAmount: '50' })).toEqual({ type: 'call', actionDate: TODAY, notes: 'hola', contactName: 'Ana' });
  });
  test('la promesa agrega fecha y monto numérico', () => {
    expect(buildActionPayload({ ...initialAction(TODAY), type: 'promise', promiseDate: '2026-12-10', promiseAmount: '50.5' })).toMatchObject({ promiseDate: '2026-12-10', promiseAmount: 50.5 });
  });
});

describe('cola', () => {
  test('normalizeQueue y normalizeSummary completan lo que falte', () => {
    expect(normalizeQueue(undefined)).toEqual({ date: '', rows: [], pagination: { totalRecords: 0, limit: 50, offset: 0 } });
    expect(normalizeQueue({ date: '2026-12-03', data: [{ customerId: 1 }], pagination: { totalRecords: 9 } }).pagination.totalRecords).toBe(9);
    expect(normalizeSummary({ customers: 3 })).toMatchObject({ customers: 3, overdueTotal: 0, brokenPromises: 0 });
  });
  test('parámetros: no envía los vacíos ni los no numéricos', () => {
    expect(buildQueueParams({ search: ' ', minDays: '', sellerId: 'x', limit: 50, offset: 0 })).toEqual({ limit: 50, offset: 0 });
    expect(buildQueueParams({ search: ' acme ', minDays: '30', sellerId: '4', date: '2026-12-03', limit: 50, offset: 50 })).toEqual({ limit: 50, offset: 50, search: 'acme', minDays: 30, sellerId: 4, date: '2026-12-03' });
  });
  test('estado de la promesa de la fila', () => {
    expect(rowPromise({ brokenPromise: true, openPromise: { date: 'x' } }).code).toBe('broken');
    expect(rowPromise({ openPromise: { date: '2026-12-10', amount: 5 } })).toMatchObject({ code: 'open', amount: 5 });
    expect(rowPromise({}).code).toBe('none');
  });
  test('textos y acciones de la bitácora', () => {
    expect(typeId('call')).toBe('page.collections.type.call');
    expect(typeId('zzz')).toBe('page.collections.type.note');
    expect(statusId('broken')).toBe('page.collections.status.broken');
    expect(canCancel({ status: 'cancelled' })).toBe(false);
    expect(canCancel({ status: 'open' })).toBe(true);
    expect(canResolve({ type: 'promise', status: 'open' })).toBe(true);
    expect(canResolve({ type: 'call', status: 'open' })).toBe(false);
    expect(canResolve({ type: 'promise', status: 'kept' })).toBe(false);
  });
});

import { buildContactPayload, hasContactInfo, validateContact } from './collectionRules';

describe('contacto del cliente', () => {
  test('valida correo y largo', () => {
    expect(validateContact({ purchaseContactEmail: 'malo' }).purchaseContactEmail).toBeTruthy();
    expect(validateContact({ phone: 'x'.repeat(61) }).phone).toBeTruthy();
    expect(validateContact({ paymentContactEmail: 'a@b.com', phone: '2222' })).toEqual({});
  });
  test('solo envía lo que cambió', () => {
    expect(buildContactPayload({ phone: '3333', phone2: ' ' }, { phone: '2222', phone2: '' })).toEqual({ phone: '3333' });
  });
  test('hasContactInfo', () => {
    expect(hasContactInfo({ phone: '' })).toBe(false);
    expect(hasContactInfo({ phone: '1' })).toBe(true);
  });
});
