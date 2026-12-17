// Reglas de Contratos y facturación recurrente (SPEC v2-207-sr). El back valida y genera; aquí solo se valida antes de enviar y se leen respuestas de forma segura.
export const BASE_PATH = 'billing/process/contracts';
export const PERIOD_OPTIONS = [1, 2, 3, 6, 12];
export const periodLabelId = (months) => `page.contracts.period.${Number(months)}`;
export const stateLabelId = (state) => `page.contracts.state.${String(state || 'ACTIVE').toLowerCase()}`;
export const runLabelId = (state) => `page.contracts.run.${String(state || 'DONE').toLowerCase()}`;

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
export const isDate = (v) => {
  const m = DATE_RE.exec(String(v ?? ''));
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]);
};
export const todayText = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

export const emptyContract = () => ({
  id: 0, name: '', customerId: '', documentCode: '', sellerId: 0, periodMonths: 1, issueDay: 1, startDate: '', endDate: '',
  requireApproval: false, notifyEmail: '', notes: '', areaId: '', storeId: ''
});

export const validateHeader = (f) => {
  const e = {};
  const name = String(f.name ?? '').trim();
  if (name.length < 3 || name.length > 80) e.name = 'page.contracts.error.name';
  if (!(Number(f.customerId) > 0)) e.customerId = 'page.contracts.error.customer';
  if (!String(f.documentCode ?? '').trim()) e.documentCode = 'page.contracts.error.document';
  if (!PERIOD_OPTIONS.includes(Number(f.periodMonths))) e.periodMonths = 'page.contracts.error.period';
  const day = Number(f.issueDay);
  if (!Number.isInteger(day) || day < 1 || day > 28) e.issueDay = 'page.contracts.error.issueDay';
  if (!isDate(f.startDate)) e.startDate = 'page.contracts.error.startDate';
  if (f.endDate && (!isDate(f.endDate) || String(f.endDate) < String(f.startDate))) e.endDate = 'page.contracts.error.endDate';
  const email = String(f.notifyEmail ?? '').trim();
  if (email && !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email)) e.notifyEmail = 'page.contracts.error.email';
  if (String(f.notes ?? '').length > 300) e.notes = 'page.contracts.error.notes';
  return e;
};

export const validateLines = (lines) => {
  if (!Array.isArray(lines) || !lines.length) return 'page.contracts.error.linesRequired';
  for (const l of lines) {
    const qty = Number(l.qty);
    if (!(qty > 0) || !/^\d+(\.\d{1,2})?$/.test(String(l.qty))) return 'page.contracts.error.qty';
    if (!(Number(l.price) > 0)) return 'page.contracts.error.price';
    const dp = Number(l.discountPercent || 0);
    const tp = Number(l.taxPercent || 0);
    if (!(dp >= 0 && dp <= 100) || !(tp >= 0 && tp <= 100)) return 'page.contracts.error.percent';
  }
  return '';
};

export const validateAdjustment = (f, today = todayText()) => {
  const e = {};
  if (!isDate(f.effectiveDate) || String(f.effectiveDate) < today) e.effectiveDate = 'page.contracts.error.adjDate';
  const p = Number(f.percent);
  if (!Number.isFinite(p) || p === 0 || p < -90 || p > 500 || !/^-?\d+(\.\d{1,2})?$/.test(String(f.percent ?? ''))) e.percent = 'page.contracts.error.adjPercent';
  return e;
};

// Línea nueva desde una fila del buscador de productos de Facturación (una fila por unidad de salida).
export const lineFromProduct = (row, { areaId = 0, storeId = 0 } = {}) => ({
  productCode: row.code, productName: row.name, unitId: Number(row.unitId) || 0, unitName: row.unitName || '', qty: '1',
  price: String(Number(row.price1) || ''), discountPercent: '0', taxPercent: String(row.chargesTax ? Number(row.percentTax) || 0 : 0),
  areaId: Number(areaId) || 0, storeId: Number(row.kind === 2 ? 0 : storeId) || 0
});

export const buildPayload = (f, lines) => ({
  name: String(f.name).trim(), customerId: Number(f.customerId), documentCode: String(f.documentCode).trim(), sellerId: Number(f.sellerId) || 0,
  periodMonths: Number(f.periodMonths), issueDay: Number(f.issueDay), startDate: f.startDate, endDate: f.endDate || '',
  requireApproval: Boolean(f.requireApproval), notifyEmail: String(f.notifyEmail || '').trim(), notes: String(f.notes || '').trim(),
  lines: lines.map((l) => ({
    productCode: l.productCode, unitId: Number(l.unitId), qty: String(l.qty), price: Number(l.price),
    discountPercent: Number(l.discountPercent || 0), taxPercent: Number(l.taxPercent || 0), areaId: Number(l.areaId || 0), storeId: Number(l.storeId || 0)
  }))
});

export const formFromContract = (c) => ({
  ...emptyContract(), id: c.id, name: c.name || '', customerId: c.customerId, documentCode: c.documentCode || '', sellerId: c.sellerId || 0,
  periodMonths: Number(c.periodMonths) || 1, issueDay: Number(c.issueDay) || 1, startDate: c.startDate || '', endDate: c.endDate || '',
  requireApproval: Boolean(Number(c.requireApproval)), notifyEmail: c.notifyEmail || '', notes: c.notes || ''
});

export const linesFromContract = (lines) => (Array.isArray(lines) ? lines : []).map((l) => ({
  productCode: l.productCode, productName: l.productCode, unitId: l.unitId, unitName: '', qty: String(Number(l.qty)), price: String(Number(l.price)),
  discountPercent: String(Number(l.discountPercent) || 0), taxPercent: String(Number(l.taxPercent) || 0), areaId: l.areaId || 0, storeId: l.storeId || 0
}));

export const lineTotal = (l) => {
  const gross = Math.round(Number(l.price || 0) * 100) * Number(l.qty || 0);
  const net = Math.round(gross * (1 - Number(l.discountPercent || 0) / 100));
  return (net + Math.round(net * Number(l.taxPercent || 0) / 100)) / 100;
};

// Acciones permitidas según el estado del contrato y de la corrida.
export const contractActions = (c, { canApprove }) => {
  const active = c?.state === 'ACTIVE';
  const open = c?.state !== 'CANCELLED';
  return { edit: open, runNow: Boolean(active), suspend: Boolean(active), resume: c?.state === 'SUSPENDED', cancel: open, adjust: Boolean(open && canApprove) };
};
export const runActions = (run, { canApprove }) => ({ approve: Boolean(canApprove && run?.state === 'DRAFT'), discard: Boolean(canApprove && run?.state === 'DRAFT') });
