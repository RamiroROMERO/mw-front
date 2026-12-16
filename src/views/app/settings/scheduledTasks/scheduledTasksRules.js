// Reglas de la pantalla Tareas Programadas (SPEC v2-200-sr), las mismas de `modules/system/scheduler/schedulerRules.js` del back.
export const BASE_PATH = 'system/scheduler';
export const PRIVILEGE_SCREEN = '20.01.015';
export const PRIVILEGE_FORCE = '99.20.012';
export const PAGE_SIZE = 20;
export const STATE_COLORS = { OK: 'success', RUNNING: 'info', FAILED: 'danger', PENDING: 'secondary' };

const int = (value) => (typeof value === 'string' && value.trim() !== '' ? Number(value) : value);
const inRange = (value, min, max) => Number.isInteger(int(value)) && int(value) >= min && int(value) <= max;

export const validateSetting = (form, schedule) => {
  const errors = {};
  if (!inRange(form.runHour, 0, 23)) errors.runHour = 'page.scheduledTasks.error.runHour';
  if (schedule === 'MONTHLY' && !inRange(form.runDay, 1, 28)) errors.runDay = 'page.scheduledTasks.error.runDay';
  if (!inRange(form.maxAttempts, 1, 10)) errors.maxAttempts = 'page.scheduledTasks.error.maxAttempts';
  if (!inRange(form.retryMinutes, 1, 1440)) errors.retryMinutes = 'page.scheduledTasks.error.retryMinutes';
  return errors;
};

export const buildSettingPayload = (form, schedule) => {
  const body = { enabled: form.enabled ? 1 : 0, runHour: int(form.runHour), maxAttempts: int(form.maxAttempts), retryMinutes: int(form.retryMinutes) };
  if (schedule === 'MONTHLY') body.runDay = int(form.runDay);
  return body;
};

export const formFromTask = (task) => ({ enabled: !!task.enabled, runHour: task.runHour, runDay: task.runDay || 1, maxAttempts: task.maxAttempts, retryMinutes: task.retryMinutes });

// Periodo AAAA-MM-DD (diaria) o AAAA-MM (mensual); vacío = el actual. No puede ser futuro (el back lo comprueba con su fecha).
export const validatePeriod = (schedule, value) => {
  const text = String(value || '').trim();
  if (!text) return '';
  const re = schedule === 'MONTHLY' ? /^\d{4}-(0[1-9]|1[0-2])$/ : /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  return re.test(text) ? '' : 'page.scheduledTasks.error.period';
};

export const buildRunPayload = ({ periodKey, force }, canForce) => {
  const body = {};
  if (String(periodKey || '').trim()) body.periodKey = String(periodKey).trim();
  if (force && canForce) body.force = true;
  return body;
};

export const normalizeTasks = (resp) => (Array.isArray(resp?.data) ? resp.data : []);
export const normalizeRuns = (resp) => ({ rows: Array.isArray(resp?.data) ? resp.data : [], totalRecords: Number(resp?.pagination?.totalRecords) || 0 });
export const stateColor = (state) => STATE_COLORS[state] || 'secondary';
export const hourLabel = (hour) => `${String(hour).padStart(2, '0')}:00`;
