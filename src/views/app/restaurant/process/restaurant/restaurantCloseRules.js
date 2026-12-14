import { toCents } from '../../../billing/process/invoicing/invoicePaymentRules';

// Reglas puras del cierre del restaurante y del pago de propinas (SPEC ERP-CRM-22, entrega 2B). Mismas reglas que el back (close/restaurantCloseRules.js): el front valida antes de llamar
// y el back decide.
export const CLOSE_PATH = 'restaurant/process/restaurant/close';
export const TIPS_PATH = 'restaurant/process/restaurant/tips';
const E = 'page.restaurant.close.error';

// Error de pantalla (clave de traducción) o null.
export const validateClose = ({ hasSession, cashValue, initialValue, depositValue, depositNumber, openOrders, force, reason }) => {
  if (!hasSession) return `${E}.session`;
  if (String(cashValue ?? '').trim() === '' || toCents(cashValue) === null) return `${E}.cash`;
  if (toCents(initialValue) === null) return `${E}.initial`;
  if (toCents(depositValue) === null) return `${E}.deposit`;
  if (String(depositNumber ?? '').length > 50) return `${E}.depositNumber`;
  if (openOrders > 0 && !force) return `${E}.openOrders`;
  if (force && (String(reason ?? '').trim().length < 3 || String(reason).trim().length > 120)) return `${E}.reason`;
  return null;
};

export const buildCloseBody = ({ sessionId, date, cashValue, initialValue, depositNumber, depositValue, force, reason }) => {
  const body = { sessionId, cashValue: String(cashValue).trim() };
  if (date) body.date = date;
  if (String(initialValue ?? '').trim() !== '') body.initialValue = String(initialValue).trim();
  if (String(depositNumber ?? '').trim() !== '') body.depositNumber = String(depositNumber).trim();
  if (String(depositValue ?? '').trim() !== '') body.depositValue = String(depositValue).trim();
  if (force) { body.force = true; body.reason = String(reason).trim(); }
  return body;
};

// Diferencia contada - esperado con su color: 0 verde, faltante rojo, sobrante amarillo.
export const differenceTone = (difference) => {
  const cents = Math.round((Number(difference) || 0) * 100);
  if (cents === 0) return 'success';
  return cents < 0 ? 'danger' : 'warning';
};

// Pago de propinas: se paga de un mesero a la vez. Marcar una propina de otro mesero reemplaza la selección.
export const toggleTip = (selected, tips, id) => {
  const tip = tips.find((t) => t.id === id);
  if (!tip) return selected;
  if (selected.includes(id)) return selected.filter((x) => x !== id);
  const sameSeller = selected.filter((x) => tips.find((t) => t.id === x)?.sellerId === tip.sellerId);
  return [...sameSeller, id];
};

export const selectSeller = (tips, sellerId) => tips.filter((t) => t.sellerId === sellerId).map((t) => t.id);

export const selectedTotal = (selected, tips) => tips.filter((t) => selected.includes(t.id)).reduce((sum, t) => sum + Math.round(t.amount * 100), 0) / 100;

// Con una propina en efectivo sin contabilizar entre las elegidas, solo se puede pagar en efectivo.
export const needsCash = (selected, tips) => tips.some((t) => selected.includes(t.id) && t.isCash && !t.accounted);

export const validatePayout = ({ selected, methodId, methods, tips }) => {
  if (selected.length === 0) return 'page.restaurant.tips.error.select';
  if (!(Number(methodId) > 0)) return 'page.restaurant.tips.error.method';
  const method = methods.find((m) => m.id === Number(methodId));
  if (needsCash(selected, tips) && !(method && method.isDefault)) return 'page.restaurant.tips.error.cashOnly';
  return null;
};
