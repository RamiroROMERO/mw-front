// Calendario de obligaciones (SPEC v2-213-sr, B-21): reglas puras de pantalla. El back valida y decide todo; aquí solo se espeja para avisar antes de enviar y armar el calendario.
export const BASE_PATH = 'accounting/process/obligations';
export const PRIVILEGE = '03.02.015';
export const CATEGORIES = ['INSURANCE', 'PERMIT', 'LEASE', 'LICENSE', 'CONTRACT', 'OTHER'];
export const RECURRENCES = ['NONE', 'MONTHLY', 'QUARTERLY', 'SEMIANNUAL', 'YEARLY'];
export const SITUATIONS = ['OVERDUE', 'TODAY', 'SOON', 'OK', 'CLOSED'];

const pad = (n) => String(n).padStart(2, '0');
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const isDate = (value) => {
  const v = String(value || '');
  if (!DATE_RE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

export const todayText = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

export const situationColor = (situation) => ({ OVERDUE: 'danger', TODAY: 'warning', SOON: 'info', OK: 'success', CLOSED: 'secondary' }[String(situation || '')] || 'secondary');

export const EMPTY_FORM = {
  id: 0, name: '', category: 'INSURANCE', counterparty: '', reference: '', amount: '', dueDate: '', recurrence: 'NONE', alertDays: 30, responsibleId: 0, notes: ''
};

export const toForm = (row) => ({
  id: Number(row.id), name: row.name || '', category: row.category || 'OTHER', counterparty: row.counterparty || '', reference: row.reference || '',
  amount: row.amount === null || row.amount === undefined ? '' : String(row.amount), dueDate: row.dueDate || '', recurrence: row.recurrence || 'NONE',
  alertDays: Number(row.alertDays) || 0, responsibleId: Number(row.responsibleId) || 0, notes: row.notes || ''
});

export const validateForm = (form) => {
  const errors = {};
  const name = String(form.name || '').trim();
  if (!name) errors.name = 'page.obligations.error.name';
  else if (name.length > 120) errors.name = 'page.obligations.error.nameLong';
  if (!isDate(form.dueDate)) errors.dueDate = 'page.obligations.error.dueDate';
  const alertDays = Number(form.alertDays);
  if (!Number.isInteger(alertDays) || alertDays < 0 || alertDays > 365) errors.alertDays = 'page.obligations.error.alertDays';
  if (String(form.amount ?? '').trim() !== '') {
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount < 0) errors.amount = 'page.obligations.error.amount';
  }
  if (String(form.counterparty || '').length > 120) errors.counterparty = 'page.obligations.error.counterparty';
  if (String(form.reference || '').length > 60) errors.reference = 'page.obligations.error.reference';
  if (String(form.notes || '').length > 500) errors.notes = 'page.obligations.error.notes';
  return errors;
};

export const buildPayload = (form) => ({
  name: String(form.name).trim(), category: form.category, counterparty: String(form.counterparty || '').trim(), reference: String(form.reference || '').trim(),
  amount: String(form.amount ?? '').trim() === '' ? null : Number(form.amount), dueDate: form.dueDate, recurrence: form.recurrence,
  alertDays: Number(form.alertDays), responsibleId: Number(form.responsibleId) || 0, notes: String(form.notes || '').trim()
});

export const validateFulfill = (form, today = todayText()) => {
  const errors = {};
  if (form.doneDate && !isDate(form.doneDate)) errors.doneDate = 'page.obligations.error.doneDate';
  else if (form.doneDate && form.doneDate > today) errors.doneDate = 'page.obligations.error.doneDateFuture';
  if (String(form.amountPaid ?? '').trim() !== '') {
    const amount = Number(form.amountPaid);
    if (!Number.isFinite(amount) || amount < 0) errors.amountPaid = 'page.obligations.error.amount';
  }
  if (String(form.notes || '').length > 300) errors.notes = 'page.obligations.error.notesShort';
  return errors;
};
export const buildFulfillPayload = (form) => ({
  doneDate: form.doneDate || undefined, amountPaid: String(form.amountPaid ?? '').trim() === '' ? null : Number(form.amountPaid), notes: String(form.notes || '').trim()
});

// Texto de los días que faltan: negativo = vencida hace N días.
export const daysText = (days) => {
  const n = Number(days) || 0;
  return n < 0 ? { id: 'page.obligations.days.overdue', values: { n: Math.abs(n) } } : n === 0 ? { id: 'page.obligations.days.today', values: {} } : { id: 'page.obligations.days.left', values: { n } };
};

// ---- Calendario mensual ----
export const monthKey = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
export const shiftMonth = (key, delta) => {
  const [y, m] = String(key).split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};
// Rango de la rejilla (semanas completas, lunes a domingo) que cubre el mes: así se piden también los vencimientos de los días vecinos.
export const gridRange = (key) => {
  const weeks = buildMonthGrid(key);
  return { from: weeks[0][0].date, to: weeks[weeks.length - 1][6].date };
};
export const buildMonthGrid = (key) => {
  const [y, m] = String(key).split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const lead = (first.getDay() + 6) % 7; // lunes = 0
  const start = new Date(y, m - 1, 1 - lead);
  const total = Math.ceil((lead + new Date(y, m, 0).getDate()) / 7) * 7;
  const cells = Array.from({ length: total }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, day: d.getDate(), inMonth: d.getMonth() === m - 1 };
  });
  return Array.from({ length: total / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
};
export const groupByDate = (events) => (Array.isArray(events) ? events : []).reduce((acc, e) => { (acc[e.date] = acc[e.date] || []).push(e); return acc; }, {});

export const userOptions = (rows) => (Array.isArray(rows) ? rows : []).map((r) => ({ value: Number(r.id), label: r.name }));
