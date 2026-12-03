// Reglas del Pipeline de ventas (SPEC ERP-CRM-17): ruta, validación local de la oportunidad y del cambio de etapa (mismos casos del back), lectura segura del tablero y del pronóstico y
// opciones de etapa. El back decide todo (probabilidad, historia, valor ponderado); aquí solo se valida antes de enviar y se prepara lo que se dibuja.
export const BASE_PATH = 'billing/process/pipeline';
export const STAGES = ['lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
export const OPEN_STAGES = ['lead', 'qualified', 'proposal', 'negotiation'];
export const PROBABILITY = { lead: 10, qualified: 25, proposal: 50, negotiation: 75, won: 100, lost: 0 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (v) => String(v ?? '').trim();
const isDate = (value) => {
  const s = text(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

export const initialOpportunity = () => ({
  id: 0, title: '', customerId: 0, prospectName: '', prospectPhone: '', prospectEmail: '', prospectAddress: '', sellerId: 0, expectedValue: '', expectedClose: '', notes: '', probability: ''
});

// Errores por campo (id de traducción); vacío = válido. Con cliente no se piden datos de prospecto; sin cliente el nombre es obligatorio y el correo, si viene, debe ser válido.
export const validateOpportunity = (form, today, { isNew = true } = {}) => {
  const errors = {};
  if (text(form.title) === '' || text(form.title).length > 100) errors.title = 'page.pipeline.error.title';
  if (!(Number(form.customerId) > 0)) {
    if (text(form.prospectName) === '' || text(form.prospectName).length > 100) errors.prospectName = 'page.pipeline.error.prospect';
    if (text(form.prospectPhone).length > 30) errors.prospectPhone = 'page.pipeline.error.phone';
    if (text(form.prospectEmail) !== '' && !EMAIL.test(text(form.prospectEmail))) errors.prospectEmail = 'page.pipeline.error.email';
    if (text(form.prospectAddress).length > 200) errors.prospectAddress = 'page.pipeline.error.address';
  }
  const value = Number(form.expectedValue);
  if (!Number.isFinite(value) || Math.round(value * 100) <= 0) errors.expectedValue = 'page.pipeline.error.value';
  if (text(form.expectedClose) !== '' && (!isDate(form.expectedClose) || (isNew && form.expectedClose < today))) errors.expectedClose = 'page.pipeline.error.close';
  if (text(form.probability) !== '' && (!/^\d+$/.test(text(form.probability)) || Number(form.probability) > 100)) errors.probability = 'page.pipeline.error.probability';
  if (text(form.notes).length > 500) errors.notes = 'page.pipeline.error.notes';
  return errors;
};

// Cuerpo de la oportunidad: solo lo que el back acepta (la etapa, la cotización y la factura tienen sus propios caminos).
export const buildOpportunityPayload = (form) => ({
  title: text(form.title), customerId: Number(form.customerId) > 0 ? Number(form.customerId) : 0,
  prospectName: text(form.prospectName), prospectPhone: text(form.prospectPhone), prospectEmail: text(form.prospectEmail), prospectAddress: text(form.prospectAddress),
  sellerId: Number(form.sellerId) > 0 ? Number(form.sellerId) : 0, expectedValue: Number(form.expectedValue), expectedClose: text(form.expectedClose) || null,
  notes: text(form.notes), ...(text(form.probability) !== '' ? { probability: Number(form.probability) } : {})
});

export const opportunityToForm = (o) => ({
  id: o.id, title: o.title || '', customerId: o.customerId || 0, prospectName: o.prospectName || '', prospectPhone: o.prospectPhone || '', prospectEmail: o.prospectEmail || '',
  prospectAddress: o.prospectAddress || '', sellerId: o.sellerId || 0, expectedValue: o.expectedValue ?? '', expectedClose: o.expectedClose || '', notes: o.notes || '', probability: o.probability ?? ''
});

// Etapas a las que se puede mover una oportunidad: una abierta, a cualquier otra abierta, ganada o perdida; una cerrada solo se reabre hacia negociación.
export const targetStages = (stage) => {
  if (OPEN_STAGES.includes(stage)) return STAGES.filter((s) => s !== stage);
  return ['negotiation'];
};

// Validación del cambio de etapa: perder exige motivo; reabrir exige nota.
export const validateStageChange = ({ from, to, note, lostReason }) => {
  const errors = {};
  if (!targetStages(from).includes(to)) errors.stage = 'page.pipeline.error.stage';
  if (to === 'lost' && (text(lostReason) === '' || text(lostReason).length > 200)) errors.lostReason = 'page.pipeline.error.lostReason';
  if (!OPEN_STAGES.includes(from) && text(note) === '') errors.note = 'page.pipeline.error.reopenNote';
  if (text(note).length > 500) errors.note = 'page.pipeline.error.notes';
  return errors;
};

export const buildStagePayload = ({ to, note, lostReason, invoiceId }) => ({
  stage: to, note: text(note), ...(to === 'lost' ? { lostReason: text(lostReason) } : {}), ...(to === 'won' && Number(invoiceId) > 0 ? { invoiceId: Number(invoiceId) } : {})
});

export const normalizeBoard = (data) => ({
  columns: OPEN_STAGES.map((stage) => ({ stage, count: 0, total: 0, weighted: 0, items: [], ...((data?.columns || []).find((c) => c.stage === stage) || {}) })),
  total: Number(data?.total) || 0, weighted: Number(data?.weighted) || 0, count: Number(data?.count) || 0
});

export const normalizeForecast = (data) => ({
  months: Array.isArray(data?.months) ? data.months : [],
  overdue: { count: 0, total: 0, weighted: 0, ...(data?.overdue || {}) }, undated: { count: 0, total: 0, weighted: 0, ...(data?.undated || {}) }, later: { count: 0, total: 0, weighted: 0, ...(data?.later || {}) },
  totalWeighted: Number(data?.totalWeighted) || 0, totalValue: Number(data?.totalValue) || 0,
  funnel: Array.isArray(data?.funnel) ? data.funnel : OPEN_STAGES.map((stage) => ({ stage, count: 0 })),
  closeRate: data?.closeRate ?? null, won: Number(data?.won) || 0, lost: Number(data?.lost) || 0
});

// Barras del pronóstico (ponderado por mes, alto relativo al mejor mes, mínimo 3 % si hay valor) y del embudo (ancho relativo a la primera etapa).
export const forecastBars = (months = []) => {
  const max = Math.max(0, ...months.map((m) => Number(m.weighted) || 0));
  return months.map((m) => ({ ...m, percent: max > 0 && Number(m.weighted) > 0 ? Math.max(3, Math.round((Number(m.weighted) / max) * 100)) : 0 }));
};
export const funnelBars = (funnel = []) => {
  const first = Number(funnel[0]?.count) || 0;
  return funnel.map((f) => ({ ...f, percent: first > 0 ? Math.round(((Number(f.count) || 0) / first) * 100) : 0 }));
};

export const stageId = (stage) => `page.pipeline.stage.${STAGES.includes(stage) ? stage : 'lead'}`;
export const stageColor = (stage) => ({ lead: 'secondary', qualified: 'info', proposal: 'primary', negotiation: 'warning', won: 'success', lost: 'danger' }[stage] || 'secondary');
export const quoteStatusId = (status) => `page.pipeline.quoteStatus.${['converted', 'open', 'unlinked'].includes(status) ? status : 'unlinked'}`;
export const quoteStatusColor = (status) => ({ converted: 'success', open: 'info', unlinked: 'secondary' }[status] || 'secondary');
export const displayName = (o) => o.customerName || o.prospectName || '-';

// Vendedores del selector (`admin/users/getSellers`): "código - nombre".
export const sellerOptions = (rows) => (Array.isArray(rows) ? rows : []).map((r) => ({ value: Number(r.id), label: r.sellerCode ? `${r.sellerCode} - ${r.name}` : r.name }));

// Parámetros del tablero: búsqueda y vendedor solo si traen valor.
export const buildBoardParams = ({ search, sellerId }) => ({
  ...(text(search) ? { search: text(search) } : {}),
  ...(Number(sellerId) > 0 ? { sellerId: Number(sellerId) } : {})
});

// Recordatorio: fecha real no anterior a hoy y nota obligatoria (hasta 200 caracteres).
export const initialReminder = (today) => ({ dueDate: today, note: '', userId: 0 });
export const validateReminder = (form, today) => {
  const errors = {};
  if (!isDate(form.dueDate) || form.dueDate < today) errors.dueDate = 'page.pipeline.error.reminderDate';
  if (text(form.note) === '' || text(form.note).length > 200) errors.note = 'page.pipeline.error.reminderNote';
  return errors;
};
// `userId` solo viaja si se eligió a otro usuario (0 = quien lo crea).
export const buildReminderPayload = (form) => ({ dueDate: text(form.dueDate), note: text(form.note), ...(Number(form.userId) > 0 ? { userId: Number(form.userId) } : {}) });

// Usuarios activos para asignar un recordatorio (`admin/users/getSL`): "nombre".
export const userOptions = (rows) => (Array.isArray(rows) ? rows : []).map((r) => ({ value: Number(r.id), label: r.name }));

// Parámetros de la lista: `scope` (mine o all) solo si no es el de por defecto.
export const buildReminderListParams = ({ when, scope, limit = 100 }) => ({ when, limit, ...(scope === 'all' ? { scope: 'all' } : {}) });

export const normalizeReminders = (data) => ({
  today: data?.today || '',
  rows: Array.isArray(data?.data) ? data.data : [],
  pagination: { totalRecords: 0, limit: 50, offset: 0, ...(data?.pagination || {}) }
});
export const normalizeReminderSummary = (data) => ({ overdue: Number(data?.overdue) || 0, today: Number(data?.today) || 0 });

// Estado de un recordatorio respecto a hoy: vencido (rojo), de hoy (amarillo) o próximo.
export const reminderState = (reminder, today) => {
  if (reminder.status !== 'open') return reminder.status;
  if (reminder.dueDate < today) return 'overdue';
  if (reminder.dueDate === today) return 'today';
  return 'upcoming';
};
export const reminderColor = (state) => ({ overdue: 'danger', today: 'warning', upcoming: 'info', done: 'success', cancelled: 'secondary' }[state] || 'secondary');
export const reminderStateId = (state) => `page.pipeline.reminder.state.${['overdue', 'today', 'upcoming', 'done', 'cancelled'].includes(state) ? state : 'upcoming'}`;
export const REMINDER_FILTERS = ['open', 'overdue', 'today', 'upcoming'];

// Marca de una tarjeta del tablero: cuántos recordatorios abiertos y cuántos vencidos (null si no tiene).
export const cardReminders = (item) => {
  const open = Number(item?.reminders?.open) || 0;
  return open > 0 ? { open, overdue: Number(item.reminders.overdue) || 0 } : null;
};

// Ciclo de venta (oportunidad -> cotización -> factura -> cobro): la API manda `cycle` en el detalle de la oportunidad.
export const CYCLE_STEPS = ['opportunity', 'quote', 'invoice', 'collected'];
export const normalizeCycle = (cycle) => ({
  step: CYCLE_STEPS.includes(cycle?.step) ? cycle.step : 'opportunity',
  invoices: Array.isArray(cycle?.invoices) ? cycle.invoices : [],
  totals: { invoiced: 0, collected: 0, balance: 0, unknown: 0, ...(cycle?.totals || {}) }
});
// Pasos del ciclo con su estado: hecho (ya alcanzado) y actual (el más avanzado).
export const cycleSteps = (cycle) => {
  const reached = CYCLE_STEPS.indexOf(normalizeCycle(cycle).step);
  return CYCLE_STEPS.map((key, index) => ({ key, done: index <= reached, current: index === reached, labelId: `page.pipeline.cycle.${key}` }));
};
const INVOICE_STATUS = { paid: 'success', partial: 'warning', pending: 'danger', unknown: 'secondary' };
export const invoiceStatusColor = (status) => INVOICE_STATUS[status] || 'secondary';
export const invoiceStatusId = (status) => `page.pipeline.cycle.status.${INVOICE_STATUS[status] ? status : 'unknown'}`;
// ¿Hay algo que mostrar más allá de la oportunidad misma?
export const hasCycleDetail = (cycle) => normalizeCycle(cycle).invoices.length > 0;
