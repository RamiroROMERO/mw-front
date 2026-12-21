// Declaraciones fiscales (SPEC v2-215-sr, B-24): reglas puras de pantalla. El back valida y decide todo; aquí solo se espeja para avisar antes de enviar.
export const BASE_PATH = 'tax/process/declarations';
export const TYPES_PATH = 'tax/settings/declarationTypes';
export const PRIVILEGE = '04.02.002';
export const TYPES_PRIVILEGE = '04.01.006';
export const STATES = ['PENDING', 'FILED', 'PAID'];
export const SITUATIONS = ['OVERDUE', 'TODAY', 'SOON', 'OK', 'CLOSED'];
export const FREQUENCIES = ['MONTHLY', 'QUARTERLY', 'SEMIANNUAL', 'YEARLY'];
export const SOURCES = ['ISV', 'WITHHOLDING', 'NONE'];
export const MIN_YEAR = 2000;
export const MAX_YEAR = 2100;

// Cifras que se digitan de lo declarado, por origen del borrador.
export const ISV_FIELDS = ['salesTaxed', 'salesExempt', 'salesTax', 'purchasesTaxed', 'purchasesExempt', 'purchasesTax'];
export const DECLARED_FIELDS = [...ISV_FIELDS, 'withheld'];
export const fieldsOf = (source) => (source === 'ISV' ? ISV_FIELDS : source === 'WITHHOLDING' ? ['withheld'] : []);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const isDate = (value) => {
  const v = String(value || '');
  if (!DATE_RE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};
export const todayText = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

export const situationColor = (situation) => ({ OVERDUE: 'danger', TODAY: 'warning', SOON: 'info', OK: 'success', CLOSED: 'secondary' }[String(situation || '')] || 'secondary');
export const stateColor = (state) => ({ PENDING: 'warning', FILED: 'info', PAID: 'success' }[String(state || '')] || 'secondary');

const amountText = (v) => (v === null || v === undefined ? '' : String(v));
const amountValue = (v) => (String(v ?? '').trim() === '' ? null : Number(v));
const badAmount = (v) => { if (String(v ?? '').trim() === '') return false; const n = Number(v); return !Number.isFinite(n) || n < 0; };

// Texto de los días que faltan: negativo = vencida hace N días.
export const daysText = (days) => {
  const n = Number(days) || 0;
  return n < 0 ? { id: 'page.declarations.days.overdue', values: { n: Math.abs(n) } } : n === 0 ? { id: 'page.declarations.days.today', values: {} } : { id: 'page.declarations.days.left', values: { n } };
};

// ---- Generar el año ----
export const validateGenerate = (form) => {
  const year = Number(form.year);
  return Number.isInteger(year) && year >= MIN_YEAR && year <= MAX_YEAR ? {} : { year: 'page.declarations.error.year' };
};
export const buildGeneratePayload = (form) => ({ year: Number(form.year), typeId: form.typeId ? Number(form.typeId) : undefined });

// ---- Alta y edición ----
export const EMPTY_FORM = { id: 0, typeId: '', periodStart: '', periodEnd: '', dueDate: '', notes: '', declared: {} };
export const toForm = (row) => ({
  id: Number(row.id), typeId: Number(row.typeId), periodStart: row.periodStart || '', periodEnd: row.periodEnd || '', dueDate: row.dueDate || '', notes: row.notes || '',
  declared: Object.fromEntries(DECLARED_FIELDS.map((f) => [f, amountText(row[f])]))
});
export const validateForm = (form) => {
  const errors = {};
  if (!Number(form.typeId)) errors.typeId = 'page.declarations.error.type';
  if (!isDate(form.periodStart)) errors.periodStart = 'page.declarations.error.periodStart';
  if (!isDate(form.periodEnd)) errors.periodEnd = 'page.declarations.error.periodEnd';
  else if (isDate(form.periodStart) && form.periodStart > form.periodEnd) errors.periodEnd = 'page.declarations.error.periodOrder';
  if (!isDate(form.dueDate)) errors.dueDate = 'page.declarations.error.dueDate';
  if (String(form.notes || '').length > 500) errors.notes = 'page.declarations.error.notes';
  return errors;
};
export const buildPayload = (form) => ({
  typeId: Number(form.typeId), periodStart: form.periodStart, periodEnd: form.periodEnd, dueDate: form.dueDate, notes: String(form.notes || '').trim(),
  ...Object.fromEntries(DECLARED_FIELDS.map((f) => [f, amountValue(form.declared?.[f])]))
});

// ---- Presentar ----
export const toFileForm = (row) => ({
  filedDate: todayText(), receiptNumber: '', amountPayable: '', declared: Object.fromEntries(DECLARED_FIELDS.map((f) => [f, amountText(row[f])]))
});
export const validateFile = (form, row, today = todayText()) => {
  const errors = {};
  if (form.filedDate && !isDate(form.filedDate)) errors.filedDate = 'page.declarations.error.filedDate';
  else if (form.filedDate && form.filedDate > today) errors.filedDate = 'page.declarations.error.filedDateFuture';
  if (String(form.receiptNumber || '').length > 40) errors.receiptNumber = 'page.declarations.error.receipt';
  if (badAmount(form.amountPayable)) errors.amountPayable = 'page.declarations.error.amount';
  fieldsOf(row?.source).forEach((f) => { if (badAmount(form.declared?.[f])) errors[f] = 'page.declarations.error.amount'; });
  return errors;
};
export const buildFilePayload = (form, row) => ({
  filedDate: form.filedDate || undefined, receiptNumber: String(form.receiptNumber || '').trim(), amountPayable: amountValue(form.amountPayable),
  ...Object.fromEntries(fieldsOf(row?.source).map((f) => [f, amountValue(form.declared?.[f])]))
});
// Rellena las cifras con el borrador (solo las del origen del tipo).
export const applyDraft = (form, draft, row) => ({
  ...form, declared: { ...form.declared, ...Object.fromEntries(fieldsOf(row?.source).filter((f) => draft && draft[f] !== undefined).map((f) => [f, String(draft[f])])) }
});

// ---- Pagar ----
export const toPayForm = (row) => ({ paidDate: todayText(), amountPaid: amountText(row.amountPayable) });
export const validatePay = (form, row, today = todayText()) => {
  const errors = {};
  if (form.paidDate && !isDate(form.paidDate)) errors.paidDate = 'page.declarations.error.paidDate';
  else if (form.paidDate && form.paidDate > today) errors.paidDate = 'page.declarations.error.paidDateFuture';
  else if (form.paidDate && row?.filedDate && form.paidDate < row.filedDate) errors.paidDate = 'page.declarations.error.paidDateBefore';
  if (String(form.amountPaid ?? '').trim() === '') errors.amountPaid = 'page.declarations.error.amountPaidRequired';
  else if (badAmount(form.amountPaid)) errors.amountPaid = 'page.declarations.error.amount';
  return errors;
};
export const buildPayPayload = (form) => ({ paidDate: form.paidDate || undefined, amountPaid: amountValue(form.amountPaid) });

// ---- Tipos de declaración ----
export const EMPTY_TYPE = { id: 0, code: '', name: '', source: 'NONE', frequency: 'MONTHLY', dueDay: 10, monthOffset: 1, alertDays: 7, responsibleId: 0, notes: '', status: 1 };
export const toTypeForm = (row) => ({
  id: Number(row.id), code: row.code || '', name: row.name || '', source: row.source || 'NONE', frequency: row.frequency || 'MONTHLY', dueDay: Number(row.dueDay),
  monthOffset: Number(row.monthOffset), alertDays: Number(row.alertDays), responsibleId: Number(row.responsibleId) || 0, notes: row.notes || '', status: Number(row.status)
});
const intIn = (v, min, max) => { const n = Number(v); return Number.isInteger(n) && n >= min && n <= max; };
export const validateType = (form) => {
  const errors = {};
  const code = String(form.code || '').trim();
  if (!code) errors.code = 'page.declarationTypes.error.code';
  else if (!/^[A-Za-z0-9_]{1,20}$/.test(code)) errors.code = 'page.declarationTypes.error.codeFormat';
  const name = String(form.name || '').trim();
  if (!name) errors.name = 'page.declarationTypes.error.name';
  else if (name.length > 80) errors.name = 'page.declarationTypes.error.nameLong';
  if (!intIn(form.dueDay, 1, 31)) errors.dueDay = 'page.declarationTypes.error.dueDay';
  if (!intIn(form.monthOffset, 0, 12)) errors.monthOffset = 'page.declarationTypes.error.monthOffset';
  if (!intIn(form.alertDays, 0, 365)) errors.alertDays = 'page.declarationTypes.error.alertDays';
  if (String(form.notes || '').length > 300) errors.notes = 'page.declarationTypes.error.notes';
  return errors;
};
export const buildTypePayload = (form) => ({
  code: String(form.code).trim().toUpperCase(), name: String(form.name).trim(), source: form.source, frequency: form.frequency, dueDay: Number(form.dueDay),
  monthOffset: Number(form.monthOffset), alertDays: Number(form.alertDays), responsibleId: Number(form.responsibleId) || 0, notes: String(form.notes || '').trim(), status: Number(form.status) === 0 ? 0 : 1
});

export const userOptions = (rows) => (Array.isArray(rows) ? rows : []).map((r) => ({ value: Number(r.id), label: r.name }));
export const yearOptions = (now = new Date(), span = 2) => Array.from({ length: span * 2 + 1 }, (_, i) => now.getFullYear() - span + i);

// ---- Cuentas fiscales y cuadre (SPEC v2-216-sr) ----
export const ACCOUNTS_PATH = 'tax/settings/fiscalAccounts';
export const ACCOUNTS_PRIVILEGE = '04.01.007';
export const FISCAL_ROLES = ['ISV_SALES', 'ISV_PURCHASES', 'WITHHELD'];
export const reconcileColor = (state) => ({ OK: 'success', DIFF: 'danger', NO_ACCOUNTS: 'secondary' }[String(state || '')] || 'secondary');
export const accountOptions = (rows) => (Array.isArray(rows) ? rows : []).map((r) => ({ value: String(r.cta), label: `${r.cta} - ${r.nombre}` }));
export const validateAccount = (form) => (String(form.accountCode || '').trim() ? {} : { accountCode: 'page.fiscalAccounts.error.account' });
