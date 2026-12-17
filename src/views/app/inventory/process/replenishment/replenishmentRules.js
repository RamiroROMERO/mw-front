// Reabastecimiento (SPEC v2-209-sr). Mismas reglas que el back (ReplenishmentRules).
export const MAX_ORDER_LINES = 200;
export const MAX_LIMIT_ROWS = 200;
export const MAX_QTY = 10000000;

export const lineKey = (row) => `${row.storeId}|${row.productCode}`;

const decimals = (v) => {
  const s = String(v);
  const i = s.indexOf('.');
  return i < 0 ? 0 : s.length - i - 1;
};
const isNum = (v) => v !== '' && v !== null && v !== undefined && Number.isFinite(Number(v));

export const money = (v) => Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const qty = (v) => Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 5 });

// Una fila se puede seleccionar si tiene proveedor sugerido y algo que pedir.
export const canSelect = (row) => Number(row.providerId) > 0 && Number(row.suggested) > 0;

export const initialQty = (row) => String(row.suggested);

export const validateQty = (value) => {
  if (!isNum(value) || Number(value) <= 0) return 'replenishment.qty.invalid';
  if (Number(value) > MAX_QTY || decimals(value) > 5) return 'replenishment.qty.invalid';
  return null;
};

// selected: Set de llaves; qtys: { llave: texto }. Devuelve { errors, count }.
export const validateOrder = ({ selected, qtys, paymentTypeId }) => {
  const errors = {};
  const keys = [...selected];
  if (keys.length === 0) errors.lines = 'replenishment.lines.empty';
  else if (keys.length > MAX_ORDER_LINES) errors.lines = 'replenishment.lines.tooMany';
  if (!(Number(paymentTypeId) > 0)) errors.paymentTypeId = 'replenishment.paymentType.required';
  keys.forEach((k) => {
    const e = validateQty(qtys[k]);
    if (e) errors[k] = e;
  });
  return errors;
};

export const buildOrderBody = ({ rows, selected, qtys, paymentTypeId }) => ({
  paymentTypeId: Number(paymentTypeId),
  lines: rows.filter((r) => selected.has(lineKey(r))).map((r) => ({
    productCode: r.productCode,
    storeId: Number(r.storeId),
    qty: Number(qtys[lineKey(r)]),
  })),
});

export const validateLimit = (row) => {
  const errors = {};
  const { min, max } = row;
  if (!isNum(min) || Number(min) < 0 || decimals(min) > 2) errors.min = 'replenishment.limit.invalid';
  if (!isNum(max) || Number(max) < 0 || decimals(max) > 2) errors.max = 'replenishment.limit.invalid';
  if (!errors.min && !errors.max && Number(max) > 0 && Number(max) < Number(min)) errors.max = 'replenishment.limit.maxLessMin';
  return errors;
};

export const limitChanged = (row, original) =>
  Number(row.min) !== Number(original.min) || Number(row.max) !== Number(original.max);

// edits: { llave: { min, max } }; rows: filas originales. Solo viajan las cambiadas.
export const changedLimits = (rows, edits) => rows
  .filter((r) => edits[lineKey(r)] && limitChanged(edits[lineKey(r)], r))
  .map((r) => ({ storeId: Number(r.storeId), productCode: r.productCode, min: Number(edits[lineKey(r)].min), max: Number(edits[lineKey(r)].max) }));

export const validateLimits = (rows, edits) => {
  const errors = {};
  const changed = rows.filter((r) => edits[lineKey(r)] && limitChanged(edits[lineKey(r)], r));
  if (changed.length === 0) errors.rows = 'replenishment.limits.empty';
  if (changed.length > MAX_LIMIT_ROWS) errors.rows = 'replenishment.limits.tooMany';
  changed.forEach((r) => {
    const e = validateLimit(edits[lineKey(r)]);
    if (Object.keys(e).length) errors[lineKey(r)] = e;
  });
  return errors;
};

// Cálculo de puntos de reorden: mismos parámetros y límites que el back (validateReorderQuery).
export const REORDER_DEFAULTS = { months: 6, leadDays: 7, safetyDays: 3, cycleDays: 30 };

const isDays = (v) => /^\d+$/.test(String(v)) && Number(v) >= 0 && Number(v) <= 365;

export const validateReorderParams = (p) => {
  const errors = {};
  if (![6, 12].includes(Number(p.months))) errors.months = 'replenishment.reorder.months.invalid';
  ['leadDays', 'safetyDays', 'cycleDays'].forEach((k) => { if (!isDays(p[k])) errors[k] = 'replenishment.reorder.days.invalid'; });
  return errors;
};

// Solo se pueden aplicar las filas cuya propuesta difiere de lo configurado.
export const canApplyReorder = (row) => Boolean(row.changed);

// Filas elegidas -> cuerpo de PUT /limits (el back acepta hasta 200 por llamada).
export const reorderChunks = (rows, selected) => {
  const picked = rows.filter((r) => selected.has(lineKey(r)) && canApplyReorder(r))
    .map((r) => ({ storeId: Number(r.storeId), productCode: r.productCode, min: Number(r.proposedMin), max: Number(r.proposedMax) }));
  const chunks = [];
  for (let i = 0; i < picked.length; i += MAX_LIMIT_ROWS) chunks.push(picked.slice(i, i + MAX_LIMIT_ROWS));
  return chunks;
};
