// Reglas puras de la pantalla Distribución de Gastos (SPEC v2-221-sr). El back vuelve a validar todo.
export const BASE_PATH = 'accounting/process/allocations';
export const BASES = ['PCT', 'STAT', 'SALES', 'EXPENSE'];
export const EMPTY_RULE = { name: '', description: '', dimensionId: '', sourceCenterId: '', basis: 'PCT', driverId: '', accounts: [], targets: [], priority: '10', autoPost: false, dayRun: '5', validFrom: '', validTo: '' };
export const EMPTY_DRIVER = { name: '', unit: '', dimensionId: '' };

const monthOf = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
export const lastClosedMonth = (now = new Date()) => monthOf(new Date(now.getFullYear(), now.getMonth() - 1, 1));
export const validatePeriod = (period, now = new Date()) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(period || ''))) return 'page.allocations.error.period';
  if (period > lastClosedMonth(now)) return 'page.allocations.error.periodOpen';
  return '';
};

const isNumber = (value, decimals) => new RegExp(`^\\d+(\\.\\d{1,${decimals}})?$`).test(String(value ?? '').trim());
export const percentTotal = (targets) => targets.reduce((sum, t) => sum + Math.round((Number(t.percent) || 0) * 10000), 0) / 10000;
const isDay = (value, max) => /^\d+$/.test(String(value)) && Number(value) >= 1 && Number(value) <= max;

export const validateRule = (form) => {
  const errors = {};
  if (!form.name.trim()) errors.name = 'page.allocations.error.name';
  if (!form.dimensionId) errors.dimensionId = 'page.allocations.error.dimension';
  if (form.basis === 'STAT' && !form.driverId) errors.driverId = 'page.allocations.error.driver';
  if (form.accounts.length === 0) errors.accounts = 'page.allocations.error.accounts';
  if (form.targets.length === 0) errors.targets = 'page.allocations.error.targets';
  else if (form.basis === 'PCT') {
    if (form.targets.some((t) => !isNumber(t.percent, 4) || Number(t.percent) <= 0)) errors.targets = 'page.allocations.error.percent';
    else if (percentTotal(form.targets) !== 100) errors.targets = 'page.allocations.error.percentTotal';
  }
  if (!isDay(form.priority, 999)) errors.priority = 'page.allocations.error.priority';
  if (!isDay(form.dayRun, 31)) errors.dayRun = 'page.allocations.error.dayRun';
  if (!form.validFrom) errors.validFrom = 'page.allocations.error.date';
  if (form.validTo && form.validFrom && form.validTo.slice(0, 7) < form.validFrom.slice(0, 7)) errors.validTo = 'page.allocations.error.validTo';
  return errors;
};

export const validateDriver = (form) => {
  const errors = {};
  if (!form.name.trim()) errors.name = 'page.allocations.error.name';
  if (!form.dimensionId) errors.dimensionId = 'page.allocations.error.dimension';
  return errors;
};

export const buildRulePayload = (form) => ({
  name: form.name.trim(),
  description: form.description.trim(),
  dimensionId: Number(form.dimensionId),
  sourceCenterId: Number(form.sourceCenterId) || 0,
  basis: form.basis,
  driverId: form.basis === 'STAT' ? Number(form.driverId) : 0,
  accounts: form.accounts,
  targets: form.targets.map((t) => ({ centerId: t.centerId, ...(form.basis === 'PCT' ? { percent: String(t.percent).trim() } : {}) })),
  priority: form.priority,
  autoPost: form.autoPost,
  dayRun: form.dayRun,
  validFrom: form.validFrom,
  validTo: form.validTo || ''
});

export const formFromRule = (rule) => ({
  id: rule.id,
  name: rule.name,
  description: rule.description || '',
  dimensionId: String(rule.dimensionId),
  sourceCenterId: rule.sourceCenterId ? String(rule.sourceCenterId) : '',
  basis: rule.basis,
  driverId: rule.driverId ? String(rule.driverId) : '',
  accounts: [...rule.accounts],
  targets: rule.targets.map((t) => ({ centerId: t.centerId, percent: rule.basis === 'PCT' ? String(t.percent) : '' })),
  priority: String(rule.priority),
  autoPost: !!rule.autoPost,
  dayRun: String(rule.dayRun),
  validFrom: rule.validFrom,
  validTo: rule.validTo || ''
});

// Marca o desmarca un centro destino conservando el porcentaje de los demás.
export const toggleTarget = (targets, centerId) => (targets.some((t) => t.centerId === centerId)
  ? targets.filter((t) => t.centerId !== centerId)
  : [...targets, { centerId, percent: '' }]);

export const invalidValues = (rows) => rows.some((r) => !isNumber(r.value === '' ? '0' : r.value, 4));

export const stateLabelId = (state) => ({
  ACTIVO: 'page.allocations.state.active', ANULADO: 'page.allocations.state.cancelled', PENDING: 'page.allocations.state.pending',
  POSTED: 'page.allocations.state.posted', VOIDED: 'page.allocations.state.voided', EMPTY: 'page.allocations.state.empty', ERROR: 'page.allocations.state.error'
}[state] || '');
export const stateColor = (state) => ({ ACTIVO: 'success', POSTED: 'success', PENDING: 'warning', ERROR: 'danger', ANULADO: 'secondary', VOIDED: 'secondary', EMPTY: 'light' }[state] || 'light');

// Gasto que llegó después de contabilizar: el saldo actual ya no coincide con lo repartido.
export const isStale = (item) => item.state === 'POSTED' && !item.error && Math.round(item.amount * 100) !== Math.round(item.posted * 100);
export const pendingItems = (items) => items.filter((item) => item.state === 'PENDING');
export const normalizeList = (resp) => (Array.isArray(resp?.data) ? resp.data : []);
export const normalizePreview = (resp) => (Array.isArray(resp?.data?.items) ? resp.data.items : []);
export const normalizeRun = (resp) => ({ posted: resp?.data?.posted || [], existing: resp?.data?.existing || [], skipped: resp?.data?.skipped || [], failed: resp?.data?.failed || [] });
