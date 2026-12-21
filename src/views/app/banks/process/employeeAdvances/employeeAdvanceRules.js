// Anticipos y viáticos de empleados (SPEC v2-218-sr): reglas puras del front. Todo el cálculo de dinero va en centavos; el servidor es quien decide.
export const BASE_PATH = 'banks/process/employeeAdvances';
export const PRIVILEGE = '05.02.014';
export const SETTINGS_PRIVILEGE = '05.01.010';
export const STATES = ['DRAFT', 'SUBMITTED', 'APPROVED', 'SETTLED', 'VOIDED'];
export const KINDS = ['ADVANCE', 'PER_DIEM'];
export const MOVEMENT_KINDS = ['PAYMENT', 'RETURN', 'REIMBURSEMENT'];
export const MAX_BACKDATE_DAYS = 30;

const pad2 = (n) => String(n).padStart(2, '0');
export const todayText = (now = new Date()) => `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
export const cents = (value) => Math.round((Number(value) || 0) * 100);
export const fromCents = (value) => Math.round(value) / 100;
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));
const dayNumber = (v) => Math.floor(Date.parse(`${v}T00:00:00Z`) / 86400000);

export const stateColor = (state) => ({ DRAFT: 'secondary', SUBMITTED: 'warning', APPROVED: 'primary', SETTLED: 'success', VOIDED: 'danger' }[state] || 'secondary');

// Monto escrito por el usuario: positivo y con máximo 2 decimales.
export const isValidAmount = (value) => /^\d+(\.\d{1,2})?$/.test(String(value ?? '').trim()) && Number(value) > 0;

export const EMPTY_HEADER = () => ({ id: 0, date: todayText(), employeeId: '', kind: 'ADVANCE', purpose: '', tripFrom: '', tripTo: '', amount: '' });
export const EMPTY_EXPENSE = (date = todayText()) => ({ id: 0, categoryId: '', date, description: '', documentNumber: '', supplierName: '', amount: '' });

export const headerFromAdvance = (a) => ({
  id: a.id, date: String(a.date).slice(0, 10), employeeId: String(a.employeeId), kind: a.kind, purpose: a.purpose || '', tripFrom: a.tripFrom || '', tripTo: a.tripTo || '', amount: String(a.amount)
});

// Devuelve { campo: 'clave de idioma' }; vacío = válido.
export const validateHeader = (form) => {
  const errors = {};
  if (!isDate(form.date)) errors.date = 'page.employeeAdvances.error.date';
  if (!form.employeeId) errors.employeeId = 'page.employeeAdvances.error.employee';
  if (!KINDS.includes(form.kind)) errors.kind = 'page.employeeAdvances.error.kind';
  const purpose = String(form.purpose || '').trim();
  if (purpose.length < 5 || purpose.length > 200) errors.purpose = 'page.employeeAdvances.error.purpose';
  if (form.tripFrom && !isDate(form.tripFrom)) errors.tripFrom = 'page.employeeAdvances.error.trip';
  if (form.tripTo && !isDate(form.tripTo)) errors.tripTo = 'page.employeeAdvances.error.trip';
  if (isDate(form.tripFrom) && isDate(form.tripTo) && form.tripTo < form.tripFrom) errors.tripTo = 'page.employeeAdvances.error.tripOrder';
  if (!isValidAmount(form.amount)) errors.amount = 'page.employeeAdvances.error.amount';
  return errors;
};

export const buildHeaderPayload = (form) => ({
  date: form.date, employeeId: Number(form.employeeId), kind: form.kind, purpose: String(form.purpose).trim(), tripFrom: form.tripFrom || '', tripTo: form.tripTo || '', amount: String(form.amount).trim()
});

// Gastos: una lista de filas; devuelve { [índice]: { campo: clave } }. `categories`: mapa id -> { requiresReceipt }.
export const validateExpenses = (rows, categories, { advanceDate, today = todayText() }) => {
  const errors = {};
  if (!rows.length) return { list: 'page.employeeAdvances.error.expensesRequired' };
  const oldest = isDate(advanceDate) ? dayNumber(advanceDate) - MAX_BACKDATE_DAYS : -Infinity;
  rows.forEach((r, i) => {
    const e = {};
    const category = categories.get(Number(r.categoryId));
    if (!category) e.categoryId = 'page.employeeAdvances.error.category';
    if (!isDate(r.date)) e.date = 'page.employeeAdvances.error.expenseDate';
    else if (r.date > today) e.date = 'page.employeeAdvances.error.expenseFuture';
    else if (dayNumber(r.date) < oldest) e.date = 'page.employeeAdvances.error.expenseOld';
    if (!isValidAmount(r.amount)) e.amount = 'page.employeeAdvances.error.expenseAmount';
    if (category && category.requiresReceipt && !String(r.documentNumber || '').trim()) e.documentNumber = 'page.employeeAdvances.error.receipt';
    if (Object.keys(e).length) errors[i] = e;
  });
  return errors;
};

export const buildExpensesPayload = (rows) => ({
  expenses: rows.map((r) => ({
    ...(r.id ? { id: r.id } : {}), categoryId: Number(r.categoryId), date: r.date, description: String(r.description || '').trim(), documentNumber: String(r.documentNumber || '').trim(),
    supplierName: String(r.supplierName || '').trim(), amount: String(r.amount).trim()
  }))
});

export const expensesTotal = (rows) => fromCents(rows.reduce((s, r) => s + (isValidAmount(r.amount) ? cents(r.amount) : 0), 0));

export const validateVoid = (form) => {
  const reason = String(form.reason || '').trim();
  return reason.length < 5 || reason.length > 200 ? { reason: 'page.employeeAdvances.error.voidReason' } : {};
};

export const validateCategory = (form) => {
  const errors = {};
  const name = String(form.name || '').trim();
  if (name.length < 2 || name.length > 80) errors.name = 'page.expenseCategories.error.name';
  if (!form.expenseCta) errors.expenseCta = 'page.expenseCategories.error.account';
  return errors;
};

// Qué botones corresponden. `advance` es lo guardado; sin id es un anticipo nuevo.
export const actionsFor = (advance) => {
  const saved = Boolean(advance && advance.id);
  const state = saved ? advance.state : 'DRAFT';
  const settled = Number(advance?.settledPda) > 0;
  const approved = state === 'APPROVED';
  const movements = (advance?.movements || []).length;
  const balance = cents(advance?.balance);
  return {
    edit: state === 'DRAFT',
    submit: saved && state === 'DRAFT',
    remove: saved && state === 'DRAFT',
    print: saved,
    expenses: approved && !settled,
    settle: approved && !settled && cents(advance?.paid) > 0 && (advance?.expenses || []).length > 0,
    linkPayment: approved && !settled,
    linkReturn: approved && cents(advance?.paid) > cents(advance?.returned),
    linkReimbursement: approved && settled && balance < 0,
    printSettlement: saved && (settled || (approved && (advance?.expenses || []).length > 0)),
    void: saved && ['DRAFT', 'SUBMITTED', 'APPROVED'].includes(state) && movements === 0 && !settled,
    unlink: approved || state === 'SETTLED'
  };
};

// Qué le toca a quién según el saldo (positivo: el empleado debe devolver; negativo: la empresa debe reembolsar).
export const balanceKind = (advance) => {
  if (!(Number(advance?.settledPda) > 0)) return 'open';
  const b = cents(advance.balance);
  if (b > 0) return 'return';
  if (b < 0) return 'reimburse';
  return 'even';
};
