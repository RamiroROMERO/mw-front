import { describe, expect, it } from 'vitest';
import { TYPES, GROUPS_BY_TYPE, groupsFor, defaultGroup, COLUMNS, validateRange, buildRequest, formatCell, kpiType } from './managementReportRules';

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
  it('groupBy solo viaja en Ingresos y Atenciones, y se corrige si es inválido para el tipo', () => {
    expect(buildRequest({ type: 'occupancy', dateStart: 'a', dateEnd: 'b', groupBy: 'doctor' }).params.groupBy).toBeUndefined();
    expect(buildRequest({ type: 'revenue', dateStart: 'a', dateEnd: 'b', groupBy: 'doctor' }).params.groupBy).toBe('doctor');
    expect(buildRequest({ type: 'revenue', dateStart: 'a', dateEnd: 'b', groupBy: 'zzz' }).params.groupBy).toBe('area');
    expect(buildRequest({ type: 'attendance', dateStart: 'a', dateEnd: 'b', groupBy: 'specialty' }).params.groupBy).toBe('specialty');
    expect(buildRequest({ type: 'attendance', dateStart: 'a', dateEnd: 'b', groupBy: 'area' }).params.groupBy).toBe('month');
    expect(buildRequest({ type: 'revenue', dateStart: 'a', dateEnd: 'b', groupBy: 'month' }).params.groupBy).toBe('area');
    ['appointments', 'returns', 'operational'].forEach((type) => expect(buildRequest({ type, dateStart: 'a', dateEnd: 'b', groupBy: 'doctor' }).params.groupBy).toBeUndefined());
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
    expect(TYPES).toEqual(['kpis', 'occupancy', 'stay', 'revenue', 'insurers', 'attendance', 'appointments', 'returns', 'operational']);
    expect(GROUPS_BY_TYPE).toEqual({ revenue: ['area', 'doctor', 'specialty'], attendance: ['month', 'specialty', 'doctor'] });
    expect(groupsFor('kpis')).toEqual([]);
    expect(defaultGroup('attendance')).toBe('month');
    expect(defaultGroup('revenue')).toBe('area');
    expect(defaultGroup('stay')).toBe('');
    const keys = Object.values(COLUMNS).flat().map((c) => c.key);
    expect(keys).toContain('cancelPercent');
    expect(COLUMNS.returns.filter((c) => c.type === 'date').map((c) => c.key)).toEqual(['previousDate', 'returnDate']);
    expect(COLUMNS.appointments.find((c) => c.key === 'cancelPercent').type).toBe('percent');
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
