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
    expect(normalizeEstimates(null)).toEqual({ summary: {}, rows: [] });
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
