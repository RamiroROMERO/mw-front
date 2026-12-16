// Reglas de los Reportes de Gerencia de Hospital (SPEC v2-194-sr): las mismas del back (`validateManagementReportQuery`). El back decide siempre; esto evita llamarlo con datos inválidos.
export const TYPES = ['kpis', 'occupancy', 'stay', 'revenue', 'insurers', 'attendance', 'appointments', 'returns', 'operational'];
// SPEC v2-195-sr: Ingresos y Atenciones agrupan; cada uno con sus opciones (la primera es la predeterminada).
export const GROUPS_BY_TYPE = { revenue: ['area', 'doctor', 'specialty'], attendance: ['month', 'specialty', 'doctor'] };
export const GROUPS = ['month', 'area', 'doctor', 'specialty'];
export const groupsFor = (type) => GROUPS_BY_TYPE[type] || [];
export const defaultGroup = (type) => groupsFor(type)[0] || '';
export const MAX_RANGE_DAYS = 366;

const toUtc = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? '').trim());
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const time = Date.UTC(y, m - 1, d);
  const check = new Date(time);
  return check.getUTCFullYear() === y && check.getUTCMonth() === m - 1 && check.getUTCDate() === d ? time : null;
};

// Devuelve la clave de traducción del primer problema o '' si la consulta es válida. Sin fechas futuras: un reporte de gestión mira lo ya ocurrido.
export const validateRange = ({ dateStart, dateEnd }, today = '') => {
  const start = toUtc(dateStart);
  const end = toUtc(dateEnd);
  if (start === null || end === null) return 'page.managementReport.msg.dateRequired';
  if (start > end) return 'page.managementReport.msg.rangeInverted';
  if ((end - start) / 86400000 > MAX_RANGE_DAYS) return 'page.managementReport.msg.rangeTooLarge';
  const limit = toUtc(today);
  if (limit !== null && end > limit) return 'page.managementReport.msg.dateFuture';
  return '';
};

// Parámetros del GET (en `params`, no en la URL: `GETPdf` los agrega) para ver, imprimir (`pdf`) o exportar (`xlsx`). `groupBy` solo aplica a Ingresos y Atenciones, cada uno con sus opciones.
export const buildRequest = ({ type, dateStart, dateEnd, groupBy = '' }, format = 'json') => {
  if (!TYPES.includes(type)) throw new Error(`Tipo de reporte inválido: ${type}`);
  const params = { dateStart, dateEnd };
  const groups = groupsFor(type);
  if (groups.length) params.groupBy = groups.includes(groupBy) ? groupBy : groups[0];
  if (format !== 'json') params.format = format;
  return { url: `hospital/reports/managementReports/${type}`, params };
};

// Columnas de cada tipo (mismas del back, `managementReportDefinitions`): `unit` solo en indicadores, donde cada fila tiene su formato.
export const COLUMNS = {
  kpis: [
    { key: 'indicator', label: 'page.managementReport.col.indicator' },
    { key: 'unit', label: 'page.managementReport.col.unit' },
    { key: 'current', label: 'page.managementReport.col.current', type: 'number' },
    { key: 'previous', label: 'page.managementReport.col.previous', type: 'number' },
    { key: 'change', label: 'page.managementReport.col.change', type: 'percent' }
  ],
  occupancy: [
    { key: 'roomName', label: 'page.managementReport.col.room' },
    { key: 'occupiedDays', label: 'page.managementReport.col.occupiedDays', type: 'integer' },
    { key: 'availableDays', label: 'page.managementReport.col.availableDays', type: 'integer' },
    { key: 'discharges', label: 'page.managementReport.col.discharges', type: 'integer' },
    { key: 'occupancyPercent', label: 'page.managementReport.col.occupancy', type: 'percent' }
  ],
  stay: [
    { key: 'dateOut', label: 'page.managementReport.col.dateOut', type: 'date' },
    { key: 'dateIn', label: 'page.managementReport.col.dateIn', type: 'date' },
    { key: 'eventId', label: 'page.managementReport.col.event', type: 'integer' },
    { key: 'patientName', label: 'page.managementReport.col.patient' },
    { key: 'roomName', label: 'page.managementReport.col.room' },
    { key: 'days', label: 'page.managementReport.col.days', type: 'integer' }
  ],
  revenue: [
    { key: 'label', label: 'page.managementReport.col.concept' },
    { key: 'events', label: 'page.managementReport.col.events', type: 'integer' },
    { key: 'billed', label: 'page.managementReport.col.billed', type: 'number' },
    { key: 'lineFees', label: 'page.managementReport.col.lineFees', type: 'number' },
    { key: 'receiptFees', label: 'page.managementReport.col.receiptFees', type: 'number' },
    { key: 'sharePercent', label: 'page.managementReport.col.share', type: 'percent' }
  ],
  insurers: [
    { key: 'insuranceName', label: 'page.managementReport.col.insurer' },
    { key: 'invoices', label: 'page.managementReport.col.invoices', type: 'integer' },
    { key: 'billed', label: 'page.managementReport.col.billedInvoices', type: 'number' },
    { key: 'insurerPart', label: 'page.managementReport.col.insurerPart', type: 'number' },
    { key: 'copay', label: 'page.managementReport.col.copay', type: 'number' },
    { key: 'outstanding', label: 'page.managementReport.col.outstanding', type: 'number' },
    { key: 'current', label: 'page.managementReport.col.currentAge', type: 'number' },
    { key: 'd1to30', label: 'page.managementReport.col.d1to30', type: 'number' },
    { key: 'd31to60', label: 'page.managementReport.col.d31to60', type: 'number' },
    { key: 'd61to90', label: 'page.managementReport.col.d61to90', type: 'number' },
    { key: 'over90', label: 'page.managementReport.col.over90', type: 'number' }
  ],
  attendance: [
    { key: 'label', label: 'page.managementReport.col.group' },
    { key: 'events', label: 'page.managementReport.col.events', type: 'integer' },
    { key: 'consultations', label: 'page.managementReport.col.consultations', type: 'integer' },
    { key: 'hospitalizations', label: 'page.managementReport.col.hospitalizations', type: 'integer' },
    { key: 'patients', label: 'page.managementReport.col.patients', type: 'integer' },
    { key: 'newPatients', label: 'page.managementReport.col.newPatients', type: 'integer' },
    { key: 'returningPatients', label: 'page.managementReport.col.returningPatients', type: 'integer' }
  ],
  appointments: [
    { key: 'doctorName', label: 'page.managementReport.col.doctor' },
    { key: 'scheduled', label: 'page.managementReport.col.scheduled', type: 'integer' },
    { key: 'cancelled', label: 'page.managementReport.col.cancelled', type: 'integer' },
    { key: 'total', label: 'page.managementReport.col.total', type: 'integer' },
    { key: 'cancelPercent', label: 'page.managementReport.col.cancelPercent', type: 'percent' },
    { key: 'attended', label: 'page.managementReport.col.attended', type: 'integer' },
    { key: 'unattended', label: 'page.managementReport.col.unattended', type: 'integer' }
  ],
  returns: [
    { key: 'kind', label: 'page.managementReport.col.kind' },
    { key: 'patientName', label: 'page.managementReport.col.patient' },
    { key: 'previousDate', label: 'page.managementReport.col.previousDate', type: 'date' },
    { key: 'returnDate', label: 'page.managementReport.col.returnDate', type: 'date' },
    { key: 'days', label: 'page.managementReport.col.days', type: 'integer' },
    { key: 'eventId', label: 'page.managementReport.col.event', type: 'integer' }
  ],
  operational: [
    { key: 'alert', label: 'page.managementReport.col.alert' },
    { key: 'eventId', label: 'page.managementReport.col.event', type: 'integer' },
    { key: 'date', label: 'page.managementReport.col.date', type: 'date' },
    { key: 'patientName', label: 'page.managementReport.col.patient' },
    { key: 'doctorName', label: 'page.managementReport.col.doctor' },
    { key: 'days', label: 'page.managementReport.col.daysOpen', type: 'integer' }
  ]
};

// Texto de una celda: dos decimales con miles para dinero, entero sin decimales, porcentaje con el signo y vacío si no hay valor (variación sin período anterior).
export const formatCell = (value, type, format = (n) => String(n)) => {
  if (value === null || value === undefined || value === '') return '';
  if (type === 'integer') return format(Number(value), 0);
  if (type === 'number') return format(Number(value), 2);
  if (type === 'percent') return `${format(Number(value), 2)} %`;
  return String(value);
};

// En Indicadores la unidad decide el formato de la fila: conteos (eventos y egresos) enteros, % con porcentaje y el resto con dos decimales.
export const kpiType = (unit) => {
  const text = String(unit || '').trim();
  if (text === '%') return 'percent';
  if (text === 'eventos' || text === 'egresos') return 'integer';
  return 'number';
};
