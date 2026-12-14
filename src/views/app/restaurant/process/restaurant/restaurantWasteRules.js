import { BASE_PATH } from './restaurantPayRules';
import { localDate } from './restaurantReservationRules';

// Reglas puras de las mermas del restaurante (mismas del back: waste/restaurantWasteRules.js). El front valida por campo antes de llamar y el back decide.
export const WASTE_PATH = `${BASE_PATH}/waste`;
export const WASTE_PRIVILEGE_CODE = '99.10.002';
export const hasWastePrivilege = (privilege) => Boolean(privilege && privilege.active);
export const MAX_LINES = 100;
const P = 'page.restaurant.waste.error';

export const isValidQty = (qty) => {
  const text = String(qty ?? '').trim();
  const n = Number(text);
  return text !== '' && Number.isFinite(n) && n > 0 && n <= 99999 && /^\d+(\.\d{1,5})?$/.test(String(n));
};

export const emptyForm = () => ({ date: localDate(), storeId: '', reasonId: '', notes: '', lines: [], sendForm: false });

// Agrega un producto (una sola línea por producto: si ya está, suma la cantidad).
export const addLine = (lines, product, qty = 1) => {
  const key = String(product.productCode).toLowerCase();
  const existing = lines.find((line) => String(line.productCode).toLowerCase() === key);
  if (existing) return lines.map((line) => (line === existing ? { ...line, qty: String(Math.round((Number(line.qty) + Number(qty)) * 100000) / 100000) } : line));
  return [...lines, { productCode: product.productCode, name: product.name, stock: product.stock, cost: product.cost, qty: String(qty) }];
};
export const removeLine = (lines, productCode) => lines.filter((line) => line.productCode !== productCode);
export const setQty = (lines, productCode, qty) => lines.map((line) => (line.productCode === productCode ? { ...line, qty } : line));
// Cambiar de almacén vacía las líneas (el producto debe estar asignado al almacén y la existencia es de ese almacén).
export const lineTotal = (lines) => Math.round(lines.reduce((sum, line) => sum + (isValidQty(line.qty) ? Number(line.qty) * (Number(line.cost) || 0) : 0), 0) * 100) / 100;

// { campo: idDeTraducción } con los errores; vacío si es válida.
export const validateForm = (form) => {
  const errors = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(form.date ?? '')) || Number.isNaN(Date.parse(`${form.date}T00:00:00`))) errors.date = `${P}.date`;
  else if (form.date > localDate()) errors.date = `${P}.dateFuture`;
  if (!(Number(form.storeId) > 0)) errors.storeId = `${P}.store`;
  if (!(Number(form.reasonId) > 0)) errors.reasonId = `${P}.reason`;
  if (String(form.notes ?? '').length > 200) errors.notes = `${P}.notes`;
  if (!form.lines || form.lines.length === 0) errors.lines = `${P}.lines`;
  else if (form.lines.length > MAX_LINES) errors.lines = `${P}.tooMany`;
  else if (form.lines.some((line) => !isValidQty(line.qty))) errors.lines = `${P}.qty`;
  return errors;
};

export const buildBody = (form) => ({
  date: form.date, storeId: Number(form.storeId), reasonId: Number(form.reasonId), notes: String(form.notes ?? '').trim(),
  lines: form.lines.map((line) => ({ productCode: line.productCode, qty: Number(line.qty) }))
});

export const stateKey = (state) => `page.restaurant.waste.state.${state}`;
