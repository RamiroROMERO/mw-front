// Préstamos bancarios (SPEC v2-202-sr): reglas puras de captura. El back decide todo; aquí solo se valida igual para no llamar con datos incompletos.
export const BASE_PATH = 'accounting/process/loans';
export const ACCOUNTS_PATH = 'accounting/settings/accountants/getSL?status=1';
export const MAX_TERM = 480;
export const METHODS = [{ id: 'LEVEL', name: 'page.loans.method.LEVEL' }, { id: 'FIXED_PRINCIPAL', name: 'page.loans.method.FIXED_PRINCIPAL' }];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const isDate = (text) => {
  if (!DATE_RE.test(String(text || ''))) return false;
  const [y, m, d] = text.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
};
const amountOk = (value) => /^\d+(\.\d{1,2})?$/.test(String(value ?? '').trim()) && Number(value) > 0;
const rateOk = (value) => /^\d+(\.\d{1,4})?$/.test(String(value ?? '').trim()) && Number(value) >= 0 && Number(value) <= 100;

export const EMPTY_LOAN = { id: 0, name: '', lender: '', contractNumber: '', principal: '', annualRate: '', termMonths: '', method: 'LEVEL', disbursementDate: '', firstDueDate: '', bankCta: '', shortCta: '', longCta: '', interestCta: '' };
const ACCOUNT_FIELDS = ['bankCta', 'shortCta', 'longCta', 'interestCta'];

export const validateLoan = (form) => {
  const errors = {};
  const name = String(form.name || '').trim();
  if (name.length < 3 || name.length > 80) errors.name = 'page.loans.error.name';
  const lender = String(form.lender || '').trim();
  if (lender.length < 2 || lender.length > 80) errors.lender = 'page.loans.error.lender';
  if (String(form.contractNumber || '').length > 40) errors.contractNumber = 'page.loans.error.contract';
  if (!amountOk(form.principal)) errors.principal = 'page.loans.error.amount';
  if (!rateOk(form.annualRate)) errors.annualRate = 'page.loans.error.rate';
  const term = Number(form.termMonths);
  if (!Number.isInteger(term) || term < 1 || term > MAX_TERM) errors.termMonths = 'page.loans.error.term';
  if (!METHODS.some((m) => m.id === form.method)) errors.method = 'page.loans.error.method';
  if (!isDate(form.disbursementDate)) errors.disbursementDate = 'page.loans.error.date';
  if (!isDate(form.firstDueDate)) errors.firstDueDate = 'page.loans.error.date';
  if (isDate(form.disbursementDate) && isDate(form.firstDueDate) && form.firstDueDate <= form.disbursementDate) errors.firstDueDate = 'page.loans.error.firstDue';
  ACCOUNT_FIELDS.forEach((field) => { if (!form[field]) errors[field] = 'page.loans.error.account'; });
  const filled = ACCOUNT_FIELDS.map((field) => form[field]).filter(Boolean);
  if (new Set(filled).size !== filled.length) ACCOUNT_FIELDS.forEach((field) => { if (form[field] && filled.filter((v) => v === form[field]).length > 1) errors[field] = 'page.loans.error.sameAccount'; });
  return errors;
};

export const buildLoanPayload = (form) => ({
  name: String(form.name).trim(),
  lender: String(form.lender).trim(),
  contractNumber: String(form.contractNumber || '').trim(),
  principal: Number(form.principal),
  annualRate: Number(form.annualRate),
  termMonths: Number(form.termMonths),
  method: form.method,
  disbursementDate: form.disbursementDate,
  firstDueDate: form.firstDueDate,
  bankCta: form.bankCta,
  shortCta: form.shortCta,
  longCta: form.longCta,
  interestCta: form.interestCta,
});

export const formFromLoan = (row) => ({ ...EMPTY_LOAN, ...row, principal: String(row.principal ?? ''), annualRate: String(row.annualRate ?? ''), termMonths: String(row.termMonths ?? '') });

// Con una cuota contabilizada la tabla está congelada (el back responde loan.locked); solo un préstamo no anulado se cancela o se desembolsa.
export const isLocked = (row) => Number(row?.postedInstallments) > 0;
export const canCancel = (row) => String(row?.state || '').toUpperCase() !== 'ANULADO';
export const canDisburse = (row) => canCancel(row) && !row?.disbursed;

// Mes de proceso: AAAA-MM, un mes ya cerrado (el back también lo exige).
export const monthOf = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
export const lastClosedMonth = (now = new Date()) => monthOf(new Date(now.getFullYear(), now.getMonth() - 1, 1));
export const validatePeriod = (period, now = new Date()) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(period || ''))) return 'page.loans.error.period';
  if (period > lastClosedMonth(now)) return 'page.loans.error.periodOpen';
  return '';
};

export const normalizeList = (resp) => (Array.isArray(resp?.data) ? resp.data : []);
export const normalizeDetail = (resp) => ({ loan: resp?.data || null, installments: Array.isArray(resp?.data?.installments) ? resp.data.installments : [], runs: Array.isArray(resp?.data?.runs) ? resp.data.runs : [] });
export const normalizeSchedule = (resp) => (Array.isArray(resp?.data?.installments) ? resp.data.installments : []);
export const normalizePreview = (resp) => (Array.isArray(resp?.data?.items) ? resp.data.items : []);
export const normalizeRun = (resp) => ({ posted: resp?.data?.posted || [], existing: resp?.data?.existing || [], failed: resp?.data?.failed || [] });
export const normalizeReport = (resp) => (Array.isArray(resp?.data?.loans) ? resp.data.loans : []);

export const KIND_LABEL = { INSTALLMENT: 'page.loans.kind.installment', RECLASS: 'page.loans.kind.reclass', DISBURSE: 'page.loans.kind.disbursement' };
// Clave de idioma del estado (la base guarda ACTIVO/TERMINADO/ANULADO y las cuotas y corridas PENDING/POSTED/FAILED/VOIDED); un estado desconocido se muestra tal cual.
export const stateLabelId = (state) => { const key = String(state || '').toLowerCase(); return ['activo', 'active', 'terminado', 'anulado', 'voided', 'pending', 'posted', 'failed', 'pagado'].includes(key) ? `page.loans.state.${key}` : ''; };
export const stateColor = (state) => ({ PENDING: 'secondary', POSTED: 'success', ACTIVE: 'success', ACTIVO: 'success', FAILED: 'danger', VOIDED: 'warning', ANULADO: 'warning', TERMINADO: 'info', PAGADO: 'info' }[String(state || '').toUpperCase()] || 'secondary');
export const reportRequest = (period, format) => ({ url: `${BASE_PATH}/report`, params: { period, format }, fileName: format === 'xlsx' ? 'Prestamos.xlsx' : 'Prestamos.pdf' });
