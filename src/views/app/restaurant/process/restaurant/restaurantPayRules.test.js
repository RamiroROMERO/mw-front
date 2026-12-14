import { describe, it, expect } from 'vitest';
import * as rules from './restaurantPayRules';

const settings = { allowTicket: true, ticketDocumentCode: 'TCK', allowInvoice: true, tipEnabled: true };
const methods = [{ id: 1, description: 'Contado', isDefault: true }, { id: 3, description: 'Transferencia', isDefault: false }];
const base = () => ({ hasSession: true, selectedCount: 2, mode: 'TICKET', settings, rows: rules.buildRows(methods, 130), total: 130, receivedValue: '', tip: { amount: '', methodId: 0 }, customerName: '', methods });

describe('restaurantPayRules modos', () => {
  it('modo inicial y permitidos según la configuración', () => {
    expect(rules.defaultMode(settings)).toBe('TICKET');
    expect(rules.defaultMode({ allowTicket: false, allowInvoice: true })).toBe('INVOICE');
    expect(rules.defaultMode({ allowTicket: true, ticketDocumentCode: '' })).toBe('');
    expect(rules.allowedModes({ allowTicket: true, ticketDocumentCode: 'TCK', allowInvoice: false })).toEqual(['TICKET']);
  });

  it('selección de líneas y parámetro solo si no son todas', () => {
    const lines = [{ id: 1 }, { id: 2 }, { id: 3 }];
    expect(rules.allLineIds(lines)).toEqual([1, 2, 3]);
    expect(rules.toggleLine([1, 2], 2)).toEqual([1]);
    expect(rules.toggleLine([1], 3)).toEqual([1, 3]);
    expect(rules.lineIdsParam(lines, [1, 2, 3])).toEqual([]);
    expect(rules.lineIdsParam(lines, [1])).toEqual([1]);
  });
});

describe('restaurantPayRules validación', () => {
  it('un cobro válido en efectivo exacto', () => {
    expect(rules.validateCheckout(base())).toBeNull();
  });

  it('el orden de los errores', () => {
    expect(rules.validateCheckout({ ...base(), hasSession: false })).toBe('page.restaurant.pay.error.session');
    expect(rules.validateCheckout({ ...base(), selectedCount: 0 })).toBe('page.restaurant.pay.error.lines');
    expect(rules.validateCheckout({ ...base(), mode: '' })).toBe('page.restaurant.pay.error.mode');
    expect(rules.validateCheckout({ ...base(), mode: 'INVOICE' })).toBe('page.restaurant.pay.error.customerName');
    expect(rules.validateCheckout({ ...base(), mode: 'INVOICE', customerName: 'Ana' })).toBeNull();
  });

  it('las formas de pago deben sumar el total', () => {
    expect(rules.validateCheckout({ ...base(), rows: rules.buildRows(methods, 100) })).toBe('msg.required.input.totalPayMethod');
  });

  it('la propina exige método y que estén activas', () => {
    expect(rules.validateCheckout({ ...base(), tip: { amount: '5', methodId: 0 } })).toBe('page.restaurant.pay.error.tipMethod');
    expect(rules.validateCheckout({ ...base(), settings: { ...settings, tipEnabled: false }, tip: { amount: '5', methodId: 1 } })).toBe('page.restaurant.pay.error.tipDisabled');
    expect(rules.validateCheckout({ ...base(), tip: { amount: '1.234', methodId: 1 } })).toBe('page.restaurant.pay.error.tip');
    expect(rules.validateCheckout({ ...base(), tip: { amount: '5', methodId: 1 }, receivedValue: '135' })).toBeNull();
  });

  it('lo recibido debe cubrir venta + propina', () => {
    expect(rules.validateCheckout({ ...base(), receivedValue: '100' })).toBe('msg.error.pos.receivedLess');
    expect(rules.validateCheckout({ ...base(), tip: { amount: '5', methodId: 1 }, receivedValue: '130' })).toBe('msg.error.pos.receivedLess');
  });

  it('el vuelto solo exige que haya efectivo: pagar 130 con un billete de 500 es válido', () => {
    expect(rules.validateCheckout({ ...base(), receivedValue: '500' })).toBeNull();
    const transfer = [{ id: 1, name: 'Contado', isDefault: true, value: '', reference: '' }, { id: 3, name: 'Transf', isDefault: false, value: '130', reference: '' }];
    expect(rules.validateCheckout({ ...base(), rows: transfer, receivedValue: '200' })).toBe('msg.error.pos.changeNotCash');
  });

  it('vuelto a mostrar con la propina', () => {
    expect(rules.changeText('500', 130, { amount: '10' })).toBe('360.00');
    expect(rules.changeText('', 130, {})).toBe('0.00');
  });
});

describe('restaurantPayRules cuerpo', () => {
  it('solo manda lo necesario', () => {
    const lines = [{ id: 1 }, { id: 2 }];
    const body = rules.buildPayBody({ sessionId: 5, mode: 'TICKET', lines, selected: [1, 2], rows: rules.buildRows(methods, 130), receivedValue: '', tip: { amount: '', methodId: 0 }, customerName: 'x', customerDNI: '', notes: '' });
    expect(body).toEqual({ sessionId: 5, mode: 'TICKET', payments: [{ paymentTypeDetailId: 1, amount: 130, reference: '' }] });
  });

  it('con parte de la cuenta, recibido, propina y cliente de factura', () => {
    const lines = [{ id: 1 }, { id: 2 }];
    const body = rules.buildPayBody({ sessionId: 5, mode: 'INVOICE', lines, selected: [2], rows: rules.buildRows(methods, 65), receivedValue: '100', tip: { amount: '5', methodId: 3 }, customerName: ' Ana ', customerDNI: ' 0801 ', notes: ' nota ' });
    expect(body).toMatchObject({ lineIds: [2], receivedValue: 100, tip: { amount: 5, paymentTypeDetailId: 3 }, customerName: 'Ana', customerDNI: '0801', notes: 'nota' });
  });

  it('normaliza la configuración', () => {
    expect(rules.normalizeSettings(undefined)).toMatchObject({ configured: false, allowTicket: false, tipPayPeriod: 'DAY' });
  });
});

describe('documento de las facturas en los ajustes', () => {
  it('se normaliza vacío por defecto y conserva el código guardado', async () => {
    const { normalizeSettings } = await import('./restaurantPayRules');
    expect(normalizeSettings(undefined).invoiceDocumentCode).toBe('');
    expect(normalizeSettings({ invoiceDocumentCode: 'FAC' }).invoiceDocumentCode).toBe('FAC');
  });
});

describe('restaurantPayRules cuenta dividida', () => {
  it('parte una cantidad en partes iguales y la última absorbe el redondeo', () => {
    expect(rules.splitQtyParts(1, 2)).toEqual([0.5, 0.5]);
    expect(rules.splitQtyParts(1, 3)).toEqual([0.33, 0.33, 0.34]);
    expect(rules.splitQtyParts(3, 3)).toEqual([1, 1, 1]);
    expect(rules.splitQtyParts(0.1 + 0.2, 2)).toEqual([0.15, 0.15]);
  });

  it('las partes siempre suman la cantidad original al centavo', () => {
    for (const qty of [1, 2, 2.5, 7.77, 0.1, 10]) {
      for (let n = 2; n <= 10; n += 1) {
        const parts = rules.splitQtyParts(qty, n);
        if (parts.length) expect(Math.round(parts.reduce((s, p) => s + Math.round(p * 100), 0))).toBe(Math.round(qty * 100));
      }
    }
  });

  it('rechaza menos de 2 o más de 10 partes, cantidades no válidas y partes menores a 0.01', () => {
    expect(rules.splitQtyParts(1, 1)).toEqual([]);
    expect(rules.splitQtyParts(1, 11)).toEqual([]);
    expect(rules.splitQtyParts(1, 2.5)).toEqual([]);
    expect(rules.splitQtyParts(0, 2)).toEqual([]);
    expect(rules.splitQtyParts(0.05, 10)).toEqual([]);
  });

  it('la ruta del back para partir una línea', () => {
    expect(rules.splitLinePath(5, 40)).toBe('restaurant/process/restaurant/orders/5/lines/40/split');
  });
});

describe('restaurantPayRules propina sugerida', () => {
  it('lista de porcentajes: enteros de 1 a 100, máximo 4, sin repetir y ordenados', () => {
    expect(rules.parseTipSuggested('')).toEqual([]);
    expect(rules.parseTipSuggested('15, 10,20')).toEqual([10, 15, 20]);
    for (const bad of ['0', '101', '10,10', '1,2,3,4,5', '10.5', 'a', '10,,20']) expect(rules.parseTipSuggested(bad)).toBeNull();
  });

  it('la propina es el porcentaje del total redondeado a centavos', () => {
    expect(rules.tipFor(230, 10)).toBe(23);
    expect(rules.tipFor(115.5, 15)).toBe(17.33);
    expect(rules.tipFor(0.1 + 0.2, 10)).toBe(0.03);
    expect(rules.tipFor(100, 100)).toBe(100);
  });

  it('la configuración trae 10,15,20 por defecto y respeta el vacío', () => {
    expect(rules.normalizeSettings(undefined).tipSuggested).toBe('10,15,20');
    expect(rules.normalizeSettings({}).tipSuggested).toBe('10,15,20');
    expect(rules.normalizeSettings({ tipSuggested: '' }).tipSuggested).toBe('');
    expect(rules.normalizeSettings({ tipSuggested: '5,10' }).tipSuggested).toBe('5,10');
  });
});

describe('restaurantPayRules ticketsDay (fecha de la lista de tickets)', () => {
  it('usa la fecha de la sesión de caja, no la de hoy', () => {
    expect(rules.ticketsDay({ session: { date: '2026-12-10' } })).toBe('2026-12-10');
    expect(rules.ticketsDay({ session: { date: '2026-12-10T00:00:00.000Z' } })).toBe('2026-12-10');
  });
  it('sin sesión o con una fecha inválida devuelve vacío', () => {
    expect(rules.ticketsDay(null)).toBe('');
    expect(rules.ticketsDay({})).toBe('');
    expect(rules.ticketsDay({ session: { date: 'ayer' } })).toBe('');
    expect(rules.ticketsDay({ session: { date: '' } })).toBe('');
  });
});
