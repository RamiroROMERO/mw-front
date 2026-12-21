// Reglas puras de la interfaz de aprobaciones de compras (SPEC ERP-CRM-18). El servidor es quien decide; esto solo calcula qué botones y textos mostrar.
export const DOCUMENT_TYPES = ['PO', 'FUEL', 'TICKET', 'QUOTE', 'CPO', 'EMPADV', 'PAYREQ'];
export const REASON_MAX = 200;

const STATUS_COLOR = { pending: 'warning', approved: 'success', rejected: 'danger', none: 'secondary' };
export const statusColor = (status) => STATUS_COLOR[status] || 'secondary';
export const statusId = (status) => `approval.status.${STATUS_COLOR[status] ? status : 'none'}`;
export const typeId = (type) => `approval.type.${DOCUMENT_TYPES.includes(type) ? type : 'PO'}`;

export const normalizeState = (data) => ({
  status: data?.status || 'none',
  required: Boolean(data?.required),
  amount: Number(data?.amount) || 0,
  levelsForAmount: Number(data?.levelsForAmount) || 0,
  request: data?.request || null,
  steps: Array.isArray(data?.steps) ? data.steps : [],
  next: data?.next || null
});

// ¿Se puede pedir la aprobación? Documento guardado, tipo con reglas, y sin una solicitud pendiente o aprobada.
export const canRequest = ({ documentId, state }) => Number(documentId) > 0 && state.required && (state.status === 'none' || state.status === 'rejected');
// Quien pidió la aprobación puede cancelarla mientras esté pendiente.
export const canCancel = ({ state, userId }) => state.status === 'pending' && Boolean(state.request) && Number(state.request.requestedBy) === Number(userId);
// El aprobador del nivel actual, o quien tenga una delegación vigente de él (SPEC v2-219-sr), ve los botones (el servidor además rechaza al creador y a quien pidió).
export const canDecide = ({ state, userId }) => state.status === 'pending' && Boolean(state.next)
  && (Number(state.next.approverUserId) === Number(userId) || (state.next.delegateUserIds || []).map(Number).includes(Number(userId))) && Number(state.request?.requestedBy) !== Number(userId);

// ¿La pantalla debe avisar que el documento no se puede usar todavía? Solo si el tipo exige aprobación y no está aprobado.
export const needsApproval = (state) => state.required && state.status !== 'approved';

export const validateReason = (decision, reason) => {
  const text = String(reason ?? '').trim();
  if (decision === 'reject' && text === '') return 'approval.error.reasonRequired';
  if (text.length > REASON_MAX) return 'approval.error.reasonLong';
  return null;
};
export const buildDecision = (decision, reason) => ({ decision, reason: String(reason ?? '').trim() });

const STEP_DECISION = { requested: 'approval.step.requested', approved: 'approval.step.approved', rejected: 'approval.step.rejected', cancelled: 'approval.step.cancelled' };
export const stepId = (decision) => STEP_DECISION[decision] || 'approval.step.requested';

export const normalizeInbox = (data) => (Array.isArray(data) ? data : []);
export const normalizeSummary = (data) => ({ pending: Math.max(Number(data?.pending) || 0, 0) });

// ---------- Pantalla de reglas (Ajustes > Reglas de aprobación) ----------
const cents = (v) => Math.round(Number(v) * 100);
const isMoney = (v) => /^\d+(\.\d{1,2})?$/.test(String(v ?? '').trim());

export const emptyRule = (level = 1) => ({ minAmount: '', maxAmount: '', level, approverUserId: 0 });
export const fromApiRules = (rows) => (Array.isArray(rows) ? rows : []).map((r) => ({ minAmount: String(r.minAmount ?? ''), maxAmount: r.maxAmount === null || r.maxAmount === undefined ? '' : String(r.maxAmount), level: Number(r.level), approverUserId: Number(r.approverUserId) }));
export const toApiRules = (rows) => rows.map((r) => ({ minAmount: String(r.minAmount).trim(), maxAmount: String(r.maxAmount ?? '').trim() === '' ? null : String(r.maxAmount).trim(), level: Number(r.level), approverUserId: Number(r.approverUserId) }));

const covers = (rule, amountCents) => amountCents >= cents(rule.minAmount) && (String(rule.maxAmount ?? '').trim() === '' || amountCents < cents(rule.maxAmount));

// Mismas reglas del servidor. Devuelve { rowErrors: { [index]: { field: messageId } }, general: messageId|null }.
export const validateRules = (rows) => {
  const rowErrors = {};
  const mark = (i, field, id) => { rowErrors[i] = { ...(rowErrors[i] || {}), [field]: id }; };
  rows.forEach((r, i) => {
    if (!isMoney(r.minAmount)) mark(i, 'minAmount', 'approval.error.min');
    const hasMax = String(r.maxAmount ?? '').trim() !== '';
    if (hasMax && !isMoney(r.maxAmount)) mark(i, 'maxAmount', 'approval.error.max');
    else if (hasMax && isMoney(r.minAmount) && cents(r.maxAmount) <= cents(r.minAmount)) mark(i, 'maxAmount', 'approval.error.maxLess');
    if (!(Number.isInteger(Number(r.level)) && Number(r.level) >= 1 && Number(r.level) <= 5)) mark(i, 'level', 'approval.error.level');
    if (!(Number(r.approverUserId) > 0)) mark(i, 'approverUserId', 'approval.error.approver');
  });
  if (Object.keys(rowErrors).length > 0) return { rowErrors, general: null };
  const valid = rows.map((r) => ({ ...r, level: Number(r.level) }));
  const points = [...new Set([0, ...valid.flatMap((r) => [cents(r.minAmount), String(r.maxAmount ?? '').trim() === '' ? null : cents(r.maxAmount)]).filter((p) => p !== null)])];
  for (const point of points) {
    const levels = valid.filter((r) => covers(r, point)).map((r) => r.level).sort((a, b) => a - b);
    if (levels.length > 0 && levels.some((level, i) => level !== i + 1)) return { rowErrors: {}, general: 'approval.error.levels' };
  }
  return { rowErrors: {}, general: null };
};
export const rulesAreValid = (rows) => { const v = validateRules(rows); return Object.keys(v.rowErrors).length === 0 && !v.general; };

// Resumen en texto de qué exige cada tramo (para mostrar bajo la tabla): "5,000.00 en adelante: 1 aprobador".
export const describeRanges = (rows) => {
  const valid = rows.filter((r) => isMoney(r.minAmount));
  const bounds = [...new Set([0, ...valid.map((r) => cents(r.minAmount)), ...valid.filter((r) => String(r.maxAmount ?? '').trim() !== '' && isMoney(r.maxAmount)).map((r) => cents(r.maxAmount))])].sort((a, b) => a - b);
  return bounds.map((from, i) => ({ from: from / 100, to: i + 1 < bounds.length ? bounds[i + 1] / 100 : null, levels: valid.filter((r) => covers(r, from)).length }));
};
