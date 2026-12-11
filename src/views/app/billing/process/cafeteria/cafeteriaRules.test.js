import { describe, it, expect } from 'vitest';
import * as rules from './cafeteriaRules';

const groups = [
  { id: 1, name: 'Tamaño', min: 1, max: 1, required: true, options: [{ id: 11, name: 'Chico', extra: 0, isDefault: true }, { id: 12, name: 'Grande', extra: 10, isDefault: false }] },
  { id: 2, name: 'Extras', min: 0, max: 2, required: false, options: [{ id: 21, name: 'Shot', extra: 8.5, isDefault: false }, { id: 22, name: 'Crema', extra: 5, isDefault: false }, { id: 23, name: 'Jarabe', extra: 4, isDefault: false }] }
];

describe('cafeteriaRules cantidades y motivos', () => {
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

describe('cafeteriaRules modificadores', () => {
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

describe('cafeteriaRules totales (centavos)', () => {
  it('(precio + opciones) x cantidad', () => {
    expect(rules.lineTotal({ price: 35, qty: 2, extras: rules.extrasOf(groups, [12, 21]) })).toBe(107);
  });
  it('sin ruido de coma flotante', () => {
    expect(rules.lineTotal({ price: 0.1, qty: 3, extras: [0.2] })).toBe(0.9);
    expect(rules.orderTotal([{ lineTotal: 0.1 }, { lineTotal: 0.2 }])).toBe(0.3);
  });
});

describe('cafeteriaRules mesas y pedidos', () => {
  const zones = [{ id: 1, name: 'Salón', tables: [{ id: 2, name: 'M1', order: { id: 5 } }, { id: 3, name: 'M2', order: null }] }];
  it('mesas libres con su zona', () => {
    expect(rules.freeTables(zones)).toEqual([{ id: 3, name: 'M2', order: null, zoneName: 'Salón' }]);
    expect(rules.isBusy(zones[0].tables[0])).toBe(true);
  });
  it('título del pedido: mesa o turno', () => {
    expect(rules.orderTitle({ tableId: 2 }, zones)).toEqual({ kind: 'table', name: 'M1' });
    expect(rules.orderTitle({ tableId: 0, turnNo: 7 }, zones)).toEqual({ kind: 'turn', turn: 7 });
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
    expect(rules.validateHeader({ customerName: 'x'.repeat(61) })).toEqual({ customerName: 'page.cafeteria.error.customerName' });
    expect(rules.validateHeader({})).toEqual({});
  });
});

describe('cafeteriaRules.contrastText', () => {
  it('fondos oscuros llevan texto blanco, claros texto oscuro y sin color nada', () => {
    expect(rules.contrastText('#000000')).toBe('#ffffff');
    expect(rules.contrastText('#ffffff')).toBe('#212529');
    expect(rules.contrastText('rojo')).toBeUndefined();
    expect(rules.contrastText('')).toBeUndefined();
  });
});
