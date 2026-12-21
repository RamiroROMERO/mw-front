// Rentabilidad por capas (SPEC v2-220-sr): reglas puras del front. El servidor calcula todo; aquí solo la consulta y las cuentas elegidas.
export const BASE_PATH = 'billing/reports/profitability';
export const SETTINGS_PRIVILEGE = '01.01.016';
export const ACCOUNTS_PATH = 'accounting/settings/accountants/getSL?status=1';
export const GROUPS = ['customer', 'product'];
export const MAX_RANGE_DAYS = 366;
export const MAX_SCREEN_ROWS = 500;

export const COLUMNS = ['gross', 'discount', 'returns', 'otherNotes', 'netSales', 'cost', 'grossMargin', 'grossPct', 'commissions', 'selling', 'contribution', 'operating', 'net', 'netPct'];
export const PERCENT_COLUMNS = ['grossPct', 'netPct'];

const pad2 = (n) => String(n).padStart(2, '0');
export const defaultForm = (now = new Date()) => ({ type: 'customer', dateStart: `${now.getFullYear()}-01-01`, dateEnd: `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}` });
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));
const days = (from, to) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000);

export const validateForm = (form) => {
  const errors = {};
  if (!isDate(form.dateStart)) errors.dateStart = 'page.profitability.error.date';
  if (!isDate(form.dateEnd)) errors.dateEnd = 'page.profitability.error.date';
  else if (isDate(form.dateStart) && form.dateEnd < form.dateStart) errors.dateEnd = 'page.profitability.error.order';
  else if (isDate(form.dateStart) && days(form.dateStart, form.dateEnd) > MAX_RANGE_DAYS) errors.dateEnd = 'page.profitability.error.range';
  return errors;
};

export const buildRequest = (form, format) => ({
  url: `${BASE_PATH}/${form.type}`,
  params: { dateStart: form.dateStart, dateEnd: form.dateEnd, ...(format ? { format } : {}) }
});

export const normalizeReport = (data) => ({ rows: Array.isArray(data?.rows) ? data.rows : [], totals: data?.totals || {} });

// Cuentas: agregar y quitar sin repetir; una cuenta no puede estar en las dos listas.
export const addAccount = (accounts, layer, code) => {
  if (!code || accounts.selling.includes(code) || accounts.operating.includes(code)) return accounts;
  return { ...accounts, [layer]: [...accounts[layer], code] };
};
export const removeAccount = (accounts, layer, code) => ({ ...accounts, [layer]: accounts[layer].filter((c) => c !== code) });
export const accountsFromApi = (data) => ({ selling: (data?.selling || []).map((a) => a.code), operating: (data?.operating || []).map((a) => a.code) });
