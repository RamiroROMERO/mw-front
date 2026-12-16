import { describe, expect, it } from 'vitest';
import { TYPES, GROUPS, COLUMNS, validateRange, buildRequest, formatCell, kpiType } from './managementReportRules';

describe('Reportes de Gerencia: validación del rango', () => {
  it('acepta un rango válido', () => {
    expect(validateRange({ dateStart: '2026-01-01', dateEnd: '2026-06-30' }, '2026-12-15')).toBe('');
  });
  it('exige las dos fechas reales', () => {
    expect(validateRange({ dateStart: '', dateEnd: '2026-06-30' })).toBe('page.managementReport.msg.dateRequired');
    expect(validateRange({ dateStart: '2026-02-30', dateEnd: '2026-03-01' })).toBe('page.managementReport.msg.dateRequired');
  });
  it('rechaza un rango invertido', () => {
    expect(validateRange({ dateStart: '2026-06-30', dateEnd: '2026-01-01' })).toBe('page.managementReport.msg.rangeInverted');
  });
  it('un solo día es válido y 366 días de diferencia también; 367 no', () => {
    expect(validateRange({ dateStart: '2026-05-05', dateEnd: '2026-05-05' })).toBe('');
    expect(validateRange({ dateStart: '2025-01-01', dateEnd: '2026-01-01' })).toBe('');
    expect(validateRange({ dateStart: '2025-01-01', dateEnd: '2026-01-03' })).toBe('page.managementReport.msg.rangeTooLarge');
  });
  it('no admite fecha final futura cuando se conoce hoy', () => {
    expect(validateRange({ dateStart: '2026-12-01', dateEnd: '2026-12-31' }, '2026-12-15')).toBe('page.managementReport.msg.dateFuture');
    expect(validateRange({ dateStart: '2026-12-01', dateEnd: '2026-12-15' }, '2026-12-15')).toBe('');
  });
});

describe('Reportes de Gerencia: petición', () => {
  it('arma la URL por tipo y manda los parámetros aparte', () => {
    const { url, params } = buildRequest({ type: 'kpis', dateStart: '2026-01-01', dateEnd: '2026-01-31' });
    expect(url).toBe('hospital/reports/managementReports/kpis');
    expect(params).toEqual({ dateStart: '2026-01-01', dateEnd: '2026-01-31' });
  });
  it('groupBy solo viaja en Ingresos y se corrige si es inválido', () => {
    expect(buildRequest({ type: 'occupancy', dateStart: 'a', dateEnd: 'b', groupBy: 'doctor' }).params.groupBy).toBeUndefined();
    expect(buildRequest({ type: 'revenue', dateStart: 'a', dateEnd: 'b', groupBy: 'doctor' }).params.groupBy).toBe('doctor');
    expect(buildRequest({ type: 'revenue', dateStart: 'a', dateEnd: 'b', groupBy: 'zzz' }).params.groupBy).toBe('area');
  });
  it('PDF y Excel agregan el formato; ver no', () => {
    expect(buildRequest({ type: 'stay', dateStart: 'a', dateEnd: 'b' }, 'pdf').params.format).toBe('pdf');
    expect(buildRequest({ type: 'stay', dateStart: 'a', dateEnd: 'b' }, 'xlsx').params.format).toBe('xlsx');
    expect(buildRequest({ type: 'stay', dateStart: 'a', dateEnd: 'b' }).params.format).toBeUndefined();
  });
  it('un tipo desconocido lanza', () => {
    expect(() => buildRequest({ type: 'x', dateStart: 'a', dateEnd: 'b' })).toThrow();
  });
});

describe('Reportes de Gerencia: columnas y formatos', () => {
  it('cada tipo tiene columnas', () => {
    TYPES.forEach((type) => expect(COLUMNS[type].length).toBeGreaterThan(0));
    expect(GROUPS).toEqual(['area', 'doctor', 'specialty']);
  });
  const fmt = (n, d) => n.toFixed(d);
  it('da formato a dinero, enteros y porcentajes y deja vacío lo ausente', () => {
    expect(formatCell(12.5, 'number', fmt)).toBe('12.50');
    expect(formatCell(7, 'integer', fmt)).toBe('7');
    expect(formatCell(30.18, 'percent', fmt)).toBe('30.18 %');
    expect(formatCell(null, 'percent', fmt)).toBe('');
    expect(formatCell('Texto', undefined, fmt)).toBe('Texto');
  });
  it('la unidad del indicador decide su formato', () => {
    expect(kpiType('%')).toBe('percent');
    expect(kpiType('eventos')).toBe('integer');
    expect(kpiType('egresos')).toBe('integer');
    expect(kpiType('L')).toBe('number');
    expect(kpiType('días')).toBe('number');
  });
});
