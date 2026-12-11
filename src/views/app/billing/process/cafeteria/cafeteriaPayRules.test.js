import { describe, it, expect } from 'vitest';
import * as rules from './cafeteriaPayRules';

const settings = { allowTicket: true, ticketDocumentCode: 'TCK', allowInvoice: true, tipEnabled: true };
const methods = [{ id: 1, description: 'Contado', isDefault: true }, { id: 3, description: 'Transferencia', isDefault: false }];
const base = () => ({ hasSession: true, selectedCount: 2, mode: 'TICKET', settings, rows: rules.buildRows(methods, 130), total: 130, receivedValue: '', tip: { amount: '', methodId: 0 }, customerName: '', methods });

describe('cafeteriaPayRules modos', () => {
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

describe('cafeteriaPayRules validación', () => {
  it('un cobro válido en efectivo exacto', () => {
    expect(rules.validateCheckout(base())).toBeNull();
  });

  it('el orden de los errores', () => {
    expect(rules.validateCheckout({ ...base(), hasSession: false })).toBe('page.cafeteria.pay.error.session');
    expect(rules.validateCheckout({ ...base(), selectedCount: 0 })).toBe('page.cafeteria.pay.error.lines');
    expect(rules.validateCheckout({ ...base(), mode: '' })).toBe('page.cafeteria.pay.error.mode');
    expect(rules.validateCheckout({ ...base(), mode: 'INVOICE' })).toBe('page.cafeteria.pay.error.customerName');
    expect(rules.validateCheckout({ ...base(), mode: 'INVOICE', customerName: 'Ana' })).toBeNull();
  });

  it('las formas de pago deben sumar el total', () => {
    expect(rules.validateCheckout({ ...base(), rows: rules.buildRows(methods, 100) })).toBe('msg.required.input.totalPayMethod');
  });

  it('la propina exige método y que estén activas', () => {
    expect(rules.validateCheckout({ ...base(), tip: { amount: '5', methodId: 0 } })).toBe('page.cafeteria.pay.error.tipMethod');
    expect(rules.validateCheckout({ ...base(), settings: { ...settings, tipEnabled: false }, tip: { amount: '5', methodId: 1 } })).toBe('page.cafeteria.pay.error.tipDisabled');
    expect(rules.validateCheckout({ ...base(), tip: { amount: '1.234', methodId: 1 } })).toBe('page.cafeteria.pay.error.tip');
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

describe('cafeteriaPayRules cuerpo', () => {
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
    const { normalizeSettings } = await import('./cafeteriaPayRules');
    expect(normalizeSettings(undefined).invoiceDocumentCode).toBe('');
    expect(normalizeSettings({ invoiceDocumentCode: 'FAC' }).invoiceDocumentCode).toBe('FAC');
  });
});
