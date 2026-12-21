// Delegación de aprobaciones por ausencia (SPEC v2-219-sr): reglas puras del front. El servidor es quien decide.
export const DELEGATIONS_PATH = 'inventory/process/approvals/delegations';
export const MANAGE_ALL_PRIVILEGE = '20.01.014';
export const NOTE_MAX = 200;

const pad2 = (n) => String(n).padStart(2, '0');
export const todayText = (now = new Date()) => `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));

export const EMPTY_FORM = () => ({ delegatorUserId: '', delegateUserId: '', dateFrom: todayText(), dateTo: todayText(), note: '' });

// Devuelve { campo: 'clave de idioma' }; vacío = válido. `sessionUserId` evita delegar en uno mismo.
export const validateDelegation = (form, { sessionUserId } = {}) => {
  const errors = {};
  const delegator = Number(form.delegatorUserId) > 0 ? Number(form.delegatorUserId) : Number(sessionUserId);
  if (!(Number(form.delegateUserId) > 0)) errors.delegateUserId = 'page.approvalDelegations.error.delegate';
  else if (Number(form.delegateUserId) === delegator) errors.delegateUserId = 'page.approvalDelegations.error.self';
  if (!isDate(form.dateFrom)) errors.dateFrom = 'page.approvalDelegations.error.date';
  if (!isDate(form.dateTo)) errors.dateTo = 'page.approvalDelegations.error.date';
  else if (isDate(form.dateFrom) && form.dateTo < form.dateFrom) errors.dateTo = 'page.approvalDelegations.error.order';
  if (String(form.note || '').length > NOTE_MAX) errors.note = 'page.approvalDelegations.error.note';
  return errors;
};

export const buildDelegationPayload = (form) => ({
  ...(Number(form.delegatorUserId) > 0 ? { delegatorUserId: Number(form.delegatorUserId) } : {}),
  delegateUserId: Number(form.delegateUserId), dateFrom: form.dateFrom, dateTo: form.dateTo, note: String(form.note || '').trim()
});

// Estado de una delegación respecto de hoy: vigente, futura o vencida.
export const delegationState = (row, today = todayText()) => {
  if (today < row.dateFrom) return 'future';
  if (today > row.dateTo) return 'expired';
  return 'active';
};
export const stateColor = (state) => ({ active: 'success', future: 'info', expired: 'secondary' }[state] || 'secondary');
