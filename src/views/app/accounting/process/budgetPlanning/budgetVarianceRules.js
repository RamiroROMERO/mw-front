// Justificación de variaciones del presupuesto (SPEC v2-214-sr, B-08): reglas puras de captura. El back decide qué variaciones se justifican; aquí solo se valida igual.
export const VARIANCE_PATH = 'accounting/process/budgetVariance';
export const MIN_JUSTIFICATION = 10;
export const MAX_JUSTIFICATION = 500;

const amount = (value) => value === '' || value == null || /^\d+(\.\d{1,2})?$/.test(String(value).trim());

export const validateConfig = (form) => {
  const errors = {};
  const pct = String(form.thresholdPct ?? '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(pct) || Number(pct) > 1000) errors.thresholdPct = 'page.budgetVariance.error.threshold';
  if (!amount(form.minAmount)) errors.minAmount = 'page.budgetVariance.error.minAmount';
  return errors;
};

export const validateJustification = (text) => {
  const len = String(text || '').trim().length;
  return len < MIN_JUSTIFICATION || len > MAX_JUSTIFICATION ? 'page.budgetVariance.error.justification' : '';
};

export const buildConfigPayload = (form) => ({ thresholdPct: String(form.thresholdPct).trim(), minAmount: String(form.minAmount === '' ? 0 : form.minAmount).trim(), responsibleId: Number(form.responsibleId) || 0 });
export const buildJustifyPayload = (item, text) => ({ accountCode: item.accountCode, centerId: item.centerId, month: item.month, justification: String(text).trim() });
export const configToForm = (config) => ({ thresholdPct: String(config?.thresholdPct ?? 10), minAmount: String(config?.minAmount ?? 0), responsibleId: Number(config?.responsibleId) || 0 });
export const userOptions = (rows) => (Array.isArray(rows) ? rows : []).map((r) => ({ value: Number(r.id), label: r.name }));
