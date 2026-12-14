import { describe, it, expect } from 'vitest';
import * as rules from './restaurantLoyaltyRules';

const ctx = { balance: 90, pointValue: 1, minRedeem: 10, total: 105 };

describe('restaurantLoyaltyRules', () => {
  it('las rutas apuntan al módulo del restaurante', () => {
    expect(rules.pointsPath(7)).toBe('restaurant/process/restaurant/customers/7/points');
    expect(rules.adjustPath(7)).toBe('restaurant/process/restaurant/customers/7/points/adjust');
    expect(rules.ADJUST_PRIVILEGE_CODE).toBe('99.10.003');
    expect(rules.hasAdjustPrivilege({ active: 1 })).toBe(true);
    expect(rules.hasAdjustPrivilege(undefined)).toBe(false);
  });

  it('el valor de los puntos se calcula en centavos', () => {
    expect(rules.valueOfPoints(15, 1.25)).toBe(18.75);
    expect(rules.valueOfPoints(3, 0.1)).toBe(0.3);
  });

  it('normaliza los datos del cobro y cualquier forma rara es programa apagado', () => {
    expect(rules.normalizeLoyalty({ enabled: true, customerId: '7', balance: '90', pointValue: 1, minRedeem: 10, earn: 9 })).toMatchObject({ enabled: true, customerId: 7, balance: 90, earn: 9 });
    for (const bad of [null, undefined, {}, 'x']) expect(rules.normalizeLoyalty(bad).enabled).toBe(false);
    expect(rules.canRedeem(rules.normalizeLoyalty({ enabled: true, customerId: 7 }))).toBe(true);
    expect(rules.canRedeem(rules.normalizeLoyalty({ enabled: true, customerId: 0 }))).toBe(false);
    expect(rules.canRedeem(rules.normalizeLoyalty({ enabled: false, customerId: 7 }))).toBe(false);
  });

  it('el máximo a canjear: el saldo, sin cubrir todo el cobro y sin bajar del mínimo', () => {
    expect(rules.maxRedeemPoints(ctx)).toBe(90);
    expect(rules.maxRedeemPoints({ ...ctx, total: 50 })).toBe(49); // 49 puntos = L 49 y queda L 1
    expect(rules.maxRedeemPoints({ ...ctx, total: 50.5 })).toBe(50);
    expect(rules.maxRedeemPoints({ ...ctx, balance: 9 })).toBe(0);
    expect(rules.maxRedeemPoints({ ...ctx, total: 5 })).toBe(0); // el máximo (4) no llega al mínimo
    expect(rules.maxRedeemPoints({ ...ctx, pointValue: 0 })).toBe(0);
    expect(rules.maxRedeemPoints({ ...ctx, total: 0 })).toBe(0);
  });

  it('validar el canje: entero, mínimo, saldo y que no cubra todo', () => {
    expect(rules.validateRedeem('12', ctx)).toEqual({ ok: true, points: 12 });
    for (const bad of ['', '0', '-3', '1.5', 'x']) expect(rules.validateRedeem(bad, ctx)).toMatchObject({ ok: false, error: 'page.restaurant.points.error.invalid' });
    expect(rules.validateRedeem('5', ctx).error).toBe('page.restaurant.points.error.min');
    expect(rules.validateRedeem('91', ctx).error).toBe('page.restaurant.points.error.insufficient');
    expect(rules.validateRedeem('90', { ...ctx, total: 90 }).error).toBe('page.restaurant.points.error.exceeds');
    expect(rules.validateRedeem('89', { ...ctx, total: 90 }).ok).toBe(true);
  });

  it('el resumen se normaliza y descarta movimientos de un tipo desconocido', () => {
    const s = rules.normalizeSummary({ enabled: true, balance: '45', expiring30: 5, balanceValue: 45, minRedeem: 10, movements: [{ id: 1, kind: 'EARN', points: 9, date: '2026-12-12', expiresAt: '2027-12-12', note: 'Venta' }, { id: 2, kind: 'RARO', points: 1 }] });
    expect(s).toMatchObject({ enabled: true, balance: 45, expiring30: 5 });
    expect(s.movements).toHaveLength(1);
    expect(rules.normalizeSummary(null)).toBeNull();
    expect(rules.normalizeSummary({ movements: 'x' }).movements).toEqual([]);
    expect(rules.kindKey('REDEEM')).toBe('page.restaurant.points.kind.REDEEM');
  });

  it('el ajuste: entero distinto de 0 y un motivo de 3 a 120 caracteres', () => {
    expect(rules.validateAdjust({ points: '20', note: 'Cortesía' })).toEqual({});
    expect(rules.validateAdjust({ points: '-5', note: 'Error' })).toEqual({});
    expect(Object.keys(rules.validateAdjust(rules.emptyAdjust()))).toEqual(['points', 'note']);
    for (const bad of ['0', '1.5', 'x', '1000001']) expect(rules.validateAdjust({ points: bad, note: 'Motivo' })).toHaveProperty('points');
    expect(rules.validateAdjust({ points: '5', note: 'x'.repeat(121) })).toHaveProperty('note');
    expect(rules.buildAdjustBody({ points: ' -5 ', note: ' Error ' })).toEqual({ points: -5, note: 'Error' });
  });
});

describe('configuración del programa de puntos', () => {
  const ok = { loyaltyAmountPerPoint: 10, loyaltyPointValue: 1, loyaltyMinRedeem: 10, loyaltyExpiryMonths: 12 };
  it('los valores acordados son válidos y cada campo se valida', () => {
    expect(rules.validateLoyaltySettings(ok)).toEqual({});
    expect(rules.validateLoyaltySettings({ ...ok, loyaltyExpiryMonths: 0 })).toEqual({});
    expect(Object.keys(rules.validateLoyaltySettings({ loyaltyAmountPerPoint: 0, loyaltyPointValue: -1, loyaltyMinRedeem: 0, loyaltyExpiryMonths: -1 }))).toEqual(['loyaltyAmountPerPoint', 'loyaltyPointValue', 'loyaltyMinRedeem', 'loyaltyExpiryMonths']);
    expect(rules.validateLoyaltySettings({ ...ok, loyaltyAmountPerPoint: 10.123 })).toHaveProperty('loyaltyAmountPerPoint');
    expect(rules.validateLoyaltySettings({ ...ok, loyaltyExpiryMonths: 121 })).toHaveProperty('loyaltyExpiryMonths');
    expect(rules.validateLoyaltySettings({ ...ok, loyaltyExpiryMonths: '' })).toHaveProperty('loyaltyExpiryMonths');
  });
});
