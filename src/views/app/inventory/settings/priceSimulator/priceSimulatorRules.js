// Simulador de precios (SPEC v2-208-sr). Mismas reglas del back (simulatorRules.validateParams / validateApply).
export const MODES = ['percent', 'margin'];
export const MAX_PERCENT = 500;
export const INITIAL_SIM = { mode: 'percent', value: '', levels: [1, 2, 3], typeId: 0, tradeId: 0, productCode: '' };

export const validateSimulation = (form) => {
  const errors = {};
  const value = Number(String(form.value).trim());
  if (String(form.value).trim() === '' || !Number.isFinite(value)) errors.value = 'priceSimulator.error.value';
  else if (form.mode === 'percent' && (value < -90 || value > MAX_PERCENT)) errors.value = 'priceSimulator.error.percent';
  else if (form.mode === 'margin' && (value <= 0 || value >= 100)) errors.value = 'priceSimulator.error.margin';
  if (!Array.isArray(form.levels) || form.levels.length === 0) errors.levels = 'priceSimulator.error.levels';
  return errors;
};

export const buildParams = (form) => ({
  mode: form.mode, value: Number(form.value), levels: [...form.levels].sort().join(','),
  ...(Number(form.typeId) > 0 ? { typeId: Number(form.typeId) } : {}),
  ...(Number(form.tradeId) > 0 ? { tradeId: Number(form.tradeId) } : {}),
  ...(String(form.productCode || '').trim() ? { productCode: String(form.productCode).trim() } : {})
});

export const toggleLevel = (levels, level) => (levels.includes(level) ? levels.filter((l) => l !== level) : [...levels, level].sort());

export const validateReason = (reason) => {
  const len = String(reason || '').trim().length;
  return len < 3 || len > 200 ? 'priceSimulator.error.reason' : null;
};

export const buildApplyBody = (reason, excluded) => ({ reason: String(reason).trim(), excludedDistIds: [...excluded] });

export const money = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
