// Flujo de Caja Proyectado (SPEC v2-210-sr): reglas puras de la pantalla. El back calcula todo; aquí solo se valida y se normaliza.
export const BASE_PATH = 'accounting/process/cashFlowProjection';
export const SOURCES = ['BANK', 'CXC', 'CXP', 'LOAN', 'RECURRING', 'PAYROLL', 'RETENTION', 'CONTRACT', 'ADJUSTMENT'];
export const DIRECTIONS = [{ id: 'IN', name: 'page.cashFlowProjection.direction.IN' }, { id: 'OUT', name: 'page.cashFlowProjection.direction.OUT' }];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const isDate = (text) => {
  if (!DATE_RE.test(String(text || ''))) return false;
  const [y, m, d] = text.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
};
export const isMonday = (text) => isDate(text) && new Date(`${text}T00:00:00Z`).getUTCDay() === 1;

export const EMPTY_ADJUSTMENT = { id: 0, weekStart: '', direction: 'OUT', amount: '', description: '' };

export const validateAdjustment = (form) => {
  const errors = {};
  if (!isMonday(form.weekStart)) errors.weekStart = 'page.cashFlowProjection.error.week';
  if (!DIRECTIONS.some((d) => d.id === form.direction)) errors.direction = 'page.cashFlowProjection.error.direction';
  const raw = String(form.amount ?? '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(raw) || Number(raw) <= 0 || Number(raw) > 999999999999) errors.amount = 'page.cashFlowProjection.error.amount';
  const description = String(form.description || '').trim();
  if (description.length < 3 || description.length > 120) errors.description = 'page.cashFlowProjection.error.description';
  return errors;
};
export const buildAdjustmentPayload = (form) => ({ weekStart: form.weekStart, direction: form.direction, amount: Number(String(form.amount).trim()), description: String(form.description).trim() });

export const normalizeProjection = (resp) => {
  const data = resp?.data || {};
  return {
    date: data.date || '',
    banks: Array.isArray(data.banks) ? data.banks : [],
    weeks: Array.isArray(data.weeks) ? data.weeks : [],
    summary: Array.isArray(data.summary) ? data.summary : [],
    sources: Array.isArray(data.sources) ? data.sources : [],
    firstNegativeWeek: data.firstNegativeWeek ?? null,
    bankTotal: Number(data.bankTotal) || 0,
    laterNet: Number(data.laterNet) || 0,
    warnings: Array.isArray(data.warnings) ? data.warnings : [],
  };
};
export const normalizeRows = (resp) => (Array.isArray(resp?.data?.rows) ? resp.data.rows : []);
export const normalizeList = (resp) => (Array.isArray(resp?.data) ? resp.data : []);

// Columna 1..13 = semana, 14 = "Posterior" (el índice 13 del arreglo de cada origen).
export const weekParam = (columnIndex) => (columnIndex >= 13 ? 'later' : String(columnIndex + 1));
export const isNegative = (value) => Number(value) < 0;
export const sourceTotalClass = (value) => (isNegative(value) ? 'text-danger' : '');
