// Reglas de la pantalla Historial de Cambios (SPEC ERP-CRM-12), las mismas del back (`modules/admin/entityAudit/entityAuditRules.js`).
// El back decide qué se muestra y oculta los campos sensibles; aquí solo se valida la consulta y se ordena lo que llega.
export const PRIVILEGE_SCREEN = '20.01.012';
export const BASE_PATH = 'admin/audit';
export const PAGE_SIZE = 50;

const TABLE_RE = /^[a-z0-9_]{1,45}$/;
const ID_RE = /^[\w.-]{1,40}$/;
const KEY_RE = /^[a-z_]{1,40}$/;

const text = (value) => (value === undefined || value === null ? '' : String(value).trim());

export const isValidDate = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(value).slice(0, 10));
  if (!match) return false;
  const [, y, m, d] = match.map(Number);
  const check = new Date(Date.UTC(y, m - 1, d));
  return check.getUTCFullYear() === y && check.getUTCMonth() === m - 1 && check.getUTCDate() === d;
};

// Errores por campo (id de traducción); vacío si está bien. Fechas y campo clave son opcionales.
export const validateQuery = ({ table, id, keyField, dateStart, dateEnd }) => {
  const errors = {};
  if (!text(table)) errors.table = 'page.changeHistory.error.table.required';
  else if (!TABLE_RE.test(text(table))) errors.table = 'page.changeHistory.error.table.invalid';
  if (!text(id)) errors.id = 'page.changeHistory.error.id.required';
  else if (!ID_RE.test(text(id))) errors.id = 'page.changeHistory.error.id.invalid';
  if (text(keyField) && !KEY_RE.test(text(keyField))) errors.keyField = 'page.changeHistory.error.key.invalid';
  if (text(dateStart) && !isValidDate(dateStart)) errors.dateStart = 'page.changeHistory.error.date.invalid';
  if (text(dateEnd) && !isValidDate(dateEnd)) errors.dateEnd = 'page.changeHistory.error.date.invalid';
  if (!errors.dateStart && !errors.dateEnd && text(dateStart) && text(dateEnd) && text(dateStart).slice(0, 10) > text(dateEnd).slice(0, 10)) {
    errors.dateEnd = 'page.changeHistory.error.date.range';
  }
  return errors;
};

// Parámetros de la consulta: solo los que tienen valor.
export const buildParams = ({ table, id, keyField, dateStart, dateEnd }, { offset = 0, limit = PAGE_SIZE } = {}) => {
  const params = { table: text(table), id: text(id), limit, offset };
  if (text(keyField)) params.keyField = text(keyField);
  if (text(dateStart)) params.dateStart = text(dateStart).slice(0, 10);
  if (text(dateEnd)) params.dateEnd = text(dateEnd).slice(0, 10);
  return params;
};

export const ACTION_LABELS = { INSERT: 'page.changeHistory.action.insert', UPDATE: 'page.changeHistory.action.update', DELETE: 'page.changeHistory.action.delete' };
export const ACTION_CLASS = { INSERT: 'success', UPDATE: 'warning', DELETE: 'danger' };

export const actionKey = (action) => ACTION_LABELS[String(action || '').toUpperCase()] || null;
export const actionColor = (action) => ACTION_CLASS[String(action || '').toUpperCase()] || 'secondary';

// Valor de una celda del antes/después. `null` y vacío se distinguen: no existía (guion) frente a texto vacío.
export const formatValue = (value, { missing = '—', empty = '(vacío)' } = {}) => {
  if (value === undefined || value === null) return missing;
  if (typeof value === 'object') return JSON.stringify(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  const asText = String(value);
  return asText === '' ? empty : asText;
};

// Fecha del movimiento tal como llega ('2026-12-01T10:00:00.000Z' o '2026-12-01 10:00:00'): día y hora sin segundos.
export const formatDateTime = (value) => {
  const raw = text(value);
  const match = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/.exec(raw);
  return match ? `${match[1]} ${match[2]}` : raw;
};

// Respuesta segura del back: nunca revienta con un cuerpo vacío o raro.
export const normalizeHistory = (body) => {
  const data = Array.isArray(body?.data) ? body.data : [];
  const p = body?.pagination || {};
  return {
    rows: data.map((row) => ({
      id: row.id,
      date: row.date,
      action: row.action,
      userId: Number(row.userId) || 0,
      userName: row.userName || null,
      changes: Array.isArray(row.changes) ? row.changes : []
    })),
    totalRecords: Number(p.totalRecords) || 0,
    truncated: Boolean(p.truncated)
  };
};

export const normalizeTables = (body) => (Array.isArray(body?.data) ? body.data : [])
  .filter((t) => t && typeof t.name === 'string')
  .map((t) => ({ name: t.name, total: Number(t.total) || 0 }));

// ¿Quedan más movimientos por mostrar?
export const hasMore = (shown, totalRecords) => shown < totalRecords;
