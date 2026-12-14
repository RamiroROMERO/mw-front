import { describe, it, expect } from 'vitest';
import * as rules from './restaurantCustomerRules';

const valid = (over = {}) => ({ ...rules.emptyNewCustomer(1), name: 'Ana López', phone: '9876-5432', dni: '0801199012345', ...over });

describe('restaurantCustomerRules', () => {
  it('las rutas apuntan al módulo del restaurante', () => {
    expect(rules.CUSTOMERS_PATH).toBe('restaurant/process/restaurant/customers');
    expect(rules.orderCustomerPath(7)).toBe('restaurant/process/restaurant/orders/7/customer');
  });

  it('solo se busca con 2 o más caracteres', () => {
    expect(rules.canSearch('a')).toBe(false);
    expect(rules.canSearch('  ')).toBe(false);
    expect(rules.canSearch('An')).toBe(true);
    expect(rules.canSearch(null)).toBe(false);
  });

  it('normaliza clientes y tipos, y cualquier forma rara es una lista vacía', () => {
    expect(rules.normalizeCustomers([{ id: '3', name: 'Ana', dni: '1', phone: '9' }, { id: 0 }, null])).toEqual([{ id: 3, name: 'Ana', dni: '1', phone: '9' }]);
    expect(rules.normalizeCustomers({})).toEqual([]);
    expect(rules.normalizeTypes([{ id: 1, name: 'Nacionales' }, { name: 'x' }])).toEqual([{ id: 1, name: 'Nacionales' }]);
    expect(rules.normalizeTypes(undefined)).toEqual([]);
  });

  it('un pedido o reservación está identificado con un customerId mayor que 0', () => {
    expect(rules.isIdentified({ customerId: 5 })).toBe(true);
    for (const v of [{}, { customerId: 0 }, { customerId: '' }, null, undefined]) expect(rules.isIdentified(v)).toBe(false);
    expect(rules.customerLabel({ name: 'Ana', phone: '9876' })).toBe('Ana · 9876');
    expect(rules.customerLabel({ name: 'Ana', phone: '' })).toBe('Ana');
  });

  it('el alta rápida pide nombre, teléfono, identidad y tipo', () => {
    expect(rules.validateNewCustomer(valid())).toEqual({});
    expect(rules.validateNewCustomer(valid({ name: 'A' }))).toHaveProperty('name');
    expect(rules.validateNewCustomer(valid({ phone: '123' }))).toHaveProperty('phone');
    expect(rules.validateNewCustomer(valid({ phone: 'abcdefgh' }))).toHaveProperty('phone');
    expect(rules.validateNewCustomer(valid({ dni: '' }))).toHaveProperty('dni');
    expect(rules.validateNewCustomer(valid({ customerTypeId: 0 }))).toHaveProperty('customerTypeId');
    expect(Object.keys(rules.validateNewCustomer(rules.emptyNewCustomer()))).toEqual(['name', 'phone', 'dni', 'customerTypeId']);
  });

  it('el cuerpo del alta lleva el tipo como número y los textos recortados; el nombre puede venir de la búsqueda', () => {
    expect(rules.buildNewCustomerBody(valid({ name: '  Ana  ', customerTypeId: '2' }))).toEqual({ name: 'Ana', phone: '9876-5432', dni: '0801199012345', customerTypeId: 2 });
    expect(rules.emptyNewCustomer(1, 'Pedro').name).toBe('Pedro');
  });
});

describe('perfil del cliente frecuente', () => {
  it('la ruta, los estados y los colores', () => {
    expect(rules.profilePath(7)).toBe('restaurant/process/restaurant/customers/7/profile');
    expect(rules.statusKey('LAPSED')).toBe('page.restaurant.profile.status.LAPSED');
    expect(rules.statusColor('FREQUENT')).toBe('success');
    expect(rules.statusColor('LAPSED')).toBe('warning');
    expect(rules.statusColor('RARO')).toBe('secondary');
  });

  it('normaliza el perfil y cualquier forma rara es "sin perfil"', () => {
    const p = rules.normalizeProfile({ status: 'FREQUENT', visits: '6', total: '1830', avgOrder: 305, visits90: 6, lastVisit: '2026-12-10', daysSinceLast: 2, favorites: [{ productCode: 'A', name: 'Agua', qty: '6' }], recent: [{ orderId: 3, date: '2026-12-10', total: '10' }] });
    expect(p).toMatchObject({ status: 'FREQUENT', visits: 6, total: 1830, daysSinceLast: 2 });
    expect(p.favorites).toEqual([{ productCode: 'A', name: 'Agua', qty: 6 }]);
    expect(rules.normalizeProfile({ status: 'NEW', visits: 0, daysSinceLast: null }).daysSinceLast).toBeNull();
    for (const bad of [null, undefined, {}, { status: 'X' }, 'x']) expect(rules.normalizeProfile(bad)).toBeNull();
    expect(rules.normalizeProfile({ status: 'REGULAR', favorites: 'x', recent: 5 })).toMatchObject({ favorites: [], recent: [] });
  });

  it('el perfil trae los puntos del cliente y sin ellos queda apagado', () => {
    const p = rules.normalizeProfile({ status: 'FREQUENT', visits: 3, points: { enabled: true, balance: '90', expiring30: 5, balanceValue: 90 } });
    expect(p.points).toEqual({ enabled: true, balance: 90, expiring30: 5, balanceValue: 90 });
    expect(rules.normalizeProfile({ status: 'NEW' }).points).toEqual({ enabled: false, balance: 0, expiring30: 0, balanceValue: 0 });
  });

  it('hace cuánto vino: hoy, ayer o N días', () => {
    expect(rules.sinceLabel(0).id).toBe('page.restaurant.profile.today');
    expect(rules.sinceLabel(1).id).toBe('page.restaurant.profile.yesterday');
    expect(rules.sinceLabel(12)).toEqual({ id: 'page.restaurant.profile.daysAgo', values: { days: 12 } });
    expect(rules.sinceLabel(null)).toBeNull();
  });
});
