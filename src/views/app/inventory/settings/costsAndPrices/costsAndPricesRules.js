// Reglas de la pantalla Costos y Precios. La pantalla SOLO edita el costo del producto y los seis precios de cada distribución; nombre,
// clasificación, marca, empaque, unidades, impuesto y factor se ven (nombre y unidad de salida como referencia) pero no se editan: se cambian
// en el Catálogo de productos. Son las mismas reglas que valida el back (CostsAndPricesRowsDTO y CostsAndPricesService.save): el back decide y esto
// solo evita llamadas que ya se sabe que serán rechazadas. El tipo del producto: 1 = Producto, 2 = Servicio (solo un servicio puede tener costo 0).

export const MAX_ROWS = 1000;
export const TYPE_SERVICE = 2;
// Tope de cada columna decimal(p,s); los literales con muchos decimales se escriben como texto porque el número pierde precisión.
export const LIMITS = {
  costValue: Number('99999999999.99999'), // decimal(17,5)
  localPrice: 9999999999.99, // decimal(12,2)
  foranPrice: 999999.99 // decimal(8,2)
};

// Privilegio "Editar Costos Promedio" (usu_accniv): `active` en `mw_current_userModules`. El back vuelve a exigirlo.
export const COSTS_PRIVILEGE_CODE = '99.02.005';
export const hasCostsPrivilege = (privilege) => Boolean(privilege && privilege.active);

// Único campo del producto que se edita (se repite en cada fila de sus distribuciones: al editarlo se copia a las demás filas del mismo producto).
export const PRODUCT_FIELDS = ['costValue'];
export const PRICE_FIELDS = ['localMinPrice', 'localMedPrice', 'localMaxPrice', 'foranMinPrice', 'foranMedPrice', 'foranMaxPrice'];
export const EDITABLE_FIELDS = ['costValue', ...PRICE_FIELDS];
const LOCAL_PRICES = ['localMinPrice', 'localMedPrice', 'localMaxPrice'];
const FORAN_PRICES = ['foranMinPrice', 'foranMedPrice', 'foranMaxPrice'];

// Etiqueta (id de traducción) de la columna de cada campo, para decir cuál falló.
export const FIELD_LABELS = {
  costValue: 'page.costsAndPrices.table.cost',
  localMinPrice: 'page.costsAndPrices.table.price1',
  localMedPrice: 'page.costsAndPrices.table.price2',
  localMaxPrice: 'page.costsAndPrices.table.price3',
  foranMinPrice: 'page.costsAndPrices.table.price1Foran',
  foranMedPrice: 'page.costsAndPrices.table.price2Foran',
  foranMaxPrice: 'page.costsAndPrices.table.price3Foran'
};

const E = {
  required: 'page.costsAndPrices.error.required',
  number: 'page.costsAndPrices.error.number',
  positive: 'page.costsAndPrices.error.positive',
  negative: 'page.costsAndPrices.error.negative',
  max: 'page.costsAndPrices.error.max',
  costZero: 'page.costsAndPrices.error.costZero',
  costForbidden: 'page.costsAndPrices.error.costForbidden'
};

const isBlank = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
const toNumber = (v) => (isBlank(v) || typeof v === 'boolean' ? NaN : Number(v));
const round5 = (v) => Math.round(Number(v) * 1e5) / 1e5;

export const isService = (type) => Number(type) === TYPE_SERVICE;

// ¿La fila cambió el costo respecto del que se cargó? Comparación a 5 decimales, como la del back.
export const hasCostChanged = (row, originalCost) => {
  const value = toNumber(row?.costValue);
  const original = toNumber(originalCost);
  if (!Number.isFinite(value)) return !isBlank(row?.costValue) || Number.isFinite(original);
  return !Number.isFinite(original) || round5(value) !== round5(original);
};

// Devuelve { campo: idDeTraducción } con el primer error de cada campo; vacío si la fila es válida.
// `context.originalCost`: el costo con que se cargó la fila. `context.canEditCosts`: tiene el privilegio 99.02.005.
export const validateRow = (row, { originalCost, canEditCosts = false } = {}) => {
  const errors = {};
  const set = (field, id) => { if (!errors[field]) errors[field] = id; };
  const number = (field, { min = 0, exclusive = false, max, required = true } = {}) => {
    const raw = row?.[field];
    if (isBlank(raw)) { if (required) set(field, E.required); return; }
    const n = toNumber(raw);
    if (!Number.isFinite(n)) return set(field, E.number);
    if (exclusive ? n <= min : n < min) return set(field, exclusive ? E.positive : E.negative);
    if (max !== undefined && n > max) set(field, E.max);
  };

  number('costValue', { max: LIMITS.costValue });
  if (!errors.costValue && hasCostChanged(row, originalCost)) {
    if (!isService(row?.productType) && !(toNumber(row.costValue) > 0)) set('costValue', E.costZero);
    else if (!canEditCosts) set('costValue', E.costForbidden);
  }

  // Una fila sin distribución no tiene precios: solo se valida su costo.
  if (Number(row?.distId) > 0) {
    LOCAL_PRICES.forEach((field) => number(field, { exclusive: true, max: LIMITS.localPrice }));
    FORAN_PRICES.forEach((field) => number(field, { max: LIMITS.foranPrice, required: false }));
  }
  return errors;
};

// Valida las filas editadas. Devuelve { rowErrors: { rowKey: { campo: id } }, tooMany }.
// `originalCosts` es un objeto rowKey -> costo cargado.
export const validateRows = (rows, { originalCosts = {}, canEditCosts = false } = {}) => {
  const rowErrors = {};
  rows.forEach((row) => {
    const errors = validateRow(row, { originalCost: originalCosts[row.rowKey], canEditCosts });
    if (Object.keys(errors).length) rowErrors[row.rowKey] = errors;
  });
  return { rowErrors, tooMany: rows.length > MAX_ROWS };
};

// El primer problema, para el aviso: { rowKey, code, field, id } o null.
export const firstProblem = (rows, rowErrors) => {
  for (const row of rows) {
    const errors = rowErrors[row.rowKey];
    if (errors) {
      const field = Object.keys(errors)[0];
      return { rowKey: row.rowKey, code: row.code, field, id: errors[field] };
    }
  }
  return null;
};

// Cambia un campo de una fila. Solo los campos editables (costo y precios) se aceptan; el costo se copia a las demás filas del mismo producto
// (cada fila lo repite y el back rechaza un guardado donde difieran). Todas las filas tocadas quedan `edited`.
export const applyRowChange = (rows, rowKey, field, value) => {
  if (!EDITABLE_FIELDS.includes(field)) return rows;
  const target = rows.find((row) => row.rowKey === rowKey);
  if (!target) return rows;
  const shared = PRODUCT_FIELDS.includes(field);
  return rows.map((row) => {
    if (row.rowKey === rowKey || (shared && row.productId === target.productId)) return { ...row, [field]: value, edited: true };
    return row;
  });
};

// Filas que se envían: solo las editadas, y solo con costo y precios. Números como número; precios foráneos vacíos como 0.
export const buildSavePayload = (rows) => rows.filter((row) => row.edited).map((row) => ({
  productId: row.productId,
  distId: row.distId,
  code: row.code,
  costValue: Number(row.costValue),
  localMinPrice: Number(row.localMinPrice),
  localMedPrice: Number(row.localMedPrice),
  localMaxPrice: Number(row.localMaxPrice),
  foranMinPrice: isBlank(row.foranMinPrice) ? 0 : Number(row.foranMinPrice),
  foranMedPrice: isBlank(row.foranMedPrice) ? 0 : Number(row.foranMedPrice),
  foranMaxPrice: isBlank(row.foranMaxPrice) ? 0 : Number(row.foranMaxPrice)
}));

// Costos de partida de las filas cargadas: rowKey -> costo.
export const mapOriginalCosts = (rows) => Object.fromEntries(rows.map((row) => [row.rowKey, row.costValue]));
