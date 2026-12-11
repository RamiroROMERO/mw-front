import { PAYMENT_METHODS_PATH, buildPosRows, receivedAndChange } from '../pointSales/posPaymentRules';
import { buildPayments, toCents, validatePayments } from '../invoicing/invoicePaymentRules';

// Reglas puras del cobro de la cafetería (SPEC ERP-CRM-22, entrega 2). Mismas reglas que el back (pay/cafeteriaPayRules.js): el front valida antes de llamar y el back decide.
// Las formas de pago y el vuelto se reutilizan de las del POS (sin modificarlas), con una diferencia: el vuelto solo exige que haya parte en efectivo.
export { PAYMENT_METHODS_PATH };
export const BASE_PATH = 'billing/process/cafeteria';
export const MODES = ['TICKET', 'INVOICE'];
const P = 'page.cafeteria.pay.error';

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

export const buildPayBody = ({ sessionId, mode, lines, selected, rows, receivedValue, tip, customerName, customerDNI, notes }) => {
  const body = { sessionId, mode, payments: buildPayments(rows) };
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

export const normalizeSettings = (data) => ({
  configured: Boolean(data?.configured), ticketDocumentCode: data?.ticketDocumentCode || '', invoiceDocumentCode: data?.invoiceDocumentCode || '', allowTicket: Boolean(data?.allowTicket), allowInvoice: Boolean(data?.allowInvoice),
  tipEnabled: Boolean(data?.tipEnabled), tipCashAccounting: Boolean(data?.tipCashAccounting), tipPayPeriod: data?.tipPayPeriod || 'DAY', tipsPayableCtaCode: data?.tipsPayableCtaCode || '', recipeStock: Boolean(data?.recipeStock)
});

export const POS_ROUTE = '/billing/process/pointSales';
