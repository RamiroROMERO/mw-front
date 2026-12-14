import { describe, it, expect, vi } from 'vitest';
import * as p from './restaurantPrinting';

const comanda = {
  kind: 'SEND', ref: 'Mesa M1', customerName: 'Ana', waiterName: 'Carlos', at: '2026-12-10T14:05:00',
  stations: [
    { stationId: 1, name: 'Barra', copies: 2, lines: [{ qty: 2, name: 'Latte con leche', options: ['Soya', 'Grande'], note: 'sin azúcar' }] },
    { stationId: 0, name: '', copies: 1, lines: [{ qty: 1, name: 'Suelto', options: [], note: '' }] }
  ],
  labels: [{ name: 'Latte', options: ['Soya'], note: '' }, { name: 'Latte', options: ['Soya'], note: '' }]
};

describe('restaurantPrinting texto', () => {
  it('convierte a ASCII sin acentos', () => {
    expect(p.toAscii('Café piña ñandú 😀')).toBe('Cafe pina nandu ?');
  });
  it('parte por palabras sin pasarse del ancho y corta las palabras largas', () => {
    expect(p.wrap('uno dos tres cuatro', 9)).toEqual(['uno dos', 'tres', 'cuatro']);
    expect(p.wrap('abcdefghij', 4)).toEqual(['abcd', 'efgh', 'ij']);
    expect(p.wrap('', 10)).toEqual([]);
  });
  it('la comanda lleva estación, referencia, líneas con opciones y nota', () => {
    const lines = p.comandaLines(comanda, comanda.stations[0]);
    const text = lines.map((l) => l.text);
    expect(text[0]).toBe('BARRA');
    expect(text).toContain('Mesa M1');
    expect(text.some((t) => t.startsWith('2 x Latte con leche'))).toBe(true);
    expect(text.some((t) => t.includes('Soya, Grande'))).toBe(true);
    expect(text.some((t) => t.includes('NOTA: sin azucar'))).toBe(true);
    expect(lines.find((l) => l.text === 'Mesa M1').big).toBe(true);
  });
  it('una reimpresión se rotula y una estación sin nombre es COMANDA', () => {
    const lines = p.comandaLines({ ...comanda, kind: 'REPRINT' }, comanda.stations[1]);
    expect(lines[0].text).toBe('COMANDA');
    expect(lines.some((l) => l.text === '*** REIMPRESION ***')).toBe(true);
  });
  it('etiqueta de vaso', () => {
    expect(p.labelLines(comanda, comanda.labels[0]).map((l) => l.text)).toEqual(['Mesa M1', 'Latte', 'Soya']);
  });
});

describe('restaurantPrinting ESC/POS', () => {
  it('inicia, imprime el texto y termina con el corte', () => {
    const bytes = p.escposBytes([{ text: 'AB', center: true, bold: true, big: true }]);
    expect([...bytes.slice(0, 2)]).toEqual([0x1b, 0x40]);
    expect([...bytes].join(',')).toContain('27,97,1,27,69,1,29,33,17,65,66,10');
    expect([...bytes.slice(-4)]).toEqual([0x1d, 0x56, 0x42, 0x00]);
  });
  it('los trabajos: una impresión por copia de estación y las etiquetas si se piden', () => {
    const jobs = p.buildJobs(comanda);
    expect(jobs.map((j) => j.key)).toEqual(['station-1', 'station-1', 'default']);
    const withLabels = p.buildJobs(comanda, { withLabels: true });
    expect(withLabels.filter((j) => j.kind === 'label')).toHaveLength(2);
    expect(withLabels[3].key).toBe('labels');
  });
});

describe('restaurantPrinting registro y envío', () => {
  const memory = () => { const data = {}; return { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } }; };
  it('guarda y quita impresoras por estación', () => {
    const s = memory();
    p.savePrinter('station-1', { vendorId: 1, productId: 2, serialNumber: 'x', name: 'Epson' }, s);
    expect(p.readPrinters(s)['station-1']).toMatchObject({ vendorId: 1, name: 'Epson' });
    p.savePrinter('station-1', null, s);
    expect(p.readPrinters(s)).toEqual({});
    expect(p.readPrinters({ getItem: () => 'no-json' })).toEqual({});
  });
  it('una estación sin impresora usa la predeterminada del equipo', () => {
    const all = { default: { vendorId: 9 }, 'station-1': { vendorId: 1 } };
    expect(p.printerFor('station-1', all).vendorId).toBe(1);
    expect(p.printerFor('station-2', all).vendorId).toBe(9);
    expect(p.printerFor('labels', {})).toBeNull();
    expect(p.stationKey(3)).toBe('station-3');
    expect(p.stationKey(0)).toBe('default');
  });
  it('imprime por USB lo que tiene impresora y manda el resto, y lo que falla, al navegador', async () => {
    const send = vi.fn(async (saved) => { if (saved.vendorId === 2) throw new Error('printer.notFound'); });
    const browser = vi.fn();
    const jobs = [{ key: 'station-1', lines: [{ text: 'a' }] }, { key: 'station-2', lines: [{ text: 'b' }] }, { key: 'station-3', lines: [{ text: 'c' }] }];
    const printers = { 'station-1': { vendorId: 1 }, 'station-2': { vendorId: 2 } };
    const result = await p.printJobs(jobs, { printers, send, browser, usb: true });
    expect(result).toEqual({ sent: 1, fallback: 2, errors: ['printer.notFound'] });
    expect(browser).toHaveBeenCalledWith([jobs[1], jobs[2]]);
  });
  it('sin WebUSB todo va al navegador', async () => {
    const browser = vi.fn();
    const result = await p.printJobs([{ key: 'default', lines: [] }], { printers: { default: { vendorId: 1 } }, send: vi.fn(), browser, usb: false });
    expect(result.fallback).toBe(1);
    expect(browser).toHaveBeenCalledTimes(1);
  });
  it('sin trabajos pendientes no abre el navegador', async () => {
    const browser = vi.fn();
    await p.printJobs([{ key: 'default', lines: [] }], { printers: { default: { vendorId: 1 } }, send: vi.fn(async () => {}), browser, usb: true });
    expect(browser).not.toHaveBeenCalled();
  });
});

describe('recibo del ticket', () => {
  const receipt = {
    company: { name: 'Cafe Central', rtn: '0801-1', address1: 'Calle 1', phone: '2222-3333' }, number: 'TCK-12', date: '2026-12-10', waiterName: 'Luis', customerName: 'Ana', voided: false,
    lines: [{ qty: 2, name: 'Latte con leche de avena extra grande', options: ['Avena'], total: 115 }], subtotal: 100, discount: 0, tax: 15, total: 115, tip: 10,
    payments: [{ name: 'Efectivo', total: 125 }], change: 10
  };
  it('pair alinea el monto a la derecha en 42 columnas y recorta el texto largo', () => {
    expect(p.pair('Total', '115.00')).toHaveLength(42);
    expect(p.pair('Total', '115.00').endsWith('115.00')).toBe(true);
    expect(p.pair('x'.repeat(80), '1.00')).toHaveLength(42);
  });
  it('arma encabezado, líneas con opciones, totales, propina, pagos y vuelto sin pasarse del ancho', () => {
    const lines = p.receiptLines(receipt);
    const text = lines.map((l) => l.text).join('\n');
    expect(text).toContain('Cafe Central');
    expect(text).toContain('TCK-12');
    expect(text).toContain('Avena');
    expect(text).toMatch(/TOTAL\s+115\.00/);
    expect(text).toMatch(/Propina\s+10\.00/);
    expect(text).toMatch(/Vuelto\s+10\.00/);
    expect(text).toContain('no es una factura');
    expect(lines.every((l) => l.text.length <= 42)).toBe(true);
  });
  it('un ticket anulado lo dice con su motivo y sin descuento ni propina en cero', () => {
    const text = p.receiptLines({ ...receipt, voided: true, voidReason: 'error', tip: 0 }).map((l) => l.text).join('\n');
    expect(text).toContain('TICKET ANULADO');
    expect(text).toContain('Motivo: error');
    expect(text).not.toContain('Propina');
    expect(text).not.toContain('Descuento');
  });
  it('se imprime con la impresora propia de recibos, o la predeterminada', () => {
    expect(p.printerFor(p.RECEIPT_KEY, { default: { id: 1 } })).toEqual({ id: 1 });
    expect(p.printerFor(p.RECEIPT_KEY, { receipt: { id: 2 }, default: { id: 1 } })).toEqual({ id: 2 });
  });
});

describe('restaurantPrinting servicio', () => {
  it('la comanda de un domicilio o de un pedido para llevar lo anuncia antes de la referencia; la de mesa no', () => {
    const text = (serviceType) => p.comandaLines({ ...comanda, serviceType }, comanda.stations[0]).map((l) => l.text);
    expect(text('DELIVERY')).toContain('*** DOMICILIO ***');
    expect(text('TAKEOUT')).toContain('*** PARA LLEVAR ***');
    expect(text('TABLE').some((x) => x.startsWith('***') && x !== '*** REIMPRESION ***')).toBe(false);
    expect(text('DELIVERY').indexOf('*** DOMICILIO ***')).toBeLessThan(text('DELIVERY').indexOf('Mesa M1'));
  });
});
