// Reglas de la pantalla Bitácora de Correos (SPEC v2-226-sr): las mismas opciones que acepta el back (`modules/admin/emailLog/EmailLogService.js`).
export const BASE_PATH = 'admin/emailLog';
export const PAGE_SIZE = 50;

export const DOCUMENT_TYPES = {
  factura: 'page.emailLog.type.invoice',
  cotizacion: 'page.emailLog.type.quote',
  orden_compra_cliente: 'page.emailLog.type.salesOrder',
  orden_compra: 'page.emailLog.type.purchaseOrder'
};
export const RESULTS = { SENT: 'page.emailLog.result.sent', FAILED: 'page.emailLog.result.failed' };

const text = (value) => (value === undefined || value === null ? '' : String(value).trim());
const day = (value) => text(value).slice(0, 10);

// Error del rango de fechas (id de traducción) o cadena vacía.
export const validateRange = ({ dateStart, dateEnd }) => (day(dateStart) && day(dateEnd) && day(dateStart) > day(dateEnd) ? 'page.emailLog.error.range' : '');

// Parámetros de la consulta: solo los que tienen valor ('0' es "sin elegir" en las listas).
export const buildParams = ({ dateStart, dateEnd, documentType, result, to }, { offset = 0, limit = PAGE_SIZE } = {}) => {
  const params = { limit, offset };
  if (day(dateStart)) params.dateStart = day(dateStart);
  if (day(dateEnd)) params.dateEnd = day(dateEnd);
  if (DOCUMENT_TYPES[documentType]) params.documentType = documentType;
  if (RESULTS[result]) params.result = result;
  if (text(to)) params.to = text(to);
  return params;
};

const pad = (number) => String(number).padStart(2, '0');

// El back entrega el instante en ISO: se separa en el día y la hora de esta computadora.
export const localDayAndTime = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return { day: '', time: '' };
  return { day: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`, time: `${pad(date.getHours())}:${pad(date.getMinutes())}` };
};

export const normalizeLog = (body) => ({
  rows: Array.isArray(body?.data) ? body.data : [],
  totalRecords: Number(body?.pagination?.totalRecords) || 0
});
