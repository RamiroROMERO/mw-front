import { describe, it, expect } from 'vitest';
import * as r from './restaurantCloseRules';

const ok = { hasSession: true, cashValue: '300', initialValue: '100', depositValue: '', depositNumber: '', openOrders: 0, force: false, reason: '' };

describe('restaurantCloseRules cierre', () => {
  it('un cierre válido no tiene error', () => expect(r.validateClose(ok)).toBeNull());
  it('el orden de los errores', () => {
    expect(r.validateClose({ ...ok, hasSession: false })).toBe('page.restaurant.close.error.session');
    expect(r.validateClose({ ...ok, cashValue: '' })).toBe('page.restaurant.close.error.cash');
    expect(r.validateClose({ ...ok, cashValue: '1.234' })).toBe('page.restaurant.close.error.cash');
    expect(r.validateClose({ ...ok, initialValue: 'x' })).toBe('page.restaurant.close.error.initial');
    expect(r.validateClose({ ...ok, depositValue: '1.111' })).toBe('page.restaurant.close.error.deposit');
    expect(r.validateClose({ ...ok, depositNumber: 'x'.repeat(51) })).toBe('page.restaurant.close.error.depositNumber');
  });
  it('con pedidos abiertos exige forzar con motivo', () => {
    expect(r.validateClose({ ...ok, openOrders: 2 })).toBe('page.restaurant.close.error.openOrders');
    expect(r.validateClose({ ...ok, openOrders: 2, force: true, reason: 'ab' })).toBe('page.restaurant.close.error.reason');
    expect(r.validateClose({ ...ok, openOrders: 2, force: true, reason: 'Cierre del turno' })).toBeNull();
  });
  it('el cuerpo solo manda lo digitado', () => {
    expect(r.buildCloseBody({ sessionId: 5, cashValue: ' 300 ', initialValue: '', depositNumber: '', depositValue: '', force: false })).toEqual({ sessionId: 5, cashValue: '300' });
    expect(r.buildCloseBody({ sessionId: 5, date: '2026-12-10', cashValue: '1', initialValue: '100', depositNumber: 'D1', depositValue: '50', force: true, reason: ' motivo ' }))
      .toEqual({ sessionId: 5, date: '2026-12-10', cashValue: '1', initialValue: '100', depositNumber: 'D1', depositValue: '50', force: true, reason: 'motivo' });
  });
  it('color de la diferencia', () => {
    expect(r.differenceTone(0)).toBe('success');
    expect(r.differenceTone(-7)).toBe('danger');
    expect(r.differenceTone(0.01)).toBe('warning');
  });
});

const tips = [{ id: 1, sellerId: 7, amount: 3, isCash: false, accounted: true }, { id: 2, sellerId: 7, amount: 5, isCash: true, accounted: false }, { id: 3, sellerId: 8, amount: 4.1, isCash: false, accounted: true }];

describe('restaurantCloseRules propinas', () => {
  it('se elige un mesero a la vez', () => {
    expect(r.toggleTip([], tips, 1)).toEqual([1]);
    expect(r.toggleTip([1], tips, 2)).toEqual([1, 2]);
    expect(r.toggleTip([1, 2], tips, 3)).toEqual([3]);
    expect(r.toggleTip([1, 2], tips, 1)).toEqual([2]);
    expect(r.selectSeller(tips, 7)).toEqual([1, 2]);
  });
  it('el total en centavos', () => expect(r.selectedTotal([1, 3], tips)).toBe(7.1));
  it('una propina en efectivo sin contabilizar solo se paga en efectivo', () => {
    const methods = [{ id: 1, isDefault: true }, { id: 3, isDefault: false }];
    expect(r.needsCash([2], tips)).toBe(true);
    expect(r.validatePayout({ selected: [], methodId: 1, methods, tips })).toBe('page.restaurant.tips.error.select');
    expect(r.validatePayout({ selected: [1], methodId: 0, methods, tips })).toBe('page.restaurant.tips.error.method');
    expect(r.validatePayout({ selected: [2], methodId: 3, methods, tips })).toBe('page.restaurant.tips.error.cashOnly');
    expect(r.validatePayout({ selected: [2], methodId: 1, methods, tips })).toBeNull();
    expect(r.validatePayout({ selected: [1], methodId: 3, methods, tips })).toBeNull();
  });
});
