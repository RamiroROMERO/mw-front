// Presupuesto por versiones (SPEC v2-211-sr, B-07): reglas puras de captura. El back valida y decide todo; aquí solo se valida igual para no llamar con datos incompletos.
export const BASE_PATH = 'accounting/process/budgetPlanning';
export const ACCOUNTS_PATH = 'accounting/settings/accountants/getSL?status=1';
export const RESULT_TYPES = ['Ingresos', 'Costos', 'Gastos'];
export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const MAX_LINES = 2000;

const money = (value) => value === '' || value == null || /^\d+(\.\d{1,2})?$/.test(String(value).trim());
const cents = (value) => (value === '' || value == null ? 0 : Math.round(Number(value) * 100));

export const EMPTY_VERSION = { id: 0, year: new Date().getFullYear() + 1, name: '', kind: 'ORIGINAL', notes: '', baseVersionId: 0, adjustPercent: '', fromActualYear: false };
export const emptyLine = () => ({ accountCode: '', note: '', ...Object.fromEntries(MONTHS.map((m) => [`month${m}`, ''])) });

export const validateVersion = (form) => {
  const errors = {};
  const year = Number(form.year);
  if (!Number.isInteger(year) || year < 2000 || year > 2100) errors.year = 'page.budgetPlanning.error.year';
  if (String(form.name || '').trim().length < 3 || String(form.name).length > 80) errors.name = 'page.budgetPlanning.error.name';
  if (!['ORIGINAL', 'REVISED'].includes(form.kind)) errors.kind = 'page.budgetPlanning.error.kind';
  if (String(form.notes || '').length > 500) errors.notes = 'page.budgetPlanning.error.notes';
  if (form.adjustPercent !== '' && form.adjustPercent != null && !/^-?\d+(\.\d{1,2})?$/.test(String(form.adjustPercent))) errors.adjustPercent = 'page.budgetPlanning.error.percent';
  return errors;
};

export const lineTotal = (line) => MONTHS.reduce((sum, m) => sum + cents(line[`month${m}`]), 0) / 100;
export const linesTotal = (lines) => (lines || []).reduce((sum, l) => sum + Math.round(lineTotal(l) * 100), 0) / 100;

export const validateLines = (lines) => {
  if (!lines || lines.length === 0) return 'page.budgetPlanning.error.noLines';
  if (lines.length > MAX_LINES) return 'page.budgetPlanning.error.tooMany';
  const seen = new Set();
  for (const l of lines) {
    if (!l.accountCode) return 'page.budgetPlanning.error.line';
    if (seen.has(l.accountCode)) return 'page.budgetPlanning.error.duplicated';
    seen.add(l.accountCode);
    if (!MONTHS.every((m) => money(l[`month${m}`]))) return 'page.budgetPlanning.error.amount';
    if (String(l.note || '').length > 150) return 'page.budgetPlanning.error.line';
  }
  return null;
};

export const buildCreatePayload = (form) => {
  const body = { year: Number(form.year), name: String(form.name).trim(), kind: form.kind, notes: String(form.notes || '').trim() };
  if (Number(form.baseVersionId) > 0) body.baseVersionId = Number(form.baseVersionId);
  if (form.adjustPercent !== '' && form.adjustPercent != null) body.adjustPercent = Number(form.adjustPercent);
  if (form.fromActualYear) body.fromActualYear = true;
  return body;
};

export const buildLinesPayload = (lines) => ({
  lines: lines.map((l) => ({ accountCode: l.accountCode, centerId: Number(l.centerId) || 0, note: String(l.note || '').trim(), ...Object.fromEntries(MONTHS.map((m) => [`month${m}`, Number(l[`month${m}`]) || 0])) })),
});

export const linesFromDetail = (detail) => (detail?.lines || []).map((l) => ({
  accountCode: l.accountCode, accountName: l.accountName, centerId: l.centerId || 0, note: l.note || '',
  ...Object.fromEntries(MONTHS.map((m) => [`month${m}`, Number(l[`month${m}`]) ? String(Number(l[`month${m}`])) : ''])),
}));

export const isEditable = (row) => String(row?.state || '') === 'DRAFT';
export const canSubmit = (row) => isEditable(row);
export const canMakeOfficial = (row) => String(row?.state || '') === 'APPROVED' && !row?.isOfficial;
export const canReopen = (row) => String(row?.state || '') === 'APPROVED' && !row?.isOfficial;
export const stateColor = (state) => ({ DRAFT: 'secondary', SUBMITTED: 'warning', APPROVED: 'success', SUPERSEDED: 'dark' }[String(state || '')] || 'secondary');
export const filterResultAccounts = (items) => (items || []).filter((a) => RESULT_TYPES.includes(a.tipocta) && Number(a.opera) === 1);
export const normalizeList = (resp) => (Array.isArray(resp?.data) ? resp.data : []);
export const normalizeDetail = (resp) => resp?.data || null;
export const comparisonExportRequest = (kind, year, versionId, month) => ({ url: `${BASE_PATH}/comparison/${kind}`, params: { year, versionId, month } });
export const comparisonRequest = (year, versionId, month) => ({ url: `${BASE_PATH}/comparison`, params: { year, versionId, month } });
