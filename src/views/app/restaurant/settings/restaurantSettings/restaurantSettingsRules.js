import { showDate } from '@Helpers/companyDate';
// Reglas puras de los ajustes del restaurante (SPEC ERP-CRM-22, entrega 1). Mismos límites que el back (restaurantEntities.js): el front valida
// por campo antes de llamar y el back decide. Una sola definición guía las 7 pestañas (zonas, mesas, estaciones, categorías, botones del menú, grupos y opciones).

export const BASE_PATH = 'restaurant/settings/restaurant';
const P = 'page.restaurantSettings';
const COLOR_RE = /^#[0-9a-fA-F]{6}$/;

const text = (key, max, required = false) => ({ key, type: 'text', max, required, label: `${P}.field.${key}` });
const number = (key, min, max, extra = {}) => ({ key, type: 'number', min, max, label: `${P}.field.${key}`, ...extra });
const check = (key, def = false) => ({ key, type: 'check', default: def, label: `${P}.field.${key}` });
const percent = (key) => ({ key, type: 'percent', required: true, label: `${P}.field.${key}` });
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const timeField = (key) => ({ key, type: 'text', max: 5, inputType: 'time', pattern: TIME_RE, label: `${P}.field.${key}` });
const dateField = (key) => ({ key, type: 'text', max: 10, inputType: 'date', pattern: DATE_RE, label: `${P}.field.${key}` });
const color = (key) => ({ key, type: 'color', label: `${P}.field.${key}` });
const icon = (key) => ({ key, type: 'icon', label: `${P}.field.${key}` });
const money = (key, max) => ({ key, type: 'money', max, label: `${P}.field.${key}` });
const qty = (key) => ({ key, type: 'qty', required: true, label: `${P}.field.${key}` });
const mode = (key) => ({ key, type: 'mode', label: `${P}.field.${key}` });
const ref = (key, entity, required = false) => ({ key, type: 'ref', entity, required, label: `${P}.field.${key}` });

// Iconos disponibles para las categorías (Bootstrap Icons, nombres sin el prefijo `bi-`). Se muestran en el botón del menú cuando el producto no tiene imagen propia.
export const CATEGORY_ICONS = ['cup-hot', 'cup-straw', 'cup', 'cup-hot-fill', 'droplet', 'snow', 'egg-fried', 'basket', 'cake2', 'cookie', 'trophy', 'fire', 'star', 'heart', 'gift', 'bag', 'box-seam', 'tags', 'lightning', 'brightness-high', 'moon-stars', 'tree', 'flower1', 'emoji-smile'];

export const TABS = ['zones', 'tables', 'stations', 'categories', 'items', 'groups', 'options', 'promotions', 'wasteReasons', 'ingredients'];

export const ENTITY_UI = {
  zones: { columns: ['name'], fields: [text('name', 40, true)] },
  tables: { columns: ['name', 'zoneId', 'seats'], fields: [ref('zoneId', 'zones', true), text('name', 30, true), number('seats', 0, 50)] },
  stations: { columns: ['name', 'copies'], fields: [text('name', 40, true), number('copies', 1, 5, { default: 1, options: [1, 2, 3, 4, 5] }), check('usesScreen')] },
  categories: { columns: ['name', 'stationId'], fields: [text('name', 40, true), color('color'), icon('icon'), ref('stationId', 'stations')] },
  items: {
    columns: ['name', 'categoryId', 'productCode', 'priceType'],
    fields: [ref('categoryId', 'categories', true), { key: 'productCode', type: 'product', required: true, label: `${P}.field.productCode` }, { key: 'unitId', type: 'unit', required: true, label: `${P}.field.unitId` },
      text('name', 40, true), color('color'), check('isFavorite'), number('priceType', 1, 3, { default: 2 }), ref('stationId', 'stations')]
  },
  groups: { columns: ['name', 'minSelect', 'maxSelect', 'isRequired'], fields: [text('name', 40, true), number('minSelect', 0, 20), number('maxSelect', 1, 20, { default: 1 }), check('isRequired')] },
  ingredients: { columns: ['optionId', 'productCode', 'qty', 'mode'], fields: [ref('optionId', 'options', true), { key: 'productCode', type: 'product', required: true, label: `${P}.field.productCode` }, qty('qty'), mode('mode'), text('replacesProductCode', 20)] },
  wasteReasons: { columns: ['name'], fields: [text('name', 40, true)] },
  // Promociones por horario: descuento automático por días, franja horaria y vigencia, para todo el menú, una categoría o un botón (mismas reglas del back).
  promotions: {
    columns: ['name', 'percent', 'timeStart', 'timeEnd', 'categoryId', 'itemId'],
    fields: [text('name', 40, true), percent('percent'), ...['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => check(day, true)),
      timeField('timeStart'), timeField('timeEnd'), dateField('dateStart'), dateField('dateEnd'), ref('categoryId', 'categories'), ref('itemId', 'items')]
  },
  options: { columns: ['name', 'groupId', 'extraPrice', 'isDefault'], fields: [ref('groupId', 'groups', true), text('name', 40, true), money('extraPrice', 99999), check('isDefault')] }
};

// Modales pequeñas (pocos campos) y campos que comparten fila en la modal (mesas: nombre y asientos).
export const SMALL_MODALS = ['zones', 'tables', 'stations'];
export const FIELD_ROWS = { tables: ['name', 'seats'], stations: ['name', 'copies'] };

// El orden ya no se digita: se cambia con las flechas de la tabla (el registro nuevo va al final). Estos catálogos se ordenan dentro de su grupo: las mesas por zona, los botones por categoría y las
// opciones por grupo de modificadores. Los demás, en toda la lista. Los ingredientes no llevan orden.
export const ORDERABLE = ['zones', 'tables', 'categories', 'items', 'groups', 'options'];
export const ORDER_SCOPE = { tables: 'zoneId', items: 'categoryId', options: 'groupId' };

// Mueve una fila una posición arriba (-1) o abajo (+1) dentro de su grupo. Devuelve los ids de TODA la lista en el nuevo orden, o null si no se puede mover (extremo del grupo o fila inexistente).
export const moveRow = (entity, rows, id, direction) => {
  const scope = ORDER_SCOPE[entity];
  const index = rows.findIndex((row) => row.id === id);
  if (index < 0 || !ORDERABLE.includes(entity)) return null;
  const sameGroup = (row) => !scope || row[scope] === rows[index][scope];
  let target = index + direction;
  while (target >= 0 && target < rows.length && !sameGroup(rows[target])) target += direction;
  if (target < 0 || target >= rows.length) return null;
  const ids = rows.map((row) => row.id);
  [ids[index], ids[target]] = [ids[target], ids[index]];
  return ids;
};

// ¿Se puede mover la fila hacia esa dirección? (para deshabilitar las flechas en los extremos).
export const canMove = (entity, rows, id, direction) => moveRow(entity, rows, id, direction) !== null;

const isBlank = (value) => value === undefined || value === null || String(value).trim() === '';

export const initialForm = (entity) => {
  const form = { id: 0 };
  ENTITY_UI[entity].fields.forEach((field) => {
    if (field.type === 'check') form[field.key] = Boolean(field.default);
    else if (field.type === 'percent') form[field.key] = '';
    else if (field.type === 'number' || field.type === 'ref' || field.type === 'unit' || field.type === 'money' || field.type === 'qty' || field.type === 'mode') form[field.key] = field.type === 'mode' ? 1 : (field.default ?? (field.type === 'number' || field.type === 'money' ? 0 : ''));
    else form[field.key] = '';
  });
  if (entity === 'items') form.groupIds = [];
  return form;
};

export const mapToForm = (entity, row) => {
  const form = initialForm(entity);
  ENTITY_UI[entity].fields.forEach((field) => { if (row[field.key] !== undefined && row[field.key] !== null) form[field.key] = row[field.key]; });
  form.id = row.id;
  if (entity === 'items') form.groupIds = Array.isArray(row.groupIds) ? row.groupIds : [];
  return form;
};

const isCents = (value) => {
  const number_ = Number(value);
  return Number.isFinite(number_) && Math.round(number_ * 100) / 100 === number_;
};

// { campo: idDeTraducción } con los errores; vacío si el formulario es válido.
export const validateForm = (entity, form) => {
  const errors = {};
  ENTITY_UI[entity].fields.forEach((field) => {
    const value = form[field.key];
    if (field.type === 'check') return;
    if (field.type === 'text' || field.type === 'product') {
      const trimmed = String(value ?? '').trim();
      if (field.required && trimmed === '') errors[field.key] = `${P}.error.required`;
      else if (field.max && trimmed.length > field.max) errors[field.key] = `${P}.error.max`;
      else if (field.pattern && trimmed !== '' && !field.pattern.test(trimmed)) errors[field.key] = `${P}.error.pattern`;
    } else if (field.type === 'ref' || field.type === 'unit') {
      const id = Number(value);
      if (field.required && !(id > 0)) errors[field.key] = `${P}.error.required`;
    } else if (field.type === 'number') {
      const n = isBlank(value) ? (field.default ?? 0) : Number(value);
      if (!Number.isInteger(n) || n < field.min || n > field.max) errors[field.key] = `${P}.error.range`;
    } else if (field.type === 'qty') {
      const n = Number(value);
      if (!(Number.isFinite(n) && n > 0 && n <= 99999 && /^\d+(\.\d{1,5})?$/.test(String(n)))) errors[field.key] = `${P}.error.qty`;
    } else if (field.type === 'mode') {
      if (![1, 2].includes(Number(value))) errors[field.key] = `${P}.error.range`;
    } else if (field.type === 'percent') {
      const n = Number(value);
      if (isBlank(value) || !isCents(n) || n <= 0 || n > 100) errors[field.key] = `${P}.error.percent`;
    } else if (field.type === 'money') {
      const n = isBlank(value) ? 0 : Number(value);
      if (!isCents(n) || n < 0 || n > field.max) errors[field.key] = `${P}.error.money`;
    } else if (field.type === 'icon') {
      if (!isBlank(value) && !CATEGORY_ICONS.includes(String(value).trim())) errors[field.key] = `${P}.error.icon`;
    } else if (field.type === 'color') {
      if (!isBlank(value) && !COLOR_RE.test(String(value).trim())) errors[field.key] = `${P}.error.color`;
    }
  });
  if (entity === 'groups' && !errors.minSelect && !errors.maxSelect && Number(form.minSelect || 0) > Number(form.maxSelect || 1)) errors.minSelect = `${P}.error.minMax`;
  if (entity === 'promotions') {
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    if (!days.some((day) => form[day])) errors.monday = `${P}.error.days`;
    const start = String(form.timeStart ?? '').trim();
    const end = String(form.timeEnd ?? '').trim();
    if (!errors.timeStart && !errors.timeEnd) {
      if (Boolean(start) !== Boolean(end)) errors[start ? 'timeEnd' : 'timeStart'] = `${P}.error.timePair`;
      else if (start && start >= end) errors.timeEnd = `${P}.error.timeOrder`;
    }
    const real = (text) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text); if (!m) return false; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]; };
    const dStart = String(form.dateStart ?? '').trim();
    const dEnd = String(form.dateEnd ?? '').trim();
    if (dStart && !errors.dateStart && !real(dStart)) errors.dateStart = `${P}.error.dateInvalid`;
    if (dEnd && !errors.dateEnd && !real(dEnd)) errors.dateEnd = `${P}.error.dateInvalid`;
    if (dStart && dEnd && !errors.dateStart && !errors.dateEnd && dStart > dEnd) errors.dateEnd = `${P}.error.dateOrder`;
    if (Number(form.categoryId) > 0 && Number(form.itemId) > 0) errors.itemId = `${P}.error.scopeBoth`;
  }
  if (entity === 'ingredients' && !errors.mode) {
    if (Number(form.mode) === 2 && String(form.replacesProductCode ?? '').trim() === '') errors.replacesProductCode = `${P}.error.required`;
    else if (Number(form.mode) === 2 && String(form.replacesProductCode).trim() === String(form.productCode).trim()) errors.replacesProductCode = `${P}.error.sameIngredient`;
  }
  return errors;
};

export const buildPayload = (entity, form) => {
  const payload = {};
  ENTITY_UI[entity].fields.forEach((field) => {
    const value = form[field.key];
    if (field.type === 'check') payload[field.key] = Boolean(value);
    else if (field.type === 'number' || field.type === 'ref' || field.type === 'unit' || field.type === 'money' || field.type === 'qty' || field.type === 'mode' || field.type === 'percent') payload[field.key] = isBlank(value) ? (field.default ?? 0) : Number(value);
    else payload[field.key] = String(value ?? '').trim();
  });
  return payload;
};

// Etiqueta mostrada en la lista para un campo (ids -> nombre de la entidad referida, booleanos -> Sí/No lo pone la pantalla).
export const cellValue = (entity, field, row, lists) => {
  const value = row[field];
  const def = ENTITY_UI[entity].fields.find((f) => f.key === field);
  if (def?.type === 'mode') return value;
  if (def?.type === 'ref') return value > 0 ? (lists[def.entity] || []).find((r) => r.id === value)?.name || `#${value}` : '';
  if (def?.inputType === 'date') return showDate(value);
  return value;
};

// Opciones de unidad (distribuciones activas del producto) para el botón del menú: el id es el de la distribución.
export const unitChoices = (distributions) => (distributions || [])
  .filter((row) => row && (row.status === true || Number(row.status) === 1))
  .map((row) => ({ id: row.id, name: row.undOutName || row.undOutData?.name || `#${row.id}`, prices: [row.localMinPrice, row.localMedPrice, row.localMaxPrice].map((p) => Number(p) || 0) }));

export const priceOf = (unit, priceType) => (unit ? unit.prices[Math.min(3, Math.max(1, Number(priceType) || 2)) - 1] || 0 : 0);

export const toggleId = (ids, id) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
export const MAX_GROUPS_PER_ITEM = 10;
