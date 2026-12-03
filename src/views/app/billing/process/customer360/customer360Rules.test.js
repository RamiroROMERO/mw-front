import { describe, expect, test } from 'vitest';
import { BASE_PATH, agingBars, alertView, contactsOf, isCustomerId, normalizeOverview, salesBars, searchOptions, timelineTypeId, withSelected } from './customer360Rules';

describe('ruta e id', () => {
  test('ruta propia', () => expect(BASE_PATH).toBe('billing/process/customer360'));
  test('id válido solo entero mayor que 0', () => {
    expect(isCustomerId(5)).toBe(true);
    expect(isCustomerId('7')).toBe(true);
    [0, '0', -1, '', null, undefined, 'abc', 1.5].forEach((v) => expect(isCustomerId(v)).toBe(false));
  });
});

describe('normalizeOverview', () => {
  test('sin datos o sin ficha no hay vista', () => {
    expect(normalizeOverview(undefined)).toBeNull();
    expect(normalizeOverview({})).toBeNull();
  });
  test('completa las secciones que falten con valores por omisión', () => {
    const view = normalizeOverview({ profile: { id: 1, name: 'ACME' } });
    expect(view.credit).toMatchObject({ requested: false, limit: null });
    expect(view.balance).toMatchObject({ total: 0, overdue: [] });
    expect(view.sales.series).toEqual([]);
    expect(view.quotes).toEqual({ summary: { count: 0, total: 0 }, recent: [] });
    expect(view.recent).toEqual([]);
    expect(view.alerts).toEqual([]);
  });
  test('respeta lo que trae el back', () => {
    const view = normalizeOverview({ profile: { id: 1 }, credit: { requested: true, limit: 100 }, alerts: [{ code: 'overdue' }], recent: [{ type: 'invoice', id: 1 }] });
    expect(view.credit).toMatchObject({ requested: true, limit: 100, available: null });
    expect(view.alerts).toHaveLength(1);
    expect(view.recent).toHaveLength(1);
  });
});

describe('agingBars', () => {
  test('porcentaje de cada tramo sobre el total por cobrar; sin saldo, todo en 0', () => {
    const bars = agingBars({ current: 50, d1to30: 25, d31to60: 25 });
    expect(bars.map((b) => b.key)).toEqual(['current', 'd1to30', 'd31to60', 'd61to90', 'd91to120', 'over120']);
    expect(bars.map((b) => b.percent)).toEqual([50, 25, 25, 0, 0, 0]);
    expect(agingBars({}).every((b) => b.percent === 0)).toBe(true);
  });
  test('un saldo a favor (negativo) no se dibuja ni distorsiona los porcentajes', () => {
    const bars = agingBars({ current: 100, d1to30: -40 });
    expect(bars[0].percent).toBe(100);
    expect(bars[1].percent).toBe(0);
    expect(bars[1].value).toBe(-40);
  });
});

describe('salesBars', () => {
  test('altura relativa al mejor mes con mínimo de 3 %; etiqueta MM/AA', () => {
    const bars = salesBars([{ month: '2026-10', total: 100, invoices: 2 }, { month: '2026-11', total: 1, invoices: 1 }, { month: '2026-12', total: 0, invoices: 0 }]);
    expect(bars.map((b) => b.label)).toEqual(['10/26', '11/26', '12/26']);
    expect(bars.map((b) => b.percent)).toEqual([100, 3, 0]);
  });
  test('sin ventas todas en 0', () => {
    expect(salesBars([{ month: '2026-01', total: 0, invoices: 0 }]).every((b) => b.percent === 0)).toBe(true);
    expect(salesBars()).toEqual([]);
  });
});

describe('alertView', () => {
  test('cada código con su id de traducción y su nivel', () => {
    expect(alertView({ code: 'overLimit', balance: 10, limit: 5 })).toMatchObject({ id: 'page.customer360.alert.overLimit', level: 'danger' });
    expect(alertView({ code: 'overdue' }).level).toBe('danger');
    expect(alertView({ code: 'noPurchase', days: 100 })).toMatchObject({ level: 'warning', values: { days: 100 } });
    expect(alertView({ code: 'removed' }).level).toBe('secondary');
    expect(alertView({ code: 'otra' }).level).toBe('warning');
  });
});

describe('buscador y detalles', () => {
  test('opciones "nombre (RTN)"', () => {
    expect(searchOptions([{ id: '5', name: 'ACME', dni: '0801' }, { id: 6, name: 'SIN RTN', dni: '' }])).toEqual([{ value: 5, label: 'ACME (0801)' }, { value: 6, label: 'SIN RTN' }]);
    expect(searchOptions(undefined)).toEqual([]);
  });
  test('un cliente cargado por enlace que no está en la lista se agrega para mostrar su nombre', () => {
    const options = [{ value: 1, label: 'A' }];
    expect(withSelected(options, 9, 'NUEVO')).toEqual([{ value: 9, label: 'NUEVO' }, ...options]);
    expect(withSelected(options, 1, 'A')).toBe(options);
    expect(withSelected(options, 0, '')).toBe(options);
  });
  test('tipo de la línea de tiempo desconocido cae en "movimiento"', () => {
    expect(timelineTypeId('payment')).toBe('page.customer360.timeline.payment');
    expect(timelineTypeId('xx')).toBe('page.customer360.timeline.other');
  });
  test('solo contactos con algún dato', () => {
    expect(contactsOf({})).toEqual([]);
    const list = contactsOf({ purchaseContactName: 'Ana', paymentContactEmail: 'p@x.com', paymentContactName: '  ' });
    expect(list.map((c) => c.key)).toEqual(['purchase', 'payment']);
    expect(contactsOf({ paymentContactPhone: '2222' }).map((c) => c.key)).toEqual(['payment']);
  });
});
