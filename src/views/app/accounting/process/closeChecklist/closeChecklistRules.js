// Checklist de cierre mensual (SPEC v2-204-sr): reglas puras de pantalla. El back decide permisos, transiciones y verificaciones; aquí solo se espeja para mostrar o no cada acción.
export const BASE_PATH = 'accounting/process/closeChecklist';
export const CHECK_CODES = ['', 'DEFERRALS', 'LOANS', 'BANK_RECON', 'RECONCILIATIONS', 'MODULES_CLOSED'];
export const STATES = ['PENDING', 'INPROCESS', 'DONE', 'REVIEWED'];

const PERIOD_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
export const isPeriod = (text) => PERIOD_RE.test(String(text || ''));

// Mes anterior al de hoy (el que normalmente se cierra).
export const defaultPeriod = (now = new Date()) => {
  const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
export const shiftPeriod = (period, delta) => {
  const [y, m] = String(period).split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export const stateColor = (state) => ({ PENDING: 'secondary', INPROCESS: 'info', DONE: 'warning', REVIEWED: 'success' }[String(state || '')] || 'secondary');

// Acciones que se ofrecen en una tarea (el back vuelve a validar todo).
export const taskActions = (task, { userId, isManager, canReopen }) => {
  const mine = Number(task.responsibleId) === Number(userId) || isManager;
  const reviewer = Number(task.reviewerId) === Number(userId) || isManager;
  const out = [];
  if (task.state === 'PENDING' && mine) out.push('INPROCESS');
  if (['PENDING', 'INPROCESS'].includes(task.state) && mine) out.push('DONE');
  if (task.state === 'DONE' && reviewer && Number(task.doneBy) !== Number(userId)) out.push('REVIEWED');
  if (task.state === 'DONE' && mine) out.push('PENDING');
  if (task.state === 'REVIEWED' && canReopen) out.push('PENDING');
  return out;
};
export const actionKey = (task, to) => (to === 'PENDING' ? 'reopen' : to);

export const EMPTY_TEMPLATE = { id: 0, name: '', description: '', checkCode: '', responsibleId: 0, reviewerId: 0, dueDays: 5, sortOrder: 0 };

export const validateTemplate = (form) => {
  const errors = {};
  const name = String(form.name || '').trim();
  if (name.length < 3 || name.length > 120) errors.name = 'page.closeChecklist.error.name';
  if (String(form.description || '').length > 300) errors.description = 'page.closeChecklist.error.description';
  const days = Number(form.dueDays);
  if (!Number.isInteger(days) || days < 0 || days > 60) errors.dueDays = 'page.closeChecklist.error.dueDays';
  if (Number(form.responsibleId) > 0 && Number(form.responsibleId) === Number(form.reviewerId)) errors.reviewerId = 'page.closeChecklist.error.reviewer';
  return errors;
};
export const buildTemplatePayload = (form) => ({
  name: String(form.name).trim(), description: String(form.description || '').trim(), checkCode: form.checkCode || '',
  responsibleId: Number(form.responsibleId) || 0, reviewerId: Number(form.reviewerId) || 0, dueDays: Number(form.dueDays), sortOrder: Number(form.sortOrder) || 0
});

export const validateTaskEdit = (form) => {
  const errors = {};
  if (String(form.note || '').length > 300) errors.note = 'page.closeChecklist.error.note';
  if (Number(form.responsibleId) > 0 && Number(form.responsibleId) === Number(form.reviewerId)) errors.reviewerId = 'page.closeChecklist.error.reviewer';
  return errors;
};
export const buildTaskPayload = (form, isManager) => ({
  note: String(form.note || '').trim(),
  ...(isManager ? { responsibleId: Number(form.responsibleId) || 0, reviewerId: Number(form.reviewerId) || 0, dueDate: form.dueDate || undefined } : {})
});

export const userOptions = (rows) => (Array.isArray(rows) ? rows : []).map((r) => ({ value: Number(r.id), label: r.name }));
export const normalizeChecklist = (resp) => resp?.data || { exists: false, tasks: [], summary: { total: 0, progress: 0, overdue: 0, byResponsible: [] } };
export const reportRequest = (period, format) => ({ url: `${BASE_PATH}/report`, params: { period, format }, fileName: format === 'xlsx' ? 'ChecklistCierre.xlsx' : 'ChecklistCierre.pdf' });
