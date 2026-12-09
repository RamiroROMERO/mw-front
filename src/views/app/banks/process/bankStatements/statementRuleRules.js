// Reglas puras de "Reglas y lotes" de estados de cuenta (SPEC ERP-CRM-21). Mismas validaciones que el back (el back decide).
export const RULE_TYPES = ['DEBIT_NOTE', 'WITHDRAWAL', 'TRANSFER', 'CREDIT_NOTE', 'DEPOSIT'];
export const RULE_DIRECTION = { DEBIT_NOTE: 'D', WITHDRAWAL: 'D', TRANSFER: 'D', CREDIT_NOTE: 'C', DEPOSIT: 'C' };
export const MIN_TEXT = 3;
export const MAX_BATCH = 200;

export const normalizeText = (value) => String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

export const emptyRule = () => ({
  id: 0, name: '', text: '', bankCode: '', docType: '', documentCode: '', accountCode: '', partyName: '', description: '', priority: '100'
});

export const ruleToForm = (rule) => ({
  id: rule.id, name: rule.name, text: rule.text, bankCode: rule.bankCode || '', docType: rule.docType, documentCode: rule.documentCode,
  accountCode: rule.accountCode, partyName: rule.partyName || '', description: rule.description || '', priority: String(rule.priority ?? 100)
});

// Errores por campo (claves de traducción); vacío = válido.
export const validateRuleForm = (form) => {
  const errors = {};
  if (!String(form.name || '').trim()) errors.name = 'page.bankStatements.rules.error.name';
  if (normalizeText(form.text).length < MIN_TEXT || String(form.text).length > 80) errors.text = 'page.bankStatements.rules.error.text';
  if (!RULE_TYPES.includes(form.docType)) errors.docType = 'page.bankStatements.rules.error.docType';
  if (!form.documentCode) errors.documentCode = 'page.bankStatements.rules.error.documentCode';
  if (!form.accountCode) errors.accountCode = 'page.bankStatements.rules.error.accountCode';
  const priority = Number(form.priority);
  if (form.priority === '' || !Number.isInteger(priority) || priority < 1 || priority > 9999) errors.priority = 'page.bankStatements.rules.error.priority';
  return errors;
};

export const buildRuleBody = (form, costCenters = []) => ({
  name: String(form.name).trim(),
  text: String(form.text).trim(),
  bankCode: form.bankCode || '',
  docType: form.docType,
  documentCode: form.documentCode,
  accountCode: form.accountCode,
  partyName: String(form.partyName || '').trim(),
  description: String(form.description || '').trim(),
  priority: Number(form.priority),
  costCenters
});

// Filas de la vista previa que se marcan al abrir: todas las que tienen regla (hasta el máximo del lote).
export const defaultSelection = (rows) => (rows || []).filter((r) => r.rule).slice(0, MAX_BATCH).map((r) => r.lineId);

export const toggleSelection = (selected, lineId, rows) => {
  if (selected.includes(lineId)) return selected.filter((id) => id !== lineId);
  const row = (rows || []).find((r) => r.lineId === lineId);
  if (!row || !row.rule || selected.length >= MAX_BATCH) return selected;
  return [...selected, lineId];
};

// Total de lo seleccionado, en centavos enteros (nunca suma flotantes) y por lado.
export const selectionTotals = (rows, selected) => {
  const totals = { D: 0, C: 0, count: 0 };
  (rows || []).forEach((r) => {
    if (!selected.includes(r.lineId)) return;
    totals[r.direction] += Math.round(Number(r.amount) * 100);
    totals.count += 1;
  });
  return { debit: totals.D / 100, credit: totals.C / 100, count: totals.count };
};

// Texto corto del resultado del lote.
export const resultCounts = (result) => ({
  created: (result?.created || []).length,
  failed: (result?.failed || []).length,
  skipped: (result?.skipped || []).length
});
