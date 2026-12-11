// Reglas puras de la pantalla táctil de la cafetería (SPEC ERP-CRM-22, entrega 1). Mismas reglas que el back (modules/billing/cafeteria/cafeteriaRules.js):
// el front valida antes de llamar y el back decide. El precio de cada línea lo congela el back; aquí solo se muestra y se calcula el total de pantalla.

export const BASE_PATH = 'billing/process/cafeteria';
export const MAX_QTY = 999;
export const MAX_NOTE = 120;
export const MAX_CUSTOMER = 60;
export const MAX_NOTES = 250;
export const MAX_LINES = 100;

const toCents = (value) => Math.round(Number(value) * 100);
const fromCents = (value) => value / 100;

export const isValidQty = (qty) => {
  if (qty === '' || qty === null || qty === undefined) return false;
  const number = Number(qty);
  if (!Number.isFinite(number) || number <= 0 || number > MAX_QTY) return false;
  return toCents(number) / 100 === number;
};

export const isValidReason = (reason) => typeof reason === 'string' && reason.trim().length >= 3 && reason.trim().length <= 120;

// Opciones marcadas por defecto de cada grupo (hasta su máximo), para abrir la hoja ya con la elección habitual.
export const defaultSelection = (groups = []) => groups.flatMap((group) => group.options.filter((option) => option.isDefault).slice(0, group.max).map((option) => option.id));

// Mensajes de lo que falta o sobra en la selección (vacío = válida). Mismo criterio del back: obligatorio exige mínimo 1.
export const selectionProblems = (groups = [], selected = []) => {
  const problems = [];
  for (const group of groups) {
    const count = group.options.filter((option) => selected.includes(option.id)).length;
    const min = group.required ? Math.max(1, group.min) : group.min;
    if (count < min) problems.push({ groupId: group.id, key: 'min', group: group.name, value: min });
    if (count > group.max) problems.push({ groupId: group.id, key: 'max', group: group.name, value: group.max });
  }
  return problems;
};

// Alterna una opción respetando el máximo del grupo: con máximo 1 reemplaza la elegida (como un botón de radio); con más, no deja pasar del máximo.
export const toggleOption = (groups, selected, groupId, optionId) => {
  const group = groups.find((g) => g.id === groupId);
  if (!group) return selected;
  if (selected.includes(optionId)) return selected.filter((id) => id !== optionId);
  const inGroup = group.options.map((option) => option.id).filter((id) => selected.includes(id));
  if (group.max === 1) return [...selected.filter((id) => !inGroup.includes(id)), optionId];
  if (inGroup.length >= group.max) return selected;
  return [...selected, optionId];
};

// Total de una línea de pantalla: (precio + opciones) x cantidad, en centavos.
export const lineTotal = ({ price, qty, extras = [] }) => {
  const unit = toCents(price) + extras.reduce((sum, extra) => sum + toCents(extra), 0);
  return fromCents(Math.round((unit * toCents(qty)) / 100));
};

export const extrasOf = (groups = [], selected = []) => groups.flatMap((group) => group.options.filter((option) => selected.includes(option.id)).map((option) => option.extra));

export const orderTotal = (lines = []) => fromCents(lines.reduce((sum, line) => sum + toCents(line.lineTotal), 0));

// ¿Se agrega con un solo toque? Un producto sin grupos de modificadores no necesita la hoja.
export const needsSheet = (item) => Boolean(item && item.groups && item.groups.length > 0);

export const buildLinePayload = ({ itemId, qty, note, selected }) => ({ itemId, qty: Number(qty), note: String(note || '').trim(), options: selected });

export const normalizeMenu = (data) => ({
  categories: Array.isArray(data?.categories) ? data.categories : [],
  favorites: Array.isArray(data?.favorites) ? data.favorites : []
});

export const normalizeZones = (data) => (Array.isArray(data) ? data : []);

export const isBusy = (table) => Boolean(table?.order);

// Mesas libres de todas las zonas (para mover un pedido).
export const freeTables = (zones = []) => zones.flatMap((zone) => zone.tables.filter((table) => !isBusy(table)).map((table) => ({ ...table, zoneName: zone.name })));

// Nombre corto de lo que se muestra en el encabezado del pedido.
export const orderTitle = (order, zones = []) => {
  if (!order) return { kind: 'none' };
  if (order.tableId > 0) {
    const table = zones.flatMap((zone) => zone.tables).find((t) => t.id === order.tableId);
    return { kind: 'table', name: table?.name || `#${order.tableId}` };
  }
  return { kind: 'turn', turn: order.turnNo };
};

// Minutos transcurridos desde que se abrió (para pintar la mesa por tiempo de espera).
export const minutesSince = (openedAt, now = new Date()) => {
  const opened = new Date(String(openedAt).replace(' ', 'T'));
  if (Number.isNaN(opened.getTime())) return 0;
  return Math.max(0, Math.floor((now.getTime() - opened.getTime()) / 60000));
};

export const validateHeader = ({ customerName = '', notes = '' }) => {
  const errors = {};
  if (String(customerName).length > MAX_CUSTOMER) errors.customerName = 'page.cafeteria.error.customerName';
  if (String(notes).length > MAX_NOTES) errors.notes = 'page.cafeteria.error.notes';
  return errors;
};

// Color de texto legible (blanco o casi negro) sobre un fondo #RRGGBB; sin color, el del tema.
export const contrastText = (hex) => {
  if (!/^#[0-9a-fA-F]{6}$/.test(String(hex || ''))) return undefined;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#212529' : '#ffffff';
};
