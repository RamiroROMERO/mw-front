import { showDate } from '@Helpers/companyDate';
import { WIDTH, pair, wrap } from './restaurantPrinting';

// Reportes de cierre para la impresora de tickets (80 mm, SPEC ERP-CRM-22): resumido, detallado, por forma de pago y de propinas. Funciones puras: reciben lo que devuelve
// `GET close/report` (datos de lo guardado) y el efectivo (fondo, contado, esperado y diferencia) y devuelven las líneas [{ text, bold?, big?, center? }] para ESC/POS.
export const REPORT_KINDS = ['summary', 'detail', 'methods', 'tips'];
export const reportTitleKey = (kind) => `page.restaurant.close.report.${kind}`;

const LINE = '-'.repeat(WIDTH);
const DOUBLE = '='.repeat(WIDTH);
const m2 = (n) => (Math.round((Number(n) || 0) * 100) / 100).toFixed(2);
// Resta que se imprime con signo: un monto en 0 sale "0.00" y no "-0.00".
const neg = (n) => (Math.round((Number(n) || 0) * 100) === 0 ? '0.00' : `-${m2(n)}`);
const num = (n) => Number(n) || 0;
const sum = (list, pick) => list.reduce((s, item) => s + num(pick(item)), 0);
const cents = (n) => Math.round(num(n) * 100);

const header = (data, title) => {
  const out = [];
  const c = data.company || {};
  if (c.name) for (const piece of wrap(c.name, WIDTH)) out.push({ text: piece, center: true, bold: true });
  if (c.rtn) out.push({ text: `RTN: ${c.rtn}`, center: true });
  out.push({ text: LINE });
  out.push({ text: title, center: true, bold: true, big: true });
  const close = data.close || {};
  out.push({ text: `Fecha: ${showDate(close.date)}` });
  if (close.registerId) out.push({ text: `Caja: ${close.registerId}` });
  if (close.cashierName) out.push({ text: `Cajero: ${close.cashierName}` });
  out.push({ text: close.id > 0 ? `Cierre No. ${close.id}${close.state === 'VOID' ? ' (ANULADO)' : ''}` : 'Dia abierto: aun sin cierre', bold: close.id === 0 });
  out.push({ text: LINE });
  return out;
};

const signature = () => [{ text: '' }, { text: '' }, { text: '_'.repeat(WIDTH - 10), center: true }, { text: 'Firma del cajero', center: true }];

// Efectivo: fondo + ventas en efectivo + propinas en efectivo - propinas pagadas + entradas - salidas = esperado; contado y diferencia.
const cashLines = (f, cash) => {
  const out = [{ text: 'EFECTIVO', bold: true }];
  out.push({ text: pair('Fondo inicial', m2(cash.initialValue)) });
  out.push({ text: pair('Ventas en efectivo', m2(f.cashSales)) });
  out.push({ text: pair('Propinas en efectivo', m2(f.tips?.cash)) });
  out.push({ text: pair('Propinas pagadas', neg(f.payouts?.cash)) });
  out.push({ text: pair('Entradas de efectivo', m2(f.movements?.entries)) });
  out.push({ text: pair('Salidas de efectivo', neg(f.movements?.exits)) });
  out.push({ text: pair('ESPERADO', m2(cash.expected)), bold: true });
  out.push({ text: pair('CONTADO', m2(cash.counted)), bold: true });
  out.push({ text: pair('DIFERENCIA', m2(cash.difference)), bold: true, big: true });
  return out;
};

const salesLines = (f) => {
  const t = f.tickets || {};
  const inv = f.invoices || {};
  const out = [{ text: 'VENTAS', bold: true }];
  out.push({ text: pair(`Tickets cobrados (${num(t.paidCount)})`, m2(t.paid)) });
  out.push({ text: pair(`Tickets facturados (${num(t.invoicedCount)})`, m2(t.invoiced)) });
  out.push({ text: pair(`Facturas directas (${num(inv.count)})`, m2(inv.total)) });
  out.push({ text: pair('TOTAL VENTAS', m2(f.sales)), bold: true });
  if (num(t.voidCount) > 0 || num(inv.voidedCount) > 0) out.push({ text: pair(`Anulados (${num(t.voidCount) + num(inv.voidedCount)}) no suman`, m2(t.void)) });
  return out;
};

const methodLines = (f) => {
  const out = [{ text: 'FORMAS DE PAGO', bold: true }];
  const methods = f.methods || [];
  if (methods.length === 0) out.push({ text: 'Sin ventas' });
  for (const m of methods) out.push({ text: pair(`${m.description}${m.isCash ? ' (efectivo)' : ''}`, m2(m.total)) });
  out.push({ text: pair('TOTAL', m2(sum(methods, (m) => m.total))), bold: true });
  return out;
};

export const summaryLines = (data, cash) => {
  const f = data.figures || {};
  const out = header(data, 'CIERRE RESUMIDO');
  out.push(...salesLines(f), { text: LINE }, ...methodLines(f), { text: LINE });
  out.push({ text: pair('Propinas recibidas', m2(f.tips?.total)) });
  out.push({ text: pair(`Propinas pagadas (${num(f.payouts?.count)})`, m2(f.payouts?.total)) });
  out.push({ text: LINE }, ...cashLines(f, cash), { text: DOUBLE }, ...signature());
  return out;
};

export const detailLines = (data, cash) => {
  const f = data.figures || {};
  const out = header(data, 'CIERRE DETALLADO');
  out.push({ text: 'TICKETS', bold: true });
  const tickets = data.tickets || [];
  if (tickets.length === 0) out.push({ text: 'Sin tickets' });
  for (const t of tickets) {
    const flag = t.state === 'VOID' ? ' ANULADO' : t.invoiced ? ' (fact.)' : '';
    out.push({ text: pair(`${t.number} ${t.time}${flag}`, t.state === 'VOID' ? `(${m2(t.total)})` : m2(t.total)) });
    const detail = [t.waiter, ...(t.methods || []).map((p) => `${p.name} ${m2(p.total)}`)].filter(Boolean).join(' / ');
    if (detail) for (const piece of wrap(`   ${detail}`, WIDTH)) out.push({ text: piece });
  }
  const invoices = data.invoices || [];
  if (invoices.length > 0) {
    out.push({ text: LINE }, { text: 'FACTURAS DIRECTAS', bold: true });
    for (const i of invoices) out.push({ text: pair(`${i.number}${i.voided ? ' ANULADA' : ''}`, i.voided ? `(${m2(i.total)})` : m2(i.total)) });
  }
  out.push({ text: LINE }, ...salesLines(f), { text: LINE }, ...methodLines(f), { text: LINE }, ...cashLines(f, cash), { text: DOUBLE }, ...signature());
  return out;
};

export const methodsLines = (data, cash) => {
  const f = data.figures || {};
  const out = header(data, 'POR FORMA DE PAGO');
  const methods = f.methods || [];
  const tipMethods = f.tips?.methods || [];
  out.push({ text: 'VENTAS POR FORMA DE PAGO', bold: true });
  if (methods.length === 0) out.push({ text: 'Sin ventas' });
  for (const m of methods) out.push({ text: pair(`${m.description}${m.isCash ? ' (efectivo)' : ''}`, m2(m.total)) });
  out.push({ text: pair('TOTAL VENTAS', m2(sum(methods, (m) => m.total))), bold: true });
  out.push({ text: LINE }, { text: 'PROPINAS POR FORMA DE PAGO', bold: true });
  if (tipMethods.length === 0) out.push({ text: 'Sin propinas' });
  for (const m of tipMethods) out.push({ text: pair(`${m.description} (${num(m.count)})${m.isCash ? ' efectivo' : ''}`, m2(m.total)) });
  out.push({ text: pair('TOTAL PROPINAS', m2(sum(tipMethods, (m) => m.total))), bold: true });
  out.push({ text: LINE }, { text: pair('Efectivo esperado', m2(cash.expected)), bold: true }, { text: pair('Efectivo contado', m2(cash.counted)) }, { text: pair('Diferencia', m2(cash.difference)), bold: true }, { text: DOUBLE }, ...signature());
  return out;
};

// Propinas por mesero y forma de pago, lo recibido (pendiente o pagado) y lo pagado el día.
export const tipsLines = (data) => {
  const out = header(data, 'REPORTE DE PROPINAS');
  const tips = data.tips || [];
  out.push({ text: 'PROPINAS RECIBIDAS', bold: true });
  if (tips.length === 0) out.push({ text: 'Sin propinas' });
  const waiters = [...new Set(tips.map((t) => t.waiter))];
  for (const waiter of waiters) {
    const rows = tips.filter((t) => t.waiter === waiter);
    out.push({ text: pair(waiter, m2(sum(rows, (r) => r.total))), bold: true });
    for (const r of rows) out.push({ text: pair(`   ${r.method} ${r.state === 'PAID' ? 'pagada' : 'pendiente'} (${num(r.count)})`, m2(r.total)) });
  }
  const pending = sum(tips.filter((t) => t.state !== 'PAID'), (t) => t.total);
  out.push({ text: LINE });
  out.push({ text: pair('Total propinas', m2(sum(tips, (t) => t.total))), bold: true });
  out.push({ text: pair('Pendientes de pago', m2(pending)) });
  const payouts = data.payouts || [];
  out.push({ text: LINE }, { text: 'PAGOS DE PROPINAS DEL DIA', bold: true });
  if (payouts.length === 0) out.push({ text: 'Sin pagos' });
  for (const p of payouts) out.push({ text: pair(`${p.waiter} - ${p.method}${p.isCash ? ' (efectivo)' : ''}`, m2(p.total)) });
  out.push({ text: pair('Total pagado', m2(sum(payouts, (p) => p.total))), bold: true }, { text: DOUBLE }, ...signature());
  return out;
};

const BUILDERS = { summary: summaryLines, detail: detailLines, methods: methodsLines, tips: tipsLines };
export const buildReportLines = (kind, data, cash) => (BUILDERS[kind] || summaryLines)(data, normalizeCash(cash, data));

// Efectivo del reporte: lo que da el cierre guardado o, si el día sigue abierto, lo que digita la persona en la vista previa. Siempre números.
export const normalizeCash = (cash, data) => {
  const close = data?.close || {};
  const base = close.id > 0 ? { initialValue: close.initialValue, counted: close.counted, expected: close.expected, difference: close.difference } : {};
  const source = { ...base, ...(cash || {}) };
  return { initialValue: num(source.initialValue), counted: num(source.counted), expected: num(source.expected), difference: num(source.difference) };
};

export const reportUrlParams = ({ closeId = 0, sessionId = 0 }) => (num(closeId) > 0 ? { closeId: num(closeId) } : { sessionId: num(sessionId) });
export const totalsAgree = (data) => cents(sum(data.figures?.methods || [], (m) => m.total)) === cents(data.figures?.sales);
