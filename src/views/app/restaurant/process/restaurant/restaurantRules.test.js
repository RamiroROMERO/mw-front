import { describe, it, expect } from 'vitest';
import * as rules from './restaurantRules';

const groups = [
  { id: 1, name: 'Tamaño', min: 1, max: 1, required: true, options: [{ id: 11, name: 'Chico', extra: 0, isDefault: true }, { id: 12, name: 'Grande', extra: 10, isDefault: false }] },
  { id: 2, name: 'Extras', min: 0, max: 2, required: false, options: [{ id: 21, name: 'Shot', extra: 8.5, isDefault: false }, { id: 22, name: 'Crema', extra: 5, isDefault: false }, { id: 23, name: 'Jarabe', extra: 4, isDefault: false }] }
];

describe('restaurantRules cantidades y motivos', () => {
  it('cantidad válida', () => {
    [1, 0.5, '2', 999].forEach((q) => expect(rules.isValidQty(q)).toBe(true));
    [0, -1, 1.234, 1000, 'a', null, undefined, ''].forEach((q) => expect(rules.isValidQty(q)).toBe(false));
  });
  it('motivo de 3 a 120 caracteres', () => {
    expect(rules.isValidReason('ok')).toBe(false);
    expect(rules.isValidReason('error')).toBe(true);
    expect(rules.isValidReason('x'.repeat(121))).toBe(false);
  });
});

describe('restaurantRules modificadores', () => {
  it('la selección por defecto toma las opciones marcadas', () => {
    expect(rules.defaultSelection(groups)).toEqual([11]);
  });
  it('un grupo obligatorio sin elección y un máximo excedido son problemas', () => {
    expect(rules.selectionProblems(groups, [])).toEqual([{ groupId: 1, key: 'min', group: 'Tamaño', value: 1 }]);
    expect(rules.selectionProblems(groups, [11, 21, 22, 23])).toEqual([{ groupId: 2, key: 'max', group: 'Extras', value: 2 }]);
    expect(rules.selectionProblems(groups, [12, 21])).toEqual([]);
  });
  it('máximo 1 reemplaza la elegida y un grupo lleno no acepta más', () => {
    expect(rules.toggleOption(groups, [11], 1, 12)).toEqual([12]);
    expect(rules.toggleOption(groups, [11, 21, 22], 2, 23)).toEqual([11, 21, 22]);
    expect(rules.toggleOption(groups, [11, 21], 2, 21)).toEqual([11]);
    expect(rules.toggleOption(groups, [11], 2, 21)).toEqual([11, 21]);
    expect(rules.toggleOption(groups, [11], 99, 1)).toEqual([11]);
  });
  it('un producto sin grupos se agrega con un toque', () => {
    expect(rules.needsSheet({ groups: [] })).toBe(false);
    expect(rules.needsSheet({ groups })).toBe(true);
    expect(rules.needsSheet(null)).toBe(false);
  });
});

describe('restaurantRules totales (centavos)', () => {
  it('(precio + opciones) x cantidad', () => {
    expect(rules.lineTotal({ price: 35, qty: 2, extras: rules.extrasOf(groups, [12, 21]) })).toBe(107);
  });
  it('sin ruido de coma flotante', () => {
    expect(rules.lineTotal({ price: 0.1, qty: 3, extras: [0.2] })).toBe(0.9);
    expect(rules.orderTotal([{ lineTotal: 0.1 }, { lineTotal: 0.2 }])).toBe(0.3);
  });
});

describe('restaurantRules mesas y pedidos', () => {
  const zones = [{ id: 1, name: 'Salón', tables: [{ id: 2, name: 'M1', order: { id: 5 } }, { id: 3, name: 'M2', order: null }] }];
  it('mesas libres con su zona', () => {
    expect(rules.freeTables(zones)).toEqual([{ id: 3, name: 'M2', order: null, zoneName: 'Salón' }]);
    expect(rules.isBusy(zones[0].tables[0])).toBe(true);
  });
  it('título del pedido: mesa o turno', () => {
    expect(rules.orderTitle({ tableId: 2 }, zones)).toEqual({ kind: 'table', name: 'M1' });
    expect(rules.orderTitle({ tableId: 0, turnNo: 7 }, zones)).toEqual({ kind: 'turn', turn: 7, serviceType: 'TAKEOUT' });
    expect(rules.orderTitle(null)).toEqual({ kind: 'none' });
  });
  it('minutos transcurridos', () => {
    expect(rules.minutesSince('2026-12-10 10:00:00', new Date(2026, 11, 10, 10, 25, 0))).toBe(25);
    expect(rules.minutesSince('basura')).toBe(0);
  });
  it('normaliza respuestas raras', () => {
    expect(rules.normalizeMenu(undefined)).toEqual({ categories: [], favorites: [] });
    expect(rules.normalizeZones(null)).toEqual([]);
  });
  it('arma el cuerpo de la línea', () => {
    expect(rules.buildLinePayload({ itemId: 4, qty: '2', note: ' sin hielo ', selected: [12] })).toEqual({ itemId: 4, qty: 2, note: 'sin hielo', options: [12] });
  });
  it('valida el encabezado', () => {
    expect(rules.validateHeader({ customerName: 'x'.repeat(61) })).toEqual({ customerName: 'page.restaurant.error.customerName' });
    expect(rules.validateHeader({})).toEqual({});
  });
});

describe('restaurantRules.contrastText', () => {
  it('fondos oscuros llevan texto blanco, claros texto oscuro y sin color nada', () => {
    expect(rules.contrastText('#000000')).toBe('#ffffff');
    expect(rules.contrastText('#ffffff')).toBe('#212529');
    expect(rules.contrastText('rojo')).toBeUndefined();
    expect(rules.contrastText('')).toBeUndefined();
  });
});

describe('restaurantRules agotados', () => {
  const menu = { categories: [{ id: 1, items: [{ id: 10, soldOut: false }, { id: 11, soldOut: true }] }], favorites: [{ id: 10, soldOut: false }] };

  it('marca un botón en categorías y favoritos sin mutar el menú original', () => {
    const next = rules.applySoldOut(menu, 10, true);
    expect(next.categories[0].items[0].soldOut).toBe(true);
    expect(next.favorites[0].soldOut).toBe(true);
    expect(menu.categories[0].items[0].soldOut).toBe(false);
  });

  it('reactivar todos y detectar si hay agotados', () => {
    expect(rules.hasSoldOut(menu)).toBe(true);
    const cleared = rules.clearSoldOut(menu);
    expect(rules.hasSoldOut(cleared)).toBe(false);
    expect(cleared.categories[0].items.every((i) => i.soldOut === false)).toBe(true);
  });

  it('las rutas del back', () => {
    expect(rules.soldOutPath(7)).toBe('restaurant/process/restaurant/menu/items/7/soldOut');
    expect(rules.SOLD_OUT_RESET_PATH).toBe('restaurant/process/restaurant/menu/soldOut/reset');
  });
});

describe('restaurantRules descuentos', () => {
  it('valida porcentaje y motivo', () => {
    expect(rules.validateDiscount({ percent: '10', reason: 'Cliente frecuente' })).toBeNull();
    expect(rules.validateDiscount({ percent: '0', reason: '' })).toBeNull();
    expect(rules.validateDiscount({ percent: '100', reason: 'Cortesía' })).toBeNull();
    expect(rules.validateDiscount({ percent: '', reason: 'abc' })).toBe('page.restaurant.discount.error.percent');
    expect(rules.validateDiscount({ percent: '101', reason: 'abc' })).toBe('page.restaurant.discount.error.percent');
    expect(rules.validateDiscount({ percent: '10.123', reason: 'abc' })).toBe('page.restaurant.discount.error.percent');
    expect(rules.validateDiscount({ percent: '-1', reason: 'abc' })).toBe('page.restaurant.discount.error.percent');
    expect(rules.validateDiscount({ percent: '10', reason: 'x' })).toBe('page.restaurant.discount.error.reason');
  });

  it('privilegio, ruta y cortesía', () => {
    expect(rules.DISCOUNT_PRIVILEGE_CODE).toBe('99.10.001');
    expect(rules.hasDiscountPrivilege({ active: 1 })).toBe(true);
    expect(rules.hasDiscountPrivilege(undefined)).toBe(false);
    expect(rules.discountPath(5, 40)).toBe('restaurant/process/restaurant/orders/5/lines/40/discount');
    expect(rules.isCourtesy({ discountPercent: 100 })).toBe(true);
    expect(rules.isCourtesy({ discountPercent: 50 })).toBe(false);
  });
});

describe('restaurantRules para llevar y domicilio', () => {
  it('el domicilio exige nombre, teléfono de 8 dígitos y dirección', () => {
    expect(rules.validateDeliveryForm({ customerName: 'Ana', phone: '9988-7766', address: 'Col. Palmira' })).toEqual({});
    expect(Object.keys(rules.validateDeliveryForm({}))).toEqual(['customerName', 'phone', 'address']);
    expect(rules.validateDeliveryForm({ customerName: 'Ana', phone: 'llamar 99887766', address: 'Col. Palmira' })).toHaveProperty('phone');
    expect(rules.validateDeliveryForm({ customerName: 'Ana', phone: '1234567', address: 'Col. Palmira' })).toHaveProperty('phone');
  });

  it('los estados avanzan un paso y el cuerpo del alta va recortado', () => {
    expect(rules.nextDeliveryState('PREPARING')).toBe('ON_THE_WAY');
    expect(rules.nextDeliveryState('ON_THE_WAY')).toBe('DELIVERED');
    expect(rules.nextDeliveryState('DELIVERED')).toBe('');
    expect(rules.buildDeliveryBody({ customerName: ' Ana ', phone: ' 9988-7766 ', address: ' Col. Palmira ', notes: ' ' }, 3)).toEqual({ tableId: 0, serviceType: 'DELIVERY', waiterId: 3, customerName: 'Ana', phone: '9988-7766', address: 'Col. Palmira', notes: '' });
    expect(rules.deliveryPath(5)).toBe('restaurant/process/restaurant/orders/5/delivery');
  });

  it('para llevar es el pedido de mostrador que no es a domicilio, y el título trae el tipo', () => {
    expect(rules.isTakeout({ tableId: 0, serviceType: 'TAKEOUT' })).toBe(true);
    expect(rules.isTakeout({ tableId: 0 })).toBe(true);
    expect(rules.isTakeout({ tableId: 0, serviceType: 'DELIVERY' })).toBe(false);
    expect(rules.isTakeout({ tableId: 4, serviceType: 'TABLE' })).toBe(false);
    expect(rules.isDelivery({ serviceType: 'DELIVERY' })).toBe(true);
    expect(rules.orderTitle({ tableId: 0, turnNo: 5, serviceType: 'DELIVERY' }, [])).toMatchObject({ kind: 'turn', turn: 5, serviceType: 'DELIVERY' });
  });
});

describe('restaurantRules promociones', () => {
  it('precio promocional en centavos, igual que el back', () => {
    expect(rules.promoPrice(35, 20)).toBe(28);
    expect(rules.promoPrice(10.05, 33.33)).toBe(6.7);
    expect(rules.promoPrice(35, 100)).toBe(0);
    expect(rules.promoPrice(35, 0)).toBe(35);
  });
});

describe('restaurantRules mover líneas', () => {
  const zones = [{ name: 'Salón', tables: [{ name: 'M1', order: { id: 4, total: 50 } }, { name: 'M2', order: null }, { name: 'M3', order: { id: 9, total: 20 } }] }];
  it('los destinos son los pedidos abiertos menos el actual', () => {
    const targets = rules.moveTargets({ zones, counterOrders: [{ id: 12, turnNo: 3, customerName: 'Luis', total: 15 }], deliveries: [{ id: 14, turnNo: 5, customerName: 'Ana', total: 80, state: 'OPEN' }, { id: 15, turnNo: 6, customerName: 'Pía', total: 10, state: 'PAID' }], currentId: 9 });
    expect(targets.map((t) => t.id)).toEqual([4, 12, 14]);
    expect(targets[0].label).toBe('Salón · M1');
    expect(targets[2].kind).toBe('DELIVERY');
  });
  it('se puede mover con destino y al menos una línea; la ruta es la del back', () => {
    expect(rules.canMoveLines({ targetId: 4, lineIds: [1] })).toBe(true);
    expect(rules.canMoveLines({ targetId: 0, lineIds: [1] })).toBe(false);
    expect(rules.canMoveLines({ targetId: 4, lineIds: [] })).toBe(false);
    expect(rules.moveLinesPath(9)).toBe('restaurant/process/restaurant/orders/9/moveLines');
  });
});
