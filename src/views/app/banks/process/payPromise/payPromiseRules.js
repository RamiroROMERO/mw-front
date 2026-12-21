// Promesa de Pago (SPEC v2-217-sr): reglas puras del front. Todo el cálculo de dinero va en centavos.
export const BASE_PATH = 'banks/process/payPromise';
export const PRIVILEGE = '05.02.013';
export const SIGN_PRIVILEGE = '99.05.004';
export const REQUEST_PRIVILEGE = '05.02.004';
export const STATES = ['DRAFT', 'SIGNED', 'CLOSED', 'VOIDED'];
export const REQUEST_TYPES = { CHECK: 1, TRANSFER: 3 };

const pad2 = (n) => String(n).padStart(2, '0');
export const todayText = (now = new Date()) => `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
const cents = (value) => Math.round((Number(value) || 0) * 100);
export const fromCents = (value) => Math.round(value) / 100;
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));

export const stateColor = (state) => ({ DRAFT: 'secondary', SIGNED: 'primary', CLOSED: 'success', VOIDED: 'danger' }[state] || 'secondary');

// Monto escrito por el usuario: positivo y con máximo 2 decimales.
export const isValidAmount = (value) => /^\d+(\.\d{1,2})?$/.test(String(value ?? '').trim()) && Number(value) > 0;

export const EMPTY_HEADER = () => ({ id: 0, date: todayText(), title: '', notes: '' });

// Facturas seleccionadas: mapa { [cxpId]: { cxpId, providerId, providerName, documentCode, dueDate, balance, available, amount } }.
export const toggleSelection = (selected, row) => {
  const next = { ...selected };
  if (next[row.id]) { delete next[row.id]; return next; }
  next[row.id] = { cxpId: row.id, providerId: row.providerId, providerName: row.providerName, documentCode: row.documentCode, dueDate: row.dueDate, balance: row.balance, available: row.available, amount: String(row.available) };
  return next;
};

export const selectionFromLines = (lines = [], payables = []) => {
  const byId = new Map(payables.map((p) => [p.id, p]));
  return Object.fromEntries(lines.map((l) => [l.cxpId, {
    cxpId: l.cxpId, providerId: l.providerId, providerName: l.providerName, documentCode: l.documentCode, dueDate: l.dueDate, balance: l.currentBalance,
    available: byId.has(l.cxpId) ? byId.get(l.cxpId).available : l.amount, amount: String(l.amount)
  }]));
};

export const selectionList = (selected) => Object.values(selected || {});

// Resumen por proveedor de lo seleccionado, con total exacto.
export const groupSelection = (selected) => {
  const map = new Map();
  selectionList(selected).forEach((s) => {
    if (!map.has(s.providerId)) map.set(s.providerId, { providerId: s.providerId, providerName: s.providerName, count: 0, totalCents: 0, lines: [] });
    const g = map.get(s.providerId);
    g.count += 1;
    g.totalCents += cents(s.amount);
    g.lines.push(s);
  });
  return [...map.values()].sort((a, b) => String(a.providerName).localeCompare(String(b.providerName), 'es')).map(({ totalCents, ...g }) => ({ ...g, total: fromCents(totalCents) }));
};

export const selectionTotal = (selected) => fromCents(selectionList(selected).reduce((sum, s) => sum + cents(s.amount), 0));

export const validateHeader = (header, selected) => {
  const errors = {};
  if (!isDate(header.date)) errors.date = 'page.payPromise.error.date';
  if (String(header.title || '').length > 100) errors.title = 'page.payPromise.error.title';
  if (String(header.notes || '').length > 300) errors.notes = 'page.payPromise.error.notes';
  const list = selectionList(selected);
  if (!list.length) errors.lines = 'page.payPromise.error.noLines';
  else if (list.some((s) => !isValidAmount(s.amount))) errors.lines = 'page.payPromise.error.amount';
  else if (list.some((s) => cents(s.amount) > cents(s.available))) errors.lines = 'page.payPromise.error.exceeds';
  return errors;
};

export const buildPayload = (header, selected) => ({
  date: header.date, title: String(header.title || '').trim(), notes: String(header.notes || '').trim(),
  lines: selectionList(selected).map((s) => ({ cxpId: s.cxpId, amount: String(s.amount).trim() }))
});

export const validateSign = (form) => {
  const errors = {};
  const by = String(form.signedBy || '').trim();
  if (by.length < 3 || by.length > 80) errors.signedBy = 'page.payPromise.error.signedBy';
  if (!isDate(form.signedDate)) errors.signedDate = 'page.payPromise.error.signedDate';
  return errors;
};

export const validateVoid = (form) => {
  const reason = String(form.reason || '').trim();
  return reason.length < 5 || reason.length > 200 ? { reason: 'page.payPromise.error.reason' } : {};
};

// Qué botones corresponden según el estado y los permisos.
export const actionsFor = (promise, { canSign = false, canRequest = false } = {}) => {
  const state = promise?.state;
  const saved = Boolean(promise?.id);
  const hasRequests = Boolean(promise?.hasRequests);
  return {
    edit: !saved || state === 'DRAFT',
    print: saved,
    sign: saved && state === 'DRAFT' && canSign,
    unsign: saved && state === 'SIGNED' && !hasRequests && canSign,
    void: saved && (state === 'DRAFT' || state === 'SIGNED') && !hasRequests,
    remove: saved && state === 'DRAFT',
    generate: saved && state === 'SIGNED' && canRequest && (promise.providers || []).some((p) => p.pending > 0)
  };
};

// Proveedores con facturas sin solicitud todavía (los que el modal de generar ofrece).
export const pendingProviders = (promise) => (promise?.providers || []).filter((p) => p.pending > 0);

export const validateGenerate = (form, providers) => {
  const errors = {};
  if (![REQUEST_TYPES.CHECK, REQUEST_TYPES.TRANSFER].includes(Number(form.typeId))) errors.typeId = 'page.payPromise.error.type';
  if (form.scope === 'PROVIDER' && !Number(form.providerId)) errors.providerId = 'page.payPromise.error.provider';
  if (Number(form.typeId) === REQUEST_TYPES.TRANSFER) {
    const target = form.scope === 'PROVIDER' ? providers.filter((p) => p.providerId === Number(form.providerId)) : providers;
    const missing = target.filter((p) => (p.accounts || []).length > 1 && !form.bankAccounts?.[p.providerId]);
    if (missing.length) errors.bankAccounts = 'page.payPromise.error.chooseAccount';
  }
  return errors;
};

export const buildGeneratePayload = (form) => ({
  scope: form.scope, providerId: form.scope === 'PROVIDER' ? Number(form.providerId) : 0, typeId: Number(form.typeId),
  bankAccounts: Object.fromEntries(Object.entries(form.bankAccounts || {}).filter(([, v]) => Number(v) > 0).map(([k, v]) => [k, Number(v)]))
});
