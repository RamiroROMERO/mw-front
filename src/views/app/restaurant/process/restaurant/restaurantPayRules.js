import { PAYMENT_METHODS_PATH, buildPosRows, receivedAndChange } from '../../../billing/process/pointSales/posPaymentRules';
import { buildPayments, toCents, validatePayments } from '../../../billing/process/invoicing/invoicePaymentRules';

// Reglas puras del cobro del restaurante (SPEC ERP-CRM-22, entrega 2). Mismas reglas que el back (pay/restaurantPayRules.js): el front valida antes de llamar y el back decide.
// Las formas de pago y el vuelto se reutilizan de las del POS (sin modificarlas), con una diferencia: el vuelto solo exige que haya parte en efectivo.
export { PAYMENT_METHODS_PATH };
export const BASE_PATH = 'restaurant/process/restaurant';
export const MODES = ['TICKET', 'INVOICE'];
const P = 'page.restaurant.pay.error';

// Modo inicial según lo que permite la configuración (ticket primero: es lo más rápido).
export const defaultMode = (settings) => {
  if (settings?.allowTicket && settings?.ticketDocumentCode) return 'TICKET';
  if (settings?.allowInvoice) return 'INVOICE';
  return '';
};

export const allowedModes = (settings) => MODES.filter((mode) => (mode === 'TICKET' ? settings?.allowTicket && settings?.ticketDocumentCode : settings?.allowInvoice));

export const allLineIds = (lines = []) => lines.map((line) => line.id);

// Alterna una línea en la selección (cobrar solo una parte de la cuenta).
export const toggleLine = (selected, id) => (selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

// Los ids van a la consulta solo si no son todos (todas = sin lista).
export const lineIdsParam = (lines, selected) => (selected.length === lines.length ? [] : selected);

export const buildRows = (methods, total) => buildPosRows(methods, total);

// Filas con la forma en efectivo (predeterminada) prellenada con el total.
export const refillCash = (rows, total) => rows.map((row) => (row.isDefault ? { ...row, value: String(total) } : row));

const tipCents = (tip) => (String(tip?.amount ?? '').trim() === '' ? 0 : toCents(tip.amount));

// Error de pantalla (clave de traducción) o null. Orden: sesión, líneas, modo, cliente, formas de pago, propina y lo recibido.
export const validateCheckout = ({ hasSession, selectedCount, mode, settings, rows, total, receivedValue, tip, customerName, methods = [] }) => {
  if (!hasSession) return `${P}.session`;
  if (!(selectedCount > 0)) return `${P}.lines`;
  if (!allowedModes(settings).includes(mode)) return `${P}.mode`;
  if (mode === 'INVOICE' && !String(customerName ?? '').trim()) return `${P}.customerName`;
  const paymentError = validatePayments(rows, total);
  if (paymentError) return paymentError;
  const tipValue = tipCents(tip);
  if (tipValue === null || tipValue < 0) return `${P}.tip`;
  if (tipValue > 0) {
    if (!settings?.tipEnabled) return `${P}.tipDisabled`;
    if (!(Number(tip.methodId) > 0)) return `${P}.tipMethod`;
  }
  const dueCents = toCents(total) + tipValue;
  const amounts = receivedAndChange(receivedValue, dueCents / 100);
  if (!amounts) return 'page.invoicing.msg.payments.invalidAmount';
  if (amounts.receivedCents < dueCents) return 'msg.error.pos.receivedLess';
  if (amounts.changeCents > 0) {
    const cashIds = new Set(methods.filter((m) => m.isDefault).map((m) => m.id));
    const cashCents = rows.filter((row) => cashIds.has(row.id) || row.isDefault).reduce((sum, row) => sum + (toCents(row.value) || 0), 0) + (cashIds.has(Number(tip.methodId)) ? tipValue : 0);
    if (cashCents <= 0) return 'msg.error.pos.changeNotCash';
  }
  return null;
};

// Vuelto a mostrar mientras se digita: lo recibido menos (total + propina), nunca negativo.
export const changeText = (receivedValue, total, tip) => {
  const amounts = receivedAndChange(receivedValue, (toCents(total) + (tipCents(tip) || 0)) / 100);
  return amounts ? (amounts.changeCents / 100).toFixed(2) : '0.00';
};

export const buildPayBody = ({ sessionId, mode, lines, selected, rows, receivedValue, tip, customerName, customerDNI, notes, redeemPoints = 0 }) => {
  const body = { sessionId, mode, payments: buildPayments(rows) };
  if (Number(redeemPoints) > 0) body.redeemPoints = Number(redeemPoints);
  if (selected.length !== lines.length) body.lineIds = selected;
  if (String(receivedValue ?? '').trim() !== '') body.receivedValue = Number(receivedValue);
  if ((tipCents(tip) || 0) > 0) body.tip = { amount: Number(tip.amount), paymentTypeDetailId: Number(tip.methodId) };
  if (mode === 'INVOICE') {
    body.customerName = String(customerName ?? '').trim();
    if (String(customerDNI ?? '').trim()) body.customerDNI = String(customerDNI).trim();
  }
  if (String(notes ?? '').trim()) body.notes = String(notes).trim();
  return body;
};

// Los tickets llevan la fecha de la sesión de caja (la "fecha en proceso"), que puede no ser la de hoy: la lista del día se pide con esa fecha. Sin sesión, vacío (el back pide todas).
export const ticketsDay = (session) => { const d = String(session?.session?.date || '').slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : ''; };

export const normalizeSettings = (data) => ({
  configured: Boolean(data?.configured), ticketDocumentCode: data?.ticketDocumentCode || '', invoiceDocumentCode: data?.invoiceDocumentCode || '', allowTicket: Boolean(data?.allowTicket), allowInvoice: Boolean(data?.allowInvoice),
  tipEnabled: Boolean(data?.tipEnabled), tipCashAccounting: Boolean(data?.tipCashAccounting), tipPayPeriod: data?.tipPayPeriod || 'DAY', tipsPayableCtaCode: data?.tipsPayableCtaCode || '', recipeStock: Boolean(data?.recipeStock),
  wasteStoreId: Number(data?.wasteStoreId) || 0,
  lowStockDays: data?.lowStockDays === undefined || data?.lowStockDays === null ? 3 : Number(data.lowStockDays),
  loyaltyEnabled: Boolean(data?.loyaltyEnabled), loyaltyAmountPerPoint: data?.loyaltyAmountPerPoint === undefined ? 10 : Number(data.loyaltyAmountPerPoint), loyaltyPointValue: data?.loyaltyPointValue === undefined ? 1 : Number(data.loyaltyPointValue),
  loyaltyMinRedeem: data?.loyaltyMinRedeem === undefined ? 10 : Number(data.loyaltyMinRedeem), loyaltyExpiryMonths: data?.loyaltyExpiryMonths === undefined ? 12 : Number(data.loyaltyExpiryMonths),
  tipSuggested: data?.tipSuggested === undefined || data?.tipSuggested === null ? '10,15,20' : String(data.tipSuggested)
});

// Cuenta dividida: una línea se parte en N partes iguales (2 decimales; la última absorbe el redondeo) para cobrar cada parte por separado.
export const MAX_SPLIT_PARTS = 10;
export const splitQtyParts = (qty, count) => {
  const total = Math.round(Number(qty) * 100);
  const n = Number(count);
  if (!Number.isInteger(n) || n < 2 || n > MAX_SPLIT_PARTS || !(total > 0)) return [];
  const base = Math.floor(total / n);
  if (base < 1) return [];
  const parts = Array(n).fill(base);
  parts[n - 1] += total - base * n;
  return parts.map((cents) => cents / 100);
};

export const splitLinePath = (orderId, lineId) => `${BASE_PATH}/orders/${orderId}/lines/${lineId}/split`;

// Propina sugerida (misma regla del back): de 0 a 4 porcentajes enteros de 1 a 100 sin repetir, separados por coma. Devuelve la lista ordenada o null si no es válida.
export const parseTipSuggested = (value) => {
  const raw = String(value ?? '').trim();
  if (raw === '') return [];
  const parts = raw.split(',').map((part) => part.trim());
  if (parts.length > 4 || parts.some((part) => !/^\d{1,3}$/.test(part))) return null;
  const numbers = parts.map(Number);
  if (numbers.some((n) => n < 1 || n > 100) || new Set(numbers).size !== numbers.length) return null;
  return [...numbers].sort((a, b) => a - b);
};
// Propina de un porcentaje sobre el total a cobrar (con impuesto), en centavos y redondeada una sola vez.
export const tipFor = (total, percent) => Math.round((Math.round(Number(total) * 100) * Number(percent)) / 100) / 100;

export const POS_ROUTE = '/billing/process/pointSales';
