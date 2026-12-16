// Conciliación de cuentas de balance (SPEC v2-203-sr): reglas puras de captura. El back calcula el saldo del mayor y decide todo; aquí solo se valida igual para no llamar con datos incompletos.
export const BASE_PATH = 'accounting/process/accountReconciliation';
export const ACCOUNTS_PATH = 'accounting/settings/accountants/getSL?status=1';
export const BALANCE_TYPES = ['Activo', 'Pasivo', 'Capital'];
export const MAX_ITEMS = 500;
export const ATTACHMENT_TYPE = 'ACCOUNT_RECON';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const isDate = (text) => {
  if (!DATE_RE.test(String(text || ''))) return false;
  const [y, m, d] = text.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
};
const money = (value) => /^-?\d+(\.\d{1,2})?$/.test(String(value ?? '').trim());
const cents = (value) => Math.round(Number(value) * 100);

export const todayText = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
export const EMPTY_ITEM = { itemDate: '', reference: '', description: '', amount: '' };
export const EMPTY_RECON = { id: 0, accountCode: '', cutoffDate: '', supportBalance: '', supportSource: '', notes: '', items: [] };

export const validateRecon = (form, now = new Date()) => {
  const errors = {};
  if (!form.accountCode) errors.accountCode = 'page.accountRecon.error.account';
  if (!isDate(form.cutoffDate)) errors.cutoffDate = 'page.accountRecon.error.cutoff';
  else if (form.cutoffDate > todayText(now)) errors.cutoffDate = 'page.accountRecon.error.cutoffFuture';
  if (!money(form.supportBalance)) errors.supportBalance = 'page.accountRecon.error.amount';
  if (String(form.supportSource || '').trim().length < 3 || String(form.supportSource).length > 150) errors.supportSource = 'page.accountRecon.error.source';
  if (String(form.notes || '').length > 500) errors.notes = 'page.accountRecon.error.notes';
  const items = form.items || [];
  if (items.length > MAX_ITEMS) errors.items = 'page.accountRecon.error.items';
  const bad = items.find((it) => !isDate(it.itemDate) || (isDate(form.cutoffDate) && it.itemDate > form.cutoffDate) || String(it.description || '').trim().length < 2 || String(it.description).length > 150 || String(it.reference || '').length > 40 || !money(it.amount) || cents(it.amount) === 0);
  if (bad) errors.items = 'page.accountRecon.error.item';
  return errors;
};

export const buildPayload = (form) => ({
  accountCode: form.accountCode,
  cutoffDate: form.cutoffDate,
  supportBalance: String(form.supportBalance).trim(),
  supportSource: String(form.supportSource).trim(),
  notes: String(form.notes || '').trim(),
  items: (form.items || []).map((it) => ({ date: it.itemDate, reference: String(it.reference || '').trim(), description: String(it.description).trim(), amount: String(it.amount).trim() })),
});

export const formFromRecon = (row) => ({
  ...EMPTY_RECON, ...row,
  supportBalance: String(row.supportBalance ?? ''),
  items: (row.items || []).map((it) => ({ itemDate: it.itemDate, reference: it.reference || '', description: it.description || '', amount: String(it.amount ?? '') })),
});

// Diferencia en vivo (centavos): mayor - soporte - partidas conciliatorias. Solo informativa: el back la recalcula.
export const liveSummary = (ledgerBalance, form) => {
  const diff = cents(ledgerBalance) - (money(form.supportBalance) ? cents(form.supportBalance) : 0);
  const explained = (form.items || []).reduce((sum, it) => sum + (money(it.amount) ? cents(it.amount) : 0), 0);
  return { difference: diff / 100, explained: explained / 100, unexplained: (diff - explained) / 100, balanced: diff - explained === 0 };
};

export const isEditable = (row) => String(row?.state || '') === 'OPEN';
export const canPrepare = (row) => isEditable(row) && row?.balanced === true;
export const canApprove = (row, userId) => String(row?.state || '') === 'PREPARED' && Number(row?.preparerId) !== Number(userId);
export const canReopen = (row) => ['PREPARED', 'APPROVED'].includes(String(row?.state || ''));
export const stateColor = (state) => ({ OPEN: 'secondary', PREPARED: 'warning', APPROVED: 'success' }[String(state || '')] || 'secondary');
export const filterBalanceAccounts = (items) => (items || []).filter((a) => BALANCE_TYPES.includes(a.tipocta));
export const normalizeList = (resp) => (Array.isArray(resp?.data) ? resp.data : []);
export const normalizeDetail = (resp) => resp?.data || null;
export const reportRequest = (cutoffDate, format) => ({ url: `${BASE_PATH}/report`, params: { cutoffDate, format }, fileName: format === 'xlsx' ? 'ConciliacionCuentas.xlsx' : 'ConciliacionCuentas.pdf' });
