import { describe, it, expect } from 'vitest';
import { WIDTH } from './restaurantPrinting';
import * as reports from './restaurantCloseReports';

const data = {
  company: { name: 'Mi Cafe', rtn: '0801' },
  close: { id: 0, state: 'OPEN', date: '2026-12-12', registerId: 1, cashierName: 'Admin' },
  figures: {
    tickets: { paidCount: 2, paid: 650, invoicedCount: 1, invoiced: 100, voidCount: 1, void: 93 }, invoices: { count: 1, voidedCount: 0, total: 50 },
    methods: [{ id: 1, description: 'Efectivo', isCash: true, total: 600 }, { id: 2, description: 'Tarjeta', isCash: false, total: 200 }], sales: 800, cashSales: 600,
    tips: { methods: [{ id: 1, description: 'Efectivo', isCash: true, count: 2, total: 40 }, { id: 2, description: 'Tarjeta', isCash: false, count: 1, total: 20 }], total: 60, cash: 40 },
    payouts: { count: 1, total: 15, cash: 15 }, movements: { entries: 10, exits: 5, count: 2 }, openOrders: 0
  },
  tickets: [
    { number: 'TKT-15', time: '12:10', state: 'PAID', total: 160, tip: 0, waiter: 'Ana', invoiced: false, methods: [{ name: 'Efectivo', total: 160 }] },
    { number: 'TKT-16', time: '12:16', state: 'VOID', total: 93, tip: 0, waiter: 'Ana', invoiced: false, methods: [] },
    { number: 'TKT-17', time: '12:30', state: 'INVOICED', total: 100, tip: 0, waiter: 'Luis', invoiced: true, methods: [{ name: 'Tarjeta', total: 100 }] }
  ],
  invoices: [{ number: 'FAC-9', total: 50, voided: false }],
  tips: [
    { waiter: 'Ana', method: 'Efectivo', isCash: true, state: 'PENDING', count: 2, total: 40 },
    { waiter: 'Luis', method: 'Tarjeta', isCash: false, state: 'PAID', count: 1, total: 20 }
  ],
  payouts: [{ waiter: 'Luis', method: 'Efectivo', isCash: true, total: 15 }]
};
const cash = { initialValue: 100, counted: 730, expected: 730, difference: 0 };
const texts = (lines) => lines.map((l) => l.text);

describe('reportes de cierre para la impresora de tickets', () => {
  it('ninguna línea pasa del ancho del papel', () => {
    for (const kind of reports.REPORT_KINDS) {
      for (const l of reports.buildReportLines(kind, data, cash)) expect(l.text.length).toBeLessThanOrEqual(WIDTH);
    }
  });

  it('resumido: ventas, formas de pago, propinas y el efectivo con la diferencia', () => {
    const t = texts(reports.summaryLines(data, cash)).join('\n');
    expect(t).toMatch(/CIERRE RESUMIDO/);
    expect(t).toMatch(/Tickets cobrados \(2\)\s+650\.00/);
    expect(t).toMatch(/TOTAL VENTAS\s+800\.00/);
    expect(t).toMatch(/Anulados \(1\) no suman\s+93\.00/);
    expect(t).toMatch(/Efectivo \(efectivo\)\s+600\.00/);
    expect(t).toMatch(/Propinas recibidas\s+60\.00/);
    expect(t).toMatch(/ESPERADO\s+730\.00/);
    expect(t).toMatch(/DIFERENCIA\s+0\.00/);
    expect(t).toMatch(/Dia abierto/);
    expect(t).toMatch(/Firma del cajero/);
  });

  it('detallado: cada ticket con su mesero y pago, los anulados entre paréntesis y las facturas directas', () => {
    const t = texts(reports.detailLines(data, cash)).join('\n');
    expect(t).toMatch(/TKT-15 12:10\s+160\.00/);
    expect(t).toMatch(/TKT-16 12:16 ANULADO\s+\(93\.00\)/);
    expect(t).toMatch(/TKT-17 12:30 \(fact\.\)\s+100\.00/);
    expect(t).toMatch(/Luis \/ Tarjeta 100\.00/);
    expect(t).toMatch(/FACTURAS DIRECTAS/);
    expect(t).toMatch(/FAC-9\s+50\.00/);
    expect(t).toMatch(/TOTAL VENTAS\s+800\.00/);
  });

  it('por forma de pago: ventas y propinas por método con su total', () => {
    const t = texts(reports.methodsLines(data, cash)).join('\n');
    expect(t).toMatch(/POR FORMA DE PAGO/);
    expect(t).toMatch(/Tarjeta\s+200\.00/);
    expect(t).toMatch(/TOTAL VENTAS\s+800\.00/);
    expect(t).toMatch(/Efectivo \(2\) efectivo\s+40\.00/);
    expect(t).toMatch(/TOTAL PROPINAS\s+60\.00/);
  });

  it('propinas: por mesero y método, pendientes y pagos del día', () => {
    const t = texts(reports.tipsLines(data)).join('\n');
    expect(t).toMatch(/Ana\s+40\.00/);
    expect(t).toMatch(/Efectivo pendiente \(2\)\s+40\.00/);
    expect(t).toMatch(/Tarjeta pagada \(1\)\s+20\.00/);
    expect(t).toMatch(/Total propinas\s+60\.00/);
    expect(t).toMatch(/Pendientes de pago\s+40\.00/);
    expect(t).toMatch(/Luis - Efectivo \(efectivo\)\s+15\.00/);
    expect(t).toMatch(/Total pagado\s+15\.00/);
  });

  it('sin movimientos dice "Sin ..." y no falla con datos vacíos', () => {
    const empty = { company: {}, close: { id: 0 }, figures: {}, tickets: [], invoices: [], tips: [], payouts: [] };
    expect(texts(reports.detailLines(empty, {})).join('\n')).toMatch(/Sin tickets/);
    expect(texts(reports.tipsLines(empty)).join('\n')).toMatch(/Sin propinas/);
    expect(texts(reports.tipsLines(empty)).join('\n')).toMatch(/Sin pagos/);
    expect(texts(reports.methodsLines(empty, {})).join('\n')).toMatch(/Sin ventas/);
    expect(() => reports.buildReportLines('summary', { figures: null }, undefined)).not.toThrow();
  });

  it('una resta en 0 se imprime 0.00 y no -0.00', () => {
    const none = { ...data, figures: { ...data.figures, payouts: { count: 0, total: 0, cash: 0 }, movements: { entries: 0, exits: 0, count: 0 } } };
    const t = texts(reports.summaryLines(none, cash)).join('\n');
    expect(t).toMatch(/Propinas pagadas\s+0\.00/);
    expect(t).toMatch(/Salidas de efectivo\s+0\.00/);
    expect(t).not.toMatch(/-0\.00/);
    expect(texts(reports.summaryLines(data, cash)).join('\n')).toMatch(/Propinas pagadas\s+-15\.00/);
  });

  it('un cierre guardado trae su efectivo; el día abierto usa el que se digita', () => {
    const closed = { ...data, close: { id: 3, state: 'CLOSED', initialValue: 50, counted: 90, expected: 100, difference: -10 } };
    expect(reports.normalizeCash(undefined, closed)).toEqual({ initialValue: 50, counted: 90, expected: 100, difference: -10 });
    expect(reports.normalizeCash({ initialValue: '5', counted: 7 }, data)).toEqual({ initialValue: 5, counted: 7, expected: 0, difference: 0 });
    expect(texts(reports.buildReportLines('summary', closed)).join('\n')).toMatch(/Cierre No\. 3/);
    expect(texts(reports.buildReportLines('summary', { ...closed, close: { ...closed.close, state: 'VOID' } })).join('\n')).toMatch(/\(ANULADO\)/);
  });

  it('el reporte se pide por cierre o por la sesión del día', () => {
    expect(reports.reportUrlParams({ closeId: 4, sessionId: 9 })).toEqual({ closeId: 4 });
    expect(reports.reportUrlParams({ closeId: 0, sessionId: 9 })).toEqual({ sessionId: 9 });
    expect(reports.reportTitleKey('tips')).toBe('page.restaurant.close.report.tips');
    expect(reports.totalsAgree(data)).toBe(true);
    expect(reports.totalsAgree({ figures: { methods: [{ total: 1 }], sales: 2 } })).toBe(false);
  });
});
