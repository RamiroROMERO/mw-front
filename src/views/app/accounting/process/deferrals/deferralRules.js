// Diferidos y Provisiones (SPEC v2-201-sr): reglas puras de captura. El back decide todo; aquí solo se valida igual para no llamar con datos incompletos.
export const BASE_PATH = 'accounting/process/deferrals';
export const ACCOUNTS_PATH = 'accounting/settings/accountants/getSL?status=1';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (text) => {
  if (!DATE_RE.test(String(text || ''))) return false;
  const [y, m, d] = text.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
};
const centsOk = (value) => /^\d+(\.\d{1,2})?$/.test(String(value ?? '').trim()) && Number(value) > 0;

export const EMPTY_DEFERRED = { id: 0, name: '', description: '', expenseCta: '', assetCta: '', startDate: '', months: '', total: '' };
export const EMPTY_PROVISION = { id: 0, name: '', description: '', expenseCta: '', liabilityCta: '', monthlyAmount: '', validFrom: '', validTo: '' };

export const validateDeferred = (form) => {
  const errors = {};
  const name = String(form.name || '').trim();
  if (name.length < 3 || name.length > 80) errors.name = 'page.deferrals.error.name';
  if (String(form.description || '').length > 200) errors.description = 'page.deferrals.error.description';
  if (!form.expenseCta) errors.expenseCta = 'page.deferrals.error.account';
  if (!form.assetCta) errors.assetCta = 'page.deferrals.error.account';
  if (form.expenseCta && form.expenseCta === form.assetCta) errors.assetCta = 'page.deferrals.error.sameAccount';
  if (!isDate(form.startDate)) errors.startDate = 'page.deferrals.error.date';
  const months = Number(form.months);
  if (!Number.isInteger(months) || months < 1 || months > 120) errors.months = 'page.deferrals.error.months';
  if (!centsOk(form.total)) errors.total = 'page.deferrals.error.amount';
  return errors;
};

export const validateProvision = (form) => {
  const errors = {};
  const name = String(form.name || '').trim();
  if (name.length < 3 || name.length > 80) errors.name = 'page.deferrals.error.name';
  if (String(form.description || '').length > 200) errors.description = 'page.deferrals.error.description';
  if (!form.expenseCta) errors.expenseCta = 'page.deferrals.error.account';
  if (!form.liabilityCta) errors.liabilityCta = 'page.deferrals.error.account';
  if (form.expenseCta && form.expenseCta === form.liabilityCta) errors.liabilityCta = 'page.deferrals.error.sameAccount';
  if (!isDate(form.validFrom)) errors.validFrom = 'page.deferrals.error.date';
  if (form.validTo && !isDate(form.validTo)) errors.validTo = 'page.deferrals.error.date';
  if (isDate(form.validFrom) && isDate(form.validTo) && form.validTo < form.validFrom) errors.validTo = 'page.deferrals.error.range';
  if (!centsOk(form.monthlyAmount)) errors.monthlyAmount = 'page.deferrals.error.amount';
  return errors;
};

export const buildDeferredPayload = (form, locked) => (locked
  ? { name: String(form.name).trim(), description: String(form.description || '').trim() }
  : { name: String(form.name).trim(), description: String(form.description || '').trim(), expenseCta: form.expenseCta, assetCta: form.assetCta, startDate: form.startDate, months: Number(form.months), total: Number(form.total) });

export const buildProvisionPayload = (form, locked) => (locked
  ? { name: String(form.name).trim(), description: String(form.description || '').trim() }
  : { name: String(form.name).trim(), description: String(form.description || '').trim(), expenseCta: form.expenseCta, liabilityCta: form.liabilityCta, monthlyAmount: Number(form.monthlyAmount), validFrom: form.validFrom, validTo: form.validTo || '' });

// Formulario desde la fila del listado (los números pasan a texto para los campos).
export const formFromDeferred = (row) => ({ ...EMPTY_DEFERRED, ...row, months: String(row.months ?? ''), total: String(row.total ?? '') });
export const formFromProvision = (row) => ({ ...EMPTY_PROVISION, ...row, monthlyAmount: String(row.monthlyAmount ?? ''), validTo: row.validTo || '' });

// Un elemento con corridas contabilizadas solo cambia nombre y descripción; solo un elemento activo se anula.
export const isLocked = (row) => Number(row?.postedRuns) > 0;
export const canCancel = (row) => String(row?.state || '').toUpperCase() !== 'ANULADO';

// Mes de proceso: AAAA-MM, un mes ya cerrado (el back también lo exige).
export const monthOf = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
export const lastClosedMonth = (now = new Date()) => monthOf(new Date(now.getFullYear(), now.getMonth() - 1, 1));
export const validatePeriod = (period, now = new Date()) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(period || ''))) return 'page.deferrals.error.period';
  if (period > lastClosedMonth(now)) return 'page.deferrals.error.periodOpen';
  return '';
};

export const normalizeList = (resp) => (Array.isArray(resp?.data) ? resp.data : []);
export const normalizePreview = (resp) => (Array.isArray(resp?.data?.items) ? resp.data.items : []);
export const normalizeReport = (resp) => ({ deferred: Array.isArray(resp?.data?.deferred) ? resp.data.deferred : [], provisions: Array.isArray(resp?.data?.provisions) ? resp.data.provisions : [] });
export const normalizeRun = (resp) => ({ posted: resp?.data?.posted || [], existing: resp?.data?.existing || [], failed: resp?.data?.failed || [] });

export const KIND_LABEL = { DEFERRED: 'page.deferrals.kind.deferred', PROVISION: 'page.deferrals.kind.provision', PROVISION_ACCRUAL: 'page.deferrals.kind.accrual', PROVISION_REVERSAL: 'page.deferrals.kind.reversal' };
export const runVoidKind = (kind) => (kind === 'DEFERRED' ? 'DEFERRED' : 'PROVISION');
// Clave de idioma del estado (la base guarda ACTIVO/ANULADO/TERMINADO y las corridas PENDING/POSTED/FAILED/VOIDED); un estado desconocido se muestra tal cual.
export const stateLabelId = (state) => { const key = String(state || '').toLowerCase(); return ['activo', 'active', 'terminado', 'anulado', 'voided', 'pending', 'posted', 'failed'].includes(key) ? `page.deferrals.state.${key}` : ''; };
export const stateColor = (state) => ({ PENDING: 'secondary', POSTED: 'success', ACTIVE: 'success', ACTIVO: 'success', FAILED: 'danger', VOIDED: 'warning', ANULADO: 'warning', TERMINADO: 'info' }[String(state || '').toUpperCase()] || 'secondary');
