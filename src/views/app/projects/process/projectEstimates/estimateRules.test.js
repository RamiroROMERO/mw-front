import { describe, expect, test } from 'vitest';
import {
  buildEstimatePayload, buildInvoicePayload, canAddEstimate, canApproveEstimate, canEditEstimate, canInvoiceEstimate, canVoidEstimate, invoiceOptionsPath, invoicePath, mapEstimateToForm,
  normalizeEstimates, normalizeInvoiceOptions, validateEstimate, validateInvoiceForm
} from './estimateRules';

const OPTS = { startDate: '2026-01-10', today: '2026-06-15' };

describe('validateEstimate', () => {
  test('fecha real, no futura y no anterior al inicio; avance mayor a 0 con máximo 2 decimales', () => {
    expect(validateEstimate({ date: '2026-03-01', grossAmount: '100' }, OPTS)).toEqual({});
    expect(validateEstimate({ date: '2026-02-30', grossAmount: '100' }, OPTS).date).toMatch(/error\.date$/);
    expect(validateEstimate({ date: '2026-07-01', grossAmount: '100' }, OPTS).date).toMatch(/dateFuture/);
    expect(validateEstimate({ date: '2026-01-09', grossAmount: '100' }, OPTS).date).toMatch(/dateBeforeStart/);
    ['', '0', '-5', '1.234', 'abc'].forEach((v) => expect(validateEstimate({ date: '2026-03-01', grossAmount: v }, OPTS).grossAmount).toBeTruthy());
  });
  test('la descripción no pasa de 200 caracteres', () => {
    expect(validateEstimate({ date: '2026-03-01', grossAmount: '1', description: 'x'.repeat(201) }, OPTS).description).toBeTruthy();
  });
});

describe('payload, mapeo y acciones', () => {
  test('el payload manda solo fecha, descripción y avance (nunca el cálculo)', () => {
    expect(buildEstimatePayload({ date: '2026-03-01', description: ' Avance   1 ', grossAmount: '100.5', netAmount: 9 })).toEqual({ date: '2026-03-01', description: 'Avance 1', grossAmount: 100.5 });
  });
  test('mapEstimateToForm', () => {
    expect(mapEstimateToForm({ id: 3, date: '2026-03-01T00:00:00', description: 'A', grossAmount: '100.50' })).toEqual({ id: 3, date: '2026-03-01', description: 'A', grossAmount: '100.5' });
  });
  test('qué se puede hacer según el estado', () => {
    expect([canEditEstimate('BORRADOR'), canEditEstimate('APROBADA')]).toEqual([true, false]);
    expect([canApproveEstimate('BORRADOR'), canApproveEstimate('FACTURADA')]).toEqual([true, false]);
    expect(['BORRADOR', 'APROBADA'].map(canVoidEstimate)).toEqual([true, true]);
    expect(['FACTURADA', 'ANULADA'].map(canVoidEstimate)).toEqual([false, false]);
  });
  test('solo un proyecto externo, vivo y guardado recibe estimaciones', () => {
    expect(canAddEstimate(2, 'EJECUCION', true)).toBe(true);
    expect(canAddEstimate(1, 'EJECUCION', true)).toBe(false);
    expect(canAddEstimate(2, 'CERRADO', true)).toBe(false);
    expect(canAddEstimate(2, 'ABIERTO', false)).toBe(false);
  });
  test('una respuesta rara se normaliza a vacío', () => {
    expect(normalizeEstimates(null)).toEqual({ hasItems: false, summary: {}, rows: [] });
  });
});

describe('facturar una estimación (parte E2)', () => {
  const OPTS = { estimateDate: '2026-03-01', today: '2026-06-15' };
  test('documento, producto servicio, área y fecha son obligatorios; la fecha real, no futura y no anterior a la estimación', () => {
    expect(validateInvoiceForm({ documentCode: 'FAC', productCode: 'SRV', areaId: 3, date: '2026-04-01' }, OPTS)).toEqual({});
    expect(Object.keys(validateInvoiceForm({}, OPTS))).toEqual(['documentCode', 'productCode', 'areaId', 'date']);
    expect(validateInvoiceForm({ documentCode: 'F', productCode: 'S', areaId: 1, date: '2026-07-01' }, OPTS).date).toMatch(/dateFuture/);
    expect(validateInvoiceForm({ documentCode: 'F', productCode: 'S', areaId: 1, date: '2026-02-01' }, OPTS).date).toMatch(/dateBefore/);
    expect(validateInvoiceForm({ documentCode: 'F', productCode: 'S', areaId: 1, date: '2026-02-30' }, OPTS).date).toMatch(/error\.date$/);
  });
  test('el payload manda solo lo del formulario y las rutas son las del back', () => {
    expect(buildInvoicePayload({ documentCode: ' FAC ', productCode: 'SRV', areaId: '3', date: '2026-04-01T00:00', net: 9 })).toEqual({ documentCode: 'FAC', productCode: 'SRV', areaId: 3, date: '2026-04-01' });
    expect(invoicePath(4, 8)).toBe('accounting/process/projects/4/estimates/8/invoice');
    expect(invoiceOptionsPath(4)).toBe('accounting/process/projects/4/estimates/invoiceOptions');
  });
  test('solo una aprobada y sin factura se factura', () => {
    expect(canInvoiceEstimate('APROBADA', 0)).toBe(true);
    expect(canInvoiceEstimate('APROBADA', 5)).toBe(false);
    expect(['BORRADOR', 'FACTURADA', 'ANULADA'].map((p) => canInvoiceEstimate(p, 0))).toEqual([false, false, false]);
  });
  test('las opciones se normalizan a { value, label } y una respuesta rara da listas vacías', () => {
    expect(normalizeInvoiceOptions({ documents: [{ code: 'FAC', name: 'Factura' }], areas: [{ id: '3', name: 'Servicios' }], services: [{ code: 'SRV', name: 'Servicio' }] }))
      .toEqual({ documents: [{ value: 'FAC', label: 'FAC - Factura' }], areas: [{ value: 3, label: 'Servicios' }], services: [{ value: 'SRV', label: 'SRV - Servicio' }] });
    expect(normalizeInvoiceOptions(null)).toEqual({ documents: [], areas: [], services: [] });
  });
});

describe('impresión de la estimación (parte E3b)', () => {
  test('pide el PDF de la estimación guardada por GET .../estimates/:id/print y muestra su número en el visor', async () => {
    const { estimatePrintOptions } = await import('./estimateRules');
    expect(estimatePrintOptions(4, { id: 11, number: 2 })).toEqual({ path: 'accounting/process/projects/4/estimates', id: 11, suffix: 'print', valueTitle: 2 });
    expect(estimatePrintOptions(4, {}).id).toBe(0);
  });
});

describe('renglones del contrato y avance por renglón', () => {
  test('importe de línea en centavos con mitades hacia arriba (igual que el back)', async () => {
    const r = await import('./estimateRules');
    expect(r.lineAmount(12.5, 80.33)).toBe(1004.13);
    expect(r.lineAmount(0.0001, 100)).toBe(0.01);
    expect(r.lineAmount(3, 0.01)).toBe(0.03);
    expect(r.lineAmount(2.5, 80.33)).toBe(200.83);
  });
  test('validateItems: obligatorios, cantidad hasta 4 decimales y precio hasta 2', async () => {
    const r = await import('./estimateRules');
    expect(r.validateItems([])._list).toBeTruthy();
    const ok = { description: 'Excavación', unit: 'm3', quantity: '10.5', unitPrice: '50' };
    expect(r.validateItems([ok])).toEqual({});
    expect(r.validateItems([{ ...ok, description: '' }])[0].description).toBeTruthy();
    expect(r.validateItems([{ ...ok, unit: '' }])[0].unit).toBeTruthy();
    expect(r.validateItems([{ ...ok, quantity: '0' }])[0].quantity).toBeTruthy();
    expect(r.validateItems([{ ...ok, quantity: '1.23456' }])[0].quantity).toBeTruthy();
    expect(r.validateItems([{ ...ok, unitPrice: '1.234' }])[0].unitPrice).toBeTruthy();
  });
  test('payload y total de renglones', async () => {
    const r = await import('./estimateRules');
    const rows = [{ description: ' A  B ', unit: 'u', quantity: '10', unitPrice: '50' }, { description: 'C', unit: 'u', quantity: '2.5', unitPrice: '80.33' }];
    expect(r.buildItemsPayload(rows).items[0]).toEqual({ description: 'A B', unit: 'u', quantity: 10, unitPrice: 50 });
    expect(r.itemsTotal(rows)).toBe(700.83);
  });
  test('los renglones se editan solo sin estimaciones vigentes en un externo vivo', async () => {
    const r = await import('./estimateRules');
    expect(r.canEditItems([], 2, 'EJECUCION')).toBe(true);
    expect(r.canEditItems([{ phase: 'ANULADA' }], 2, 'ABIERTO')).toBe(true);
    expect(r.canEditItems([{ phase: 'BORRADOR' }], 2, 'EJECUCION')).toBe(false);
    expect(r.canEditItems([], 1, 'EJECUCION')).toBe(false);
    expect(r.canEditItems([], 2, 'CERRADO')).toBe(false);
  });
  test('cantidades por renglón: no pasan de lo disponible (el borde pasa) y exige al menos una', async () => {
    const r = await import('./estimateRules');
    const items = [{ id: 1, available: 10, unitPrice: 100 }, { id: 2, available: 5, unitPrice: 20 }];
    expect(r.validateLineQuantities(items, { 1: '10' })).toEqual({});
    expect(r.validateLineQuantities(items, { 1: '10.0001' })[1]).toBeTruthy();
    expect(r.validateLineQuantities(items, { 2: '0' })[2]).toBeTruthy();
    expect(r.validateLineQuantities(items, {})._list).toBeTruthy();
    expect(r.buildLinesPayload(items, { 1: '2', 2: '' })).toEqual([{ itemId: 1, quantity: 2 }]);
    expect(r.linesTotal(items, { 1: '2.5', 2: '1' })).toBe(270);
    expect(r.availableQuantity({ quantity: 100, executedQuantity: 40 }, 15)).toBe(75);
    expect(r.quantitiesFromLines([{ itemId: 3, quantity: 2.5 }])).toEqual({ 3: '2.5' });
  });
  test('rutas de renglones y líneas', async () => {
    const r = await import('./estimateRules');
    expect(r.itemsPath(4)).toBe('accounting/process/projects/4/items');
    expect(r.estimateLinesPath(4, 9)).toBe('accounting/process/projects/4/estimates/9/lines');
  });
});
