import { PHASE_COLOR as PROJECT_PHASE_COLOR } from '../../process/projects/projectRules';
import { PHASE_COLOR as ESTIMATE_PHASE_COLOR } from '../../process/projectEstimates/estimateRules';
// Reportes de proyectos (SPEC v2-177-sr parte D). Mismas validaciones que el back (validateProjectReportQuery): un filtro inválido se marca y NO llama al back.
export const REPORTS_PATH = 'projects/reports/projectReports';
export const MAX_RANGE_DAYS = 3660;

export const REPORT_TYPES = Object.freeze([
  { id: 'statement', label: 'page.projectReports.type.statement', file: 'Estado del Proyecto', needsProject: true, dates: false,
    columns: [{ field: 'rubro', label: 'page.projectReports.col.rubro' }, { field: 'budget', label: 'page.projectReports.col.budget', number: true }, { field: 'committed', label: 'page.projectReports.col.committed', number: true },
      { field: 'executed', label: 'page.projectReports.col.executed', number: true }, { field: 'available', label: 'page.projectReports.col.available', number: true, signed: true }] },
  { id: 'movements', label: 'page.projectReports.type.movements', file: 'Movimientos del Proyecto', needsProject: true, dates: true,
    columns: [{ field: 'date', label: 'page.projectReports.col.date' }, { field: 'document', label: 'page.projectReports.col.document' }, { field: 'number', label: 'page.projectReports.col.number' },
      { field: 'description', label: 'page.projectReports.col.description' }, { field: 'rubro', label: 'page.projectReports.col.rubro' }, { field: 'total', label: 'page.projectReports.col.total', number: true }] },
  { id: 'list', label: 'page.projectReports.type.list', file: 'Listado de Proyectos', needsProject: false, dates: false,
    columns: [{ field: 'startDate', label: 'page.projectReports.col.startDate' }, { field: 'name', label: 'page.projectReports.col.project' }, { field: 'responsible', label: 'page.projectReports.col.responsible' },
      { field: 'phase', label: 'page.projectReports.col.phase' }, { field: 'budget', label: 'page.projectReports.col.budget', number: true }, { field: 'committed', label: 'page.projectReports.col.committed', number: true },
      { field: 'executed', label: 'page.projectReports.col.executed', number: true }, { field: 'available', label: 'page.projectReports.col.available', number: true, signed: true }] },
  { id: 'estimates', label: 'page.projectReports.type.estimates', file: 'Estimaciones del Proyecto', needsProject: true, dates: false,
    columns: [{ field: 'number', label: 'page.projectReports.col.number' }, { field: 'date', label: 'page.projectReports.col.date' }, { field: 'description', label: 'page.projectReports.col.description' }, { field: 'gross', label: 'page.projectReports.col.gross', number: true }, { field: 'tax', label: 'page.projectReports.col.tax', number: true }, { field: 'advance', label: 'page.projectReports.col.advance', number: true }, { field: 'retention', label: 'page.projectReports.col.retention', number: true }, { field: 'net', label: 'page.projectReports.col.net', number: true }, { field: 'phase', label: 'page.projectReports.col.phase' }] },
  { id: 'external', label: 'page.projectReports.type.external', file: 'Proyectos Externos', needsProject: false, dates: false,
    columns: [{ field: 'name', label: 'page.projectReports.col.project' }, { field: 'customer', label: 'page.projectReports.col.customer' }, { field: 'phase', label: 'page.projectReports.col.phase' }, { field: 'contract', label: 'page.projectReports.col.contract', number: true }, { field: 'billed', label: 'page.projectReports.col.billed', number: true }, { field: 'executed', label: 'page.projectReports.col.executed', number: true }, { field: 'margin', label: 'page.projectReports.col.margin', number: true, signed: true }, { field: 'advanceLeft', label: 'page.projectReports.col.advanceLeft', number: true }, { field: 'retentionHeld', label: 'page.projectReports.col.retentionHeld', number: true }] },
  { id: 'wip', label: 'page.projectReports.type.wip', file: 'Obra en Proceso (WIP)', needsProject: false, dates: false, cutoff: true,
    columns: [{ field: 'name', label: 'page.projectReports.col.project' }, { field: 'customer', label: 'page.projectReports.col.customer' }, { field: 'contract', label: 'page.projectReports.col.contract', number: true }, { field: 'budget', label: 'page.projectReports.col.budget', number: true }, { field: 'executed', label: 'page.projectReports.col.executed', number: true }, { field: 'percent', label: 'page.projectReports.col.percent', number: true }, { field: 'earned', label: 'page.projectReports.col.earned', number: true }, { field: 'billed', label: 'page.projectReports.col.billed', number: true }, { field: 'overUnder', label: 'page.projectReports.col.overUnder', number: true, signed: true }, { field: 'grossProfit', label: 'page.projectReports.col.grossProfit', number: true }, { field: 'booked', label: 'page.projectReports.col.booked', number: true, signed: true }, { field: 'toAdjust', label: 'page.projectReports.col.toAdjust', number: true, signed: true }] },
  { id: 'wipRubros', label: 'page.projectReports.type.wipRubros', file: 'WIP por Rubro', needsProject: false, dates: false, cutoff: true,
    columns: [{ field: 'name', label: 'page.projectReports.col.project' }, { field: 'rubro', label: 'page.projectReports.col.rubro' }, { field: 'budget', label: 'page.projectReports.col.budget', number: true }, { field: 'executed', label: 'page.projectReports.col.executed', number: true }, { field: 'percent', label: 'page.projectReports.col.percent', number: true }, { field: 'available', label: 'page.projectReports.col.available', number: true, signed: true }] },
  { id: 'retentions', label: 'page.projectReports.type.retentions', file: 'Retenciones de Garantia por Liberar', needsProject: false, dates: false,
    columns: [{ field: 'name', label: 'page.projectReports.col.project' }, { field: 'customer', label: 'page.projectReports.col.customer' }, { field: 'phase', label: 'page.projectReports.col.phase' }, { field: 'closeDate', label: 'page.projectReports.col.closeDate' }, { field: 'warrantyMonths', label: 'page.projectReports.col.warrantyMonths', number: true }, { field: 'plannedDate', label: 'page.projectReports.col.plannedDate' }, { field: 'daysLeft', label: 'page.projectReports.col.daysLeft', number: true, signed: true }, { field: 'status', label: 'page.projectReports.col.status' }, { field: 'held', label: 'page.projectReports.col.held', number: true }] }
]);

export const typeOf = (id) => REPORT_TYPES.find((t) => t.id === id) || REPORT_TYPES[0];

const text = (v) => String(v ?? '').trim();

export const isCalendarDate = (value) => {
  const t = text(value).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
  const [y, m, d] = t.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
};

const daysBetween = (a, b) => Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / 86400000);

// { campo: claveDeTraducción }; vacío = válido. Los movimientos aceptan rango opcional (si viene una fecha vienen las dos).
export const validateReport = (typeId, form = {}) => {
  const def = typeOf(typeId);
  const errors = {};
  if (def.needsProject && !(Number(form.projectId) > 0)) errors.projectId = 'page.projectReports.error.project';
  if (def.dates && (text(form.dateStart) !== '' || text(form.dateEnd) !== '')) {
    const start = text(form.dateStart).slice(0, 10);
    const end = text(form.dateEnd).slice(0, 10);
    if (!isCalendarDate(start)) errors.dateStart = 'page.projectReports.error.date';
    if (!isCalendarDate(end)) errors.dateEnd = 'page.projectReports.error.date';
    if (!errors.dateStart && !errors.dateEnd) {
      if (start > end) errors.dateEnd = 'page.projectReports.error.range';
      else if (daysBetween(start, end) > MAX_RANGE_DAYS) errors.dateEnd = 'page.projectReports.error.tooLarge';
    }
  }
  // WIP: fecha de corte opcional ("Al"); vacía = saldos a hoy.
  if (def.cutoff && text(form.dateEnd) !== '' && !isCalendarDate(text(form.dateEnd))) errors.dateEnd = 'page.projectReports.error.date';
  return errors;
};

// URL y parámetros (en `params`, nunca escritos en la URL: GETPdf agrega `?` + data).
export const buildReportRequest = (typeId, form = {}, format = 'json') => {
  const def = typeOf(typeId);
  const params = {};
  if (def.needsProject) params.projectId = Number(form.projectId);
  if (def.dates && text(form.dateStart) !== '' && text(form.dateEnd) !== '') { params.dateStart = text(form.dateStart).slice(0, 10); params.dateEnd = text(form.dateEnd).slice(0, 10); }
  if (def.cutoff && text(form.dateEnd) !== '') params.dateEnd = text(form.dateEnd).slice(0, 10);
  if (format === 'pdf' || format === 'xlsx') params.format = format;
  return { url: `${REPORTS_PATH}/${def.id}`, params, fileName: `${def.file}.${format === 'xlsx' ? 'xlsx' : 'pdf'}` };
};

export const normalizeReport = (data) => ({
  rows: Array.isArray(data?.rows) ? data.rows : [],
  totals: data?.totals && typeof data.totals === 'object' ? data.totals : {}
});

// Un disponible negativo es sobregiro: se avisa en la fila, no bloquea nada.
export const isOverrun = (value) => Number(value) < 0;

// Columnas de las tablas del reporte que son fechas (YYYY-MM-DD desde el back): en pantalla se muestran con el formato de fecha de la empresa. Los números y textos no se tocan.
export const DATE_FIELDS = ['date', 'startDate', 'closeDate', 'plannedDate'];
export const isDateColumn = (col) => Boolean(col) && DATE_FIELDS.includes(col.field);

// El back entrega la fase como texto (Abierto, En ejecución, Borrador...). Para pintarla con el mismo badge de color que el resto de las pantallas se traduce el texto a su color; un texto desconocido
// no lleva badge (se muestra tal cual). Cubre las fases de proyecto y las de estimación.
const PHASE_LABEL_COLOR = Object.freeze({
  abierto: PROJECT_PHASE_COLOR.ABIERTO, 'en ejecución': PROJECT_PHASE_COLOR.EJECUCION, suspendido: PROJECT_PHASE_COLOR.SUSPENDIDO, cerrado: PROJECT_PHASE_COLOR.CERRADO, anulado: PROJECT_PHASE_COLOR.ANULADO,
  borrador: ESTIMATE_PHASE_COLOR.BORRADOR, aprobada: ESTIMATE_PHASE_COLOR.APROBADA, facturada: ESTIMATE_PHASE_COLOR.FACTURADA, anulada: ESTIMATE_PHASE_COLOR.ANULADA
});
export const phaseBadgeColor = (label) => PHASE_LABEL_COLOR[String(label ?? '').trim().toLowerCase()] || null;
export const isPhaseColumn = (col) => Boolean(col) && col.field === 'phase';
