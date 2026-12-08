import { describe, expect, test } from 'vitest';
import { REPORT_TYPES, buildReportRequest, isOverrun, normalizeReport, validateReport } from './projectReportRules';

describe('validateReport', () => {
  test('el estado y los movimientos exigen proyecto; el listado no', () => {
    expect(validateReport('statement', {}).projectId).toBeTruthy();
    expect(validateReport('movements', { projectId: 0 }).projectId).toBeTruthy();
    expect(validateReport('list', {})).toEqual({});
    expect(validateReport('statement', { projectId: 4 })).toEqual({});
  });
  test('los movimientos aceptan rango opcional: fechas reales, en orden y de hasta 3660 días', () => {
    expect(validateReport('movements', { projectId: 4 })).toEqual({});
    expect(validateReport('movements', { projectId: 4, dateStart: '2026-02-30', dateEnd: '2026-03-01' }).dateStart).toBeTruthy();
    expect(validateReport('movements', { projectId: 4, dateStart: '2026-03-02', dateEnd: '2026-03-01' }).dateEnd).toMatch(/range/);
    expect(validateReport('movements', { projectId: 4, dateStart: '2010-01-01', dateEnd: '2026-03-01' }).dateEnd).toMatch(/tooLarge/);
    expect(validateReport('movements', { projectId: 4, dateStart: '2026-01-01' }).dateEnd).toBeTruthy();
  });
  test('el estado ignora las fechas', () => {
    expect(validateReport('statement', { projectId: 4, dateStart: 'x', dateEnd: 'y' })).toEqual({});
  });
});

describe('buildReportRequest', () => {
  test('parámetros en params, solo los del tipo, y formato solo en PDF o Excel', () => {
    expect(buildReportRequest('statement', { projectId: '4', dateStart: '2026-01-01', dateEnd: '2026-02-01' })).toEqual({ url: 'projects/reports/projectReports/statement', params: { projectId: 4 }, fileName: 'Estado del Proyecto.pdf' });
    expect(buildReportRequest('movements', { projectId: 4, dateStart: '2026-01-01', dateEnd: '2026-02-01' }, 'xlsx')).toEqual({
      url: 'projects/reports/projectReports/movements', params: { projectId: 4, dateStart: '2026-01-01', dateEnd: '2026-02-01', format: 'xlsx' }, fileName: 'Movimientos del Proyecto.xlsx'
    });
    expect(buildReportRequest('list', { projectId: 9 }, 'pdf').params).toEqual({ format: 'pdf' });
  });
});

describe('normalizeReport e isOverrun', () => {
  test('una respuesta rara da vacío', () => {
    expect(normalizeReport(null)).toEqual({ rows: [], totals: {} });
  });
  test('negativo es sobregiro', () => {
    expect(isOverrun(-0.01)).toBe(true);
    expect(isOverrun(0)).toBe(false);
  });
});

describe('WIP (parte E3c)', () => {
  test('no pide proyecto ni fechas y trae la columna de avance y de facturación de más o de menos', async () => {
    const { REPORT_TYPES, validateReport } = await import('./projectReportRules');
    const wip = REPORT_TYPES.find((t) => t.id === 'wip');
    expect(wip.needsProject).toBe(false);
    expect(wip.columns.map((c) => c.field)).toEqual(expect.arrayContaining(['percent', 'earned', 'overUnder', 'grossProfit']));
    expect(validateReport('wip', {})).toEqual({});
  });
});

describe('WIP con fecha de corte (SPEC v2-182-sr)', () => {
  test('la fecha de corte es opcional, se valida y viaja como dateEnd', () => {
    expect(validateReport('wip', { dateEnd: '' })).toEqual({});
    expect(validateReport('wip', { dateEnd: '2026-02-30' }).dateEnd).toMatch(/date/);
    expect(buildReportRequest('wip', { dateEnd: '2026-11-30' }).params).toEqual({ dateEnd: '2026-11-30' });
    expect(buildReportRequest('wip', {}).params).toEqual({});
    expect(buildReportRequest('statement', { projectId: 4, dateEnd: '2026-11-30' }).params).toEqual({ projectId: 4 });
  });
  test('muestra lo contabilizado y lo que falta ajustar', () => {
    expect(REPORT_TYPES.find((t) => t.id === 'wip').columns.map((c) => c.field)).toEqual(expect.arrayContaining(['booked', 'toAdjust']));
  });
});
