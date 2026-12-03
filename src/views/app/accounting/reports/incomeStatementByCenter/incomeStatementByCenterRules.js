import { isRealDate } from '../cxcShared/cxcReportsRules';

// Reglas del Estado de Resultado POR CENTRO DE COSTO (SPEC ERP-CRM-14, entrega E2), las mismas del back (`modules/accounting/incomeStatementByCenter`): ruta, validación de filtros y lectura segura de la
// respuesta. El back arma las columnas (un centro de la dimensión elegida cada una, más "Sin centro") y los valores; aquí solo se muestran, se imprimen y se exportan.
export const BASE_PATH = 'accounting/reports/incomeStatementByCenter';

// Id de traducción del primer problema del filtro, o vacío si está bien.
export const validateFilter = ({ dateStart, dateEnd, level, dimensionId }) => {
  if (!String(dateStart ?? '').trim() || !String(dateEnd ?? '').trim()) return 'page.incomeStatementByCenter.msg.rangeRequired';
  if (!isRealDate(dateStart) || !isRealDate(dateEnd)) return 'page.incomeStatementByCenter.msg.dateInvalid';
  if (dateStart > dateEnd) return 'page.incomeStatementByCenter.msg.rangeInverted';
  if (!(Number(level) > 0)) return 'page.incomeStatementByCenter.msg.levelRequired';
  if (!(Number(dimensionId) > 0)) return 'page.incomeStatementByCenter.msg.dimensionRequired';
  return '';
};

export const buildQuery = ({ dateStart, dateEnd, level, dimensionId }) => ({ dateStart, dateEnd, level: Number(level), dimensionId: Number(dimensionId) });

const zeroNotice = { count: 0, debit: 0, credit: 0, lines: 0 };
export const normalizeReport = (data) => ({
  dimension: data?.dimension || null,
  columns: Array.isArray(data?.columns) ? data.columns : [],
  rows: Array.isArray(data?.rows) ? data.rows : [],
  notices: { nonResultAccounts: { ...zeroNotice, ...(data?.notices?.nonResultAccounts || {}) } }
});

// Texto del encabezado de una columna: "código - nombre" (la de "Sin centro" no tiene código).
export const columnLabel = (column) => (column.code ? `${column.code} - ${column.name}` : column.name);

// Valor de una celda: vacío si no aplica (títulos), número formateado si aplica.
export const cellText = (value, format) => (value === null || value === undefined ? '' : format(value));

// ¿Hay algo que mostrar? (el reporte sin movimiento en la dimensión no trae columnas).
export const hasColumns = (report) => report.columns.length > 0;
