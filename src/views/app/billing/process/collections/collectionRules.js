// Reglas de la Cobranza asistida (SPEC ERP-CRM-16): ruta, validación local de la gestión (mismos casos del back), lectura segura de la cola y textos de tipo y estado.
// El back decide todo (prioridad, promesas cumplidas o incumplidas); aquí solo se valida antes de enviar y se prepara lo que se dibuja.
export const BASE_PATH = 'billing/process/collections';
export const TYPES = ['call', 'visit', 'email', 'whatsapp', 'note', 'promise'];
export const NOTES_MAX = 500;
export const CONTACT_MAX = 80;
export const BUCKET_KEYS = ['d1to30', 'd31to60', 'd61to90', 'd91to120', 'over120'];

const isDate = (value) => {
  const s = String(value ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

export const initialAction = (today) => ({ type: 'call', actionDate: today, notes: '', contactName: '', promiseDate: today, promiseAmount: '' });

// Errores por campo (id de traducción por campo); vacío = válido.
export const validateAction = (form, today) => {
  const errors = {};
  if (!TYPES.includes(form.type)) errors.type = 'page.collections.error.type';
  if (!isDate(form.actionDate) || form.actionDate > today) errors.actionDate = 'page.collections.error.date';
  const notes = String(form.notes ?? '').trim();
  if (notes.length > NOTES_MAX || (form.type !== 'promise' && notes === '')) errors.notes = 'page.collections.error.notes';
  if (String(form.contactName ?? '').trim().length > CONTACT_MAX) errors.contactName = 'page.collections.error.contact';
  if (form.type === 'promise') {
    if (!isDate(form.promiseDate) || form.promiseDate < form.actionDate) errors.promiseDate = 'page.collections.error.promiseDate';
    const amount = Number(form.promiseAmount);
    if (!Number.isFinite(amount) || Math.round(amount * 100) <= 0) errors.promiseAmount = 'page.collections.error.promiseAmount';
  }
  return errors;
};

// Cuerpo de la gestión: solo lo que el back acepta (la promesa agrega fecha y monto).
export const buildActionPayload = (form) => {
  const body = { type: form.type, actionDate: form.actionDate, notes: String(form.notes ?? '').trim(), contactName: String(form.contactName ?? '').trim() };
  if (form.type === 'promise') { body.promiseDate = form.promiseDate; body.promiseAmount = Number(form.promiseAmount); }
  return body;
};

export const normalizeQueue = (data) => ({
  date: data?.date || '',
  rows: Array.isArray(data?.data) ? data.data : [],
  pagination: { totalRecords: 0, limit: 50, offset: 0, ...(data?.pagination || {}) }
});

export const normalizeSummary = (data) => ({ customers: 0, overdueTotal: 0, brokenPromises: 0, actionsToday: 0, promisesDueToday: 0, promisesPending: 0, ...(data || {}) });

// Parámetros de la cola: los vacíos no se envían; días mínimos y vendedor solo si son enteros.
export const buildQueueParams = ({ search, minDays, sellerId, date, limit, offset }) => {
  const params = { limit, offset };
  if (String(search ?? '').trim()) params.search = String(search).trim();
  if (/^\d+$/.test(String(minDays ?? '')) && Number(minDays) > 0) params.minDays = Number(minDays);
  if (/^\d+$/.test(String(sellerId ?? '')) && Number(sellerId) > 0) params.sellerId = Number(sellerId);
  if (date) params.date = date;
  return params;
};

// Estado visible de la fila de la cola: promesa incumplida, promesa vigente o sin promesa.
export const rowPromise = (row) => {
  if (row.brokenPromise) return { code: 'broken', level: 'danger' };
  if (row.openPromise) return { code: 'open', level: 'info', date: row.openPromise.date, amount: row.openPromise.amount };
  return { code: 'none', level: 'secondary' };
};

export const typeId = (type) => `page.collections.type.${TYPES.includes(type) ? type : 'note'}`;
export const statusId = (status) => `page.collections.status.${['open', 'kept', 'broken', 'cancelled'].includes(status) ? status : 'open'}`;
export const canCancel = (action) => action.status !== 'cancelled';
export const canResolve = (action) => action.type === 'promise' && action.status === 'open';

// Contacto del cliente (mismas reglas del back: modules/billing/collections/collectionRules.js).
export const CONTACT_FIELDS = {
  phone: 60, phone2: 45, address: 200,
  purchaseContactName: 50, purchaseContactPosition: 50, purchaseContactPhone: 50, purchaseContactMobile: 50, purchaseContactEmail: 50,
  paymentContactName: 50, paymentContactPosition: 50, paymentContactPhone: 50, paymentContactMobile: 50, paymentContactEmail: 50,
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const emptyContact = () => Object.keys(CONTACT_FIELDS).reduce((acc, k) => ({ ...acc, [k]: '' }), {});
export const formFromContact = (data = {}) => Object.keys(CONTACT_FIELDS).reduce((acc, k) => ({ ...acc, [k]: String(data?.[k] ?? '') }), {});
export const validateContact = (form = {}) => {
  const errors = {};
  Object.entries(CONTACT_FIELDS).forEach(([field, max]) => {
    const value = String(form[field] ?? '').trim();
    if (value.length > max) errors[field] = 'page.collections.contact.error.max';
    else if (field.endsWith('Email') && value && !EMAIL_RE.test(value)) errors[field] = 'page.collections.contact.error.email';
  });
  return errors;
};
// Solo se envían los campos que cambiaron respecto a lo cargado.
export const buildContactPayload = (form = {}, original = {}) => Object.keys(CONTACT_FIELDS).reduce((acc, k) => {
  const value = String(form[k] ?? '').trim();
  return value === String(original?.[k] ?? '').trim() ? acc : { ...acc, [k]: value };
}, {});
export const hasContactInfo = (data = {}) => Object.keys(CONTACT_FIELDS).some((k) => String(data?.[k] ?? '').trim() !== '');
