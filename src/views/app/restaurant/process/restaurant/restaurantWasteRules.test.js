import { describe, it, expect } from 'vitest';
import * as rules from './restaurantWasteRules';
import { localDate } from './restaurantReservationRules';

const valid = (over = {}) => ({ ...rules.emptyForm(), storeId: '1', reasonId: '2', lines: [{ productCode: 'LECHE', name: 'Leche', stock: 9, cost: 25, qty: '1.5' }], ...over });

describe('restaurantWasteRules', () => {
  it('una merma completa es válida', () => {
    expect(rules.validateForm(valid())).toEqual({});
  });

  it('valida fecha, almacén, motivo, notas y líneas', () => {
    expect(rules.validateForm(valid({ date: '2999-01-01' }))).toHaveProperty('date');
    expect(rules.validateForm(valid({ date: 'x' }))).toHaveProperty('date');
    expect(rules.validateForm(valid({ storeId: '' }))).toHaveProperty('storeId');
    expect(rules.validateForm(valid({ reasonId: '' }))).toHaveProperty('reasonId');
    expect(rules.validateForm(valid({ notes: 'x'.repeat(201) }))).toHaveProperty('notes');
    expect(rules.validateForm(valid({ lines: [] }))).toHaveProperty('lines');
    expect(rules.validateForm(valid({ lines: [{ productCode: 'A', qty: '0' }] }))).toHaveProperty('lines');
    expect(rules.validateForm(valid({ lines: Array(101).fill({ productCode: 'A', qty: '1' }) }))).toHaveProperty('lines');
  });

  it('cantidad: mayor que 0 y hasta 5 decimales', () => {
    for (const bad of ['', '0', '-1', 'x', '1.123456', '100000']) expect(rules.isValidQty(bad)).toBe(false);
    for (const ok of ['0.00001', '1', '2.5', '99999']) expect(rules.isValidQty(ok)).toBe(true);
  });

  it('un producto repetido suma su cantidad y quitar o cambiar la cantidad no toca las demás líneas', () => {
    let lines = rules.addLine([], { productCode: 'LECHE', name: 'Leche', stock: 9, cost: 25 });
    lines = rules.addLine(lines, { productCode: 'leche', name: 'Leche', stock: 9, cost: 25 }, 0.5);
    expect(lines).toHaveLength(1);
    expect(lines[0].qty).toBe('1.5');
    lines = rules.addLine(lines, { productCode: 'PAN', name: 'Pan', stock: 4, cost: 2 });
    expect(rules.setQty(lines, 'PAN', '3').map((l) => l.qty)).toEqual(['1.5', '3']);
    expect(rules.removeLine(lines, 'LECHE').map((l) => l.productCode)).toEqual(['PAN']);
  });

  it('el costo estimado suma cantidad por costo de las líneas válidas', () => {
    expect(rules.lineTotal([{ qty: '1.5', cost: 25 }, { qty: '2', cost: 2.5 }, { qty: 'x', cost: 100 }])).toBe(42.5);
  });

  it('el cuerpo lleva números y la fecha de hoy es la inicial', () => {
    expect(rules.buildBody(valid({ notes: ' Se cayó ' }))).toEqual({ date: localDate(), storeId: 1, reasonId: 2, notes: 'Se cayó', lines: [{ productCode: 'LECHE', qty: 1.5 }] });
    expect(rules.emptyForm().date).toBe(localDate());
    expect(rules.hasWastePrivilege({ active: 1 })).toBe(true);
    expect(rules.hasWastePrivilege(undefined)).toBe(false);
    expect(rules.WASTE_PATH).toBe('restaurant/process/restaurant/waste');
  });
});
