// Reglas del motor de comisiones (SPEC v2-206-sr). El back calcula todo; aquí solo se valida antes de enviar y se leen respuestas de forma segura.
export const BASE_PATH = 'billing/process/commissions';
export const STATES = { DRAFT: 'DRAFT', APPROVED: 'APPROVED', PAID: 'PAID' };

export const currentPeriod = (today = new Date()) => `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
export const isValidPeriod = (period) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(period || ''));
export const isFuturePeriod = (period, today = new Date()) => String(period) > currentPeriod(today);

export const validatePeriod = (period, today = new Date()) => {
  if (!isValidPeriod(period)) return 'page.commissions.error.period';
  if (isFuturePeriod(period, today)) return 'page.commissions.error.periodFuture';
  return '';
};

export const validateTier = (form) => {
  const errors = {};
  const from = Number(form.fromAmount);
  const extra = Number(form.extraPercent);
  if (String(form.fromAmount ?? '').trim() === '' || !Number.isFinite(from) || from < 0) errors.fromAmount = 'page.commissions.error.tierFrom';
  if (String(form.extraPercent ?? '').trim() === '' || !Number.isFinite(extra) || extra <= 0 || extra > 100) errors.extraPercent = 'page.commissions.error.tierPercent';
  return errors;
};

export const validateExpenseAccount = (code) => (String(code ?? '').trim() === '' ? 'page.commissions.error.account' : '');

// Acciones permitidas por estado de la liquidación.
export const runActions = (run, { canManage }) => {
  const state = run?.state;
  return {
    approve: Boolean(canManage && state === STATES.DRAFT),
    pay: Boolean(canManage && state === STATES.APPROVED),
    undo: Boolean(canManage && state !== STATES.PAID)
  };
};

export const normalizePreview = (data) => ({
  period: data?.period || '',
  lines: Array.isArray(data?.lines) ? data.lines : [],
  total: Number(data?.total) || 0,
  existing: data?.existing || null,
  duplicateCodes: Array.isArray(data?.duplicateCodes) ? data.duplicateCodes : []
});

export const stateLabelId = (state) => `page.commissions.state.${String(state || 'DRAFT').toLowerCase()}`;

export const buildStatementQuery = (format, sellerCode) => ({ format, sellerCode: sellerCode || undefined });
