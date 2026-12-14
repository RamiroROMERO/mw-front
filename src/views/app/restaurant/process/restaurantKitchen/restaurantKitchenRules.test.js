import { describe, it, expect } from 'vitest';
import * as r from './restaurantKitchenRules';

describe('restaurantKitchenRules', () => {
  it('color por tiempo de espera', () => {
    expect(r.waitTone(0)).toBe('success');
    expect(r.waitTone(299)).toBe('success');
    expect(r.waitTone(300)).toBe('warning');
    expect(r.waitTone(599)).toBe('warning');
    expect(r.waitTone(600)).toBe('danger');
    expect(r.waitTone(undefined)).toBe('success');
  });
  it('formato del tiempo', () => {
    expect(r.formatWait(65)).toBe('01:05');
    expect(r.formatWait(3725)).toBe('1:02:05');
    expect(r.formatWait(-3)).toBe('00:00');
  });
  it('siguiente estado', () => {
    expect(r.nextState({ prepState: 'NEW' })).toBe('READY');
    expect(r.nextState({ prepState: 'READY' })).toBe('DONE');
    expect(r.nextState({ prepState: 'NEW', cancelled: true })).toBe('DONE');
  });
  it('un pedido está listo si todas sus líneas están listas o canceladas', () => {
    expect(r.orderReady({ lines: [{ prepState: 'READY' }, { prepState: 'NEW', cancelled: true }] })).toBe(true);
    expect(r.orderReady({ lines: [{ prepState: 'READY' }, { prepState: 'NEW' }] })).toBe(false);
    expect(r.orderReady({ lines: [] })).toBe(false);
  });
});
