import { describe, expect, test } from 'vitest';
import { REPORT_TYPES, buildReportRequest, isOverrun, normalizeReport, validateReport, DATE_FIELDS, isDateColumn, phaseBadgeColor, isPhaseColumn, REPORT_TYPES as ALL_TYPES } from './projectReportRules';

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

describe('WIP por rubro (SPEC v2-188-sr)', () => {
  test('no pide proyecto ni rango, admite fecha de corte "Al" y trae rubro, presupuesto, costo, % y disponible', () => {
    const def = REPORT_TYPES.find((t) => t.id === 'wipRubros');
    expect(def).toMatchObject({ needsProject: false, dates: false, cutoff: true });
    expect(def.columns.map((c) => c.field)).toEqual(['name', 'rubro', 'budget', 'executed', 'percent', 'available']);
    expect(validateReport('wipRubros', {})).toEqual({});
    expect(validateReport('wipRubros', { dateEnd: '2026-02-30' }).dateEnd).toMatch(/date/);
    expect(buildReportRequest('wipRubros', { dateEnd: '2026-11-30' }, 'xlsx')).toMatchObject({ url: 'projects/reports/projectReports/wipRubros', params: { dateEnd: '2026-11-30', format: 'xlsx' }, fileName: 'WIP por Rubro.xlsx' });
    expect(buildReportRequest('wipRubros', { projectId: 4 }).params).toEqual({});
  });
});

// Fechas de las tablas del reporte con el formato de la empresa.
describe('columnas de fecha', () => {
  test('se reconocen las columnas de fecha y no las de números o texto', () => {
    expect(DATE_FIELDS).toEqual(['date', 'startDate', 'closeDate', 'plannedDate']);
    expect(isDateColumn({ field: 'date' })).toBe(true);
    expect(isDateColumn({ field: 'closeDate' })).toBe(true);
    expect(isDateColumn({ field: 'budget', number: true })).toBe(false);
    expect(isDateColumn({ field: 'name' })).toBe(false);
    expect(isDateColumn(undefined)).toBe(false);
  });
  test('cada columna de fecha de los reportes está en la lista (ninguna fecha queda sin formato)', () => {
    const fields = ALL_TYPES.flatMap((r) => r.columns || []).map((c) => c.field).filter((f) => /date/i.test(f));
    fields.forEach((f) => expect(DATE_FIELDS).toContain(f));
  });
});

// Fase como badge de color en las tablas del reporte (el back la entrega como texto).
describe('badge de la fase', () => {
  test('cada fase de proyecto y de estimación tiene el color de su badge, sin importar mayúsculas ni espacios', () => {
    expect(phaseBadgeColor('Abierto')).toBe('info');
    expect(phaseBadgeColor('En ejecución')).toBe('success');
    expect(phaseBadgeColor(' en ejecución ')).toBe(phaseBadgeColor('En ejecución'));
    ['Abierto', 'En ejecución', 'Suspendido', 'Cerrado', 'Anulado', 'Borrador', 'Aprobada', 'Facturada', 'Anulada'].forEach((label) => expect(phaseBadgeColor(label)).toBeTruthy());
    expect(phaseBadgeColor('Borrador')).toBe('warning');
    expect(phaseBadgeColor('Anulada')).toBe('danger');
  });
  test('un texto desconocido o vacío no lleva badge y solo la columna phase se pinta', () => {
    expect(phaseBadgeColor('Otra cosa')).toBeNull();
    expect(phaseBadgeColor('')).toBeNull();
    expect(phaseBadgeColor(null)).toBeNull();
    expect(isPhaseColumn({ field: 'phase' })).toBe(true);
    expect(isPhaseColumn({ field: 'status' })).toBe(false);
  });
});

// Listado de proyectos: la fecha de inicio es la primera columna.
describe('orden de columnas del listado', () => {
  test('la fecha de inicio va primero y no se pierde ninguna columna', () => {
    const list = ALL_TYPES.find((r) => r.id === 'list');
    expect(list.columns[0].field).toBe('startDate');
    expect(list.columns.map((c) => c.field).sort()).toEqual(['available', 'budget', 'committed', 'executed', 'name', 'phase', 'responsible', 'startDate']);
  });
});
