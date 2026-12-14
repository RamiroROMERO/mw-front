import { describe, it, expect } from 'vitest';
import * as rules from './restaurantReportRules';

describe('restaurantReportRules', () => {
  const ok = { type: 'byProduct', dateStart: '2026-12-01', dateEnd: '2026-12-10' };
  it('un formulario completo es válido', () => expect(rules.validateReport(ok)).toEqual({}));
  it('exige tipo y fechas reales en orden y dentro de un año', () => {
    expect(rules.validateReport({ ...ok, type: '' })).toHaveProperty('type');
    expect(rules.validateReport({ ...ok, dateStart: '' })).toHaveProperty('dateStart');
    expect(rules.validateReport({ ...ok, dateEnd: '2026-02-30' })).toHaveProperty('dateEnd');
    expect(rules.validateReport({ ...ok, dateStart: '2026-12-11' })).toHaveProperty('dateEnd');
    expect(rules.validateReport({ ...ok, dateStart: '2024-01-01' })).toHaveProperty('dateEnd');
  });
  it('los parámetros van en params y el formato solo en pdf o xlsx', () => {
    expect(rules.buildRequest(ok)).toEqual({ url: 'restaurant/reports/restaurantReports/byProduct', params: { dateStart: '2026-12-01', dateEnd: '2026-12-10' } });
    expect(rules.buildRequest(ok, 'xlsx').params.format).toBe('xlsx');
    expect(rules.buildRequest(ok, 'pdf').url).not.toContain('?');
  });
  it('cada tipo tiene columnas y título, y la respuesta rara se normaliza', () => {
    rules.REPORT_TYPES.forEach((t) => { expect(t.columns.length).toBeGreaterThan(0); expect(rules.typeTitleId(t.type)).toContain(t.type); });
    expect(rules.normalizeReport(undefined)).toEqual({ rows: [], totals: {} });
    expect(rules.normalizeReport({ rows: [{ a: 1 }], totals: { total: 5 } }).rows).toHaveLength(1);
  });
  it('nombra el archivo según el formato', () => {
    expect(rules.fileName('Ventas', 'xlsx')).toBe('Ventas.xlsx');
    expect(rules.fileName('Ventas', 'pdf')).toBe('Ventas.pdf');
  });
});

describe('restaurantReportRules columnas con fecha', () => {
  it('solo day y lastVisit se muestran con el formato de la empresa', () => {
    expect(rules.isDateField('day')).toBe(true);
    expect(rules.isDateField('lastVisit')).toBe(true);
    expect(rules.isDateField('total')).toBe(false);
  });
  it('los tipos con fecha declaran esas columnas', () => {
    expect(rules.typeOf('byDay').columns.some((c) => rules.isDateField(c.field))).toBe(true);
    expect(rules.typeOf('topCustomers').columns.some((c) => rules.isDateField(c.field))).toBe(true);
  });
});
