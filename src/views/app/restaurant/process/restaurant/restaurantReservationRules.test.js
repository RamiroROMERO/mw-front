import { describe, it, expect } from 'vitest';
import * as rules from './restaurantReservationRules';

const NOW = new Date(2026, 11, 11, 12, 0, 0);
const valid = (over = {}) => ({ ...rules.emptyForm('2026-12-11'), tableId: '2', customerName: 'Ana Pérez', time: '19:00', ...over });

describe('restaurantReservationRules', () => {
  it('una reservación completa es válida', () => {
    expect(rules.validateForm(valid(), NOW)).toEqual({});
    expect(rules.validateForm(valid({ phone: '9988-7766' }), NOW)).toEqual({});
  });

  it('valida mesa, nombre, teléfono, personas, fecha, hora, duración y notas', () => {
    const fields = (over) => Object.keys(rules.validateForm(valid(over), NOW));
    expect(fields({ tableId: '' })).toContain('tableId');
    expect(fields({ customerName: 'A' })).toContain('customerName');
    expect(fields({ phone: '123' })).toContain('phone');
    expect(fields({ partySize: 0 })).toContain('partySize');
    expect(fields({ partySize: 51 })).toContain('partySize');
    expect(fields({ date: '2026-12-10' })).toContain('date');
    expect(fields({ date: 'x' })).toContain('date');
    expect(fields({ time: '' })).toContain('time');
    expect(fields({ time: '25:00' })).toContain('time');
    expect(fields({ durationMin: 10 })).toContain('durationMin');
    expect(fields({ notes: 'x'.repeat(251) })).toContain('notes');
  });

  it('hoy no se reserva una hora que ya pasó, pero otro día sí', () => {
    expect(rules.validateForm(valid({ time: '11:59' }), NOW)).toHaveProperty('time');
    expect(rules.validateForm(valid({ time: '12:00' }), NOW)).toEqual({});
    expect(rules.validateForm(valid({ date: '2026-12-12', time: '08:00' }), NOW)).toEqual({});
  });

  it('el cuerpo va recortado y con números', () => {
    expect(rules.buildBody(valid({ customerName: ' Ana ', partySize: '3', durationMin: '60' }))).toEqual({ tableId: 2, customerName: 'Ana', phone: '', partySize: 3, date: '2026-12-11', time: '19:00', durationMin: 60, notes: '' });
  });

  it('las acciones dependen del estado y del día', () => {
    const booked = { state: 'BOOKED', date: '2026-12-11' };
    expect(rules.actionsFor(booked, '2026-12-11')).toEqual({ edit: true, cancel: true, seat: true, noShow: true });
    expect(rules.actionsFor({ ...booked, date: '2026-12-12' }, '2026-12-11')).toEqual({ edit: true, cancel: true, seat: false, noShow: false });
    expect(rules.actionsFor({ ...booked, date: '2026-12-10' }, '2026-12-11').seat).toBe(false);
    expect(rules.actionsFor({ state: 'SEATED', date: '2026-12-11' }, '2026-12-11')).toEqual({ edit: false, cancel: false, seat: false, noShow: false });
  });

  it('rutas y mesas para elegir', () => {
    expect(rules.statePath(7)).toBe('restaurant/process/restaurant/reservations/7/state');
    expect(rules.seatPath(7)).toBe('restaurant/process/restaurant/reservations/7/seat');
    expect(rules.tableChoices([{ name: 'Salón', tables: [{ id: 1, name: 'M1', seats: 4 }] }])).toEqual([{ id: 1, label: 'Salón · M1', seats: 4 }]);
  });
});
