// Impresión de comandas y etiquetas del restaurante (SPEC ERP-CRM-22, entrega 3). Las impresoras USB son del equipo de caja, así que el destino se guarda en este navegador (por estación)
// y se imprime con ESC/POS por WebUSB; si el equipo no tiene impresora elegida (o el navegador no soporta WebUSB) se abre la hoja de 80 mm del respaldo con `window.print()`.
// Aquí viven las partes puras (texto, bytes, registro de impresoras) para probarlas sin hardware.
import { showDate } from '@Helpers/companyDate';

export const PRINTERS_KEY = 'cft_printers';
export const DEFAULT_KEY = 'default';
export const LABELS_KEY = 'labels';
export const RECEIPT_KEY = 'receipt';
export const AUTO_RECEIPT_KEY = 'cft_print_receipt';
export const WIDTH = 42; // caracteres por línea en papel de 80 mm (fuente A)

const ESC = 0x1b;
const GS = 0x1d;

// La impresora térmica recibe ASCII: sin acentos ni caracteres fuera de rango.
export const toAscii = (text) => String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7e]/gu, '?');

// Parte un texto en líneas de hasta `width` caracteres sin cortar palabras (una palabra más larga se corta).
export const wrap = (text, width = WIDTH) => {
  const words = toAscii(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    let rest = word;
    while (rest.length > width) {
      if (current) { lines.push(current); current = ''; }
      lines.push(rest.slice(0, width));
      rest = rest.slice(width);
    }
    if (!current) current = rest;
    else if (`${current} ${rest}`.length <= width) current = `${current} ${rest}`;
    else { lines.push(current); current = rest; }
  }
  if (current) lines.push(current);
  return lines;
};

const hhmm = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

// Líneas de texto de la comanda de una estación: [{ text, big?, bold?, center? }].
export const comandaLines = (comanda, station) => {
  const out = [];
  out.push({ text: station.name ? station.name.toUpperCase() : 'COMANDA', center: true, bold: true });
  out.push({ text: comanda.kind === 'REPRINT' ? '*** REIMPRESION ***' : 'COMANDA', center: true });
  if (comanda.serviceType === 'DELIVERY') out.push({ text: '*** DOMICILIO ***', center: true, bold: true });
  else if (comanda.serviceType === 'TAKEOUT') out.push({ text: '*** PARA LLEVAR ***', center: true, bold: true });
  out.push({ text: comanda.ref, center: true, big: true, bold: true });
  if (comanda.customerName) out.push({ text: comanda.customerName, center: true });
  out.push({ text: `${comanda.waiterName ? `${comanda.waiterName} - ` : ''}${hhmm(comanda.at)}`, center: true });
  out.push({ text: '-'.repeat(WIDTH) });
  for (const line of station.lines) {
    for (const [index, piece] of wrap(`${line.qty} x ${line.name}`, WIDTH).entries()) out.push({ text: piece, bold: true, big: index === 0 });
    if (line.options.length) for (const piece of wrap(`   ${line.options.join(', ')}`, WIDTH)) out.push({ text: piece });
    if (line.note) for (const piece of wrap(`   NOTA: ${line.note}`, WIDTH)) out.push({ text: piece, bold: true });
  }
  out.push({ text: '-'.repeat(WIDTH) });
  return out;
};

// Etiqueta de un vaso: referencia del pedido, producto, opciones y nota.
export const labelLines = (comanda, label) => {
  const out = [{ text: comanda.ref, bold: true }, { text: label.name, big: true, bold: true }];
  if (label.options.length) for (const piece of wrap(label.options.join(', '), WIDTH)) out.push({ text: piece });
  if (label.note) for (const piece of wrap(`NOTA: ${label.note}`, WIDTH)) out.push({ text: piece, bold: true });
  return out;
};

// Recibo del ticket (80 mm): encabezado de la empresa, líneas con sus opciones, totales, propina, formas de pago y vuelto. `receipt` es lo que devuelve `GET tickets/:id/receipt`.
const money2 = (n) => (Math.round((Number(n) || 0) * 100) / 100).toFixed(2);
// Texto a la izquierda y monto a la derecha en una sola línea de WIDTH caracteres (el texto se recorta si no cabe).
export const pair = (left, right, width = WIDTH) => {
  const r = toAscii(right);
  const l = toAscii(left).slice(0, Math.max(0, width - r.length - 1));
  return `${l}${' '.repeat(Math.max(1, width - l.length - r.length))}${r}`;
};

export const receiptLines = (receipt) => {
  const out = [];
  const c = receipt.company || {};
  if (c.name) for (const piece of wrap(c.name, WIDTH)) out.push({ text: piece, center: true, bold: true });
  if (c.rtn) out.push({ text: `RTN: ${c.rtn}`, center: true });
  for (const part of [c.address1, c.phone]) if (part) for (const piece of wrap(part, WIDTH)) out.push({ text: piece, center: true });
  out.push({ text: '-'.repeat(WIDTH) });
  out.push({ text: receipt.voided ? 'TICKET ANULADO' : 'TICKET', center: true, bold: true, big: true });
  out.push({ text: receipt.number, center: true, bold: true });
  out.push({ text: `Fecha: ${showDate(receipt.date)}` });
  if (receipt.waiterName) out.push({ text: `Atendio: ${receipt.waiterName}` });
  if (receipt.customerName) out.push({ text: `Cliente: ${receipt.customerName}` });
  out.push({ text: '-'.repeat(WIDTH) });
  for (const line of receipt.lines || []) {
    for (const piece of wrap(`${line.qty} x ${line.name}`, WIDTH - 10).slice(0, 1)) out.push({ text: pair(piece, money2(line.total)) });
    for (const piece of wrap(`${line.qty} x ${line.name}`, WIDTH - 10).slice(1)) out.push({ text: `  ${piece}` });
    if ((line.options || []).length) for (const piece of wrap(`   ${line.options.join(', ')}`, WIDTH)) out.push({ text: piece });
  }
  out.push({ text: '-'.repeat(WIDTH) });
  out.push({ text: pair('Subtotal', money2(receipt.subtotal)) });
  if (Number(receipt.discount) > 0) out.push({ text: pair('Descuento', `-${money2(receipt.discount)}`) });
  out.push({ text: pair('Impuesto', money2(receipt.tax)) });
  out.push({ text: pair('TOTAL', money2(receipt.total)), bold: true, big: true });
  if (Number(receipt.tip) > 0) out.push({ text: pair('Propina', money2(receipt.tip)) });
  out.push({ text: '-'.repeat(WIDTH) });
  for (const p of receipt.payments || []) out.push({ text: pair(p.name, money2(p.total)) });
  if (Number(receipt.change) > 0) out.push({ text: pair('Vuelto', money2(receipt.change)) });
  out.push({ text: '-'.repeat(WIDTH) });
  if (receipt.voided && receipt.voidReason) for (const piece of wrap(`Motivo: ${receipt.voidReason}`, WIDTH)) out.push({ text: piece });
  out.push({ text: 'Este ticket no es una factura.', center: true });
  out.push({ text: 'Gracias por su visita', center: true });
  return out;
};

export const testLines = (name) => [
  { text: 'PRUEBA DE IMPRESION', center: true, bold: true, big: true },
  { text: toAscii(name || 'Impresora'), center: true },
  { text: new Date().toLocaleString(), center: true },
  { text: 'Si lee esto, la impresora funciona.', center: true }
];

// Líneas a bytes ESC/POS: iniciar, alinear, negrita, doble tamaño, avance y corte.
export const escposBytes = (lines) => {
  const bytes = [ESC, 0x40];
  for (const line of lines) {
    bytes.push(ESC, 0x61, line.center ? 1 : 0, ESC, 0x45, line.bold ? 1 : 0, GS, 0x21, line.big ? 0x11 : 0x00);
    for (const ch of toAscii(line.text)) bytes.push(ch.charCodeAt(0));
    bytes.push(0x0a);
  }
  bytes.push(ESC, 0x45, 0, GS, 0x21, 0, ESC, 0x61, 0, 0x0a, 0x0a, 0x0a, GS, 0x56, 0x42, 0x00);
  return Uint8Array.from(bytes);
};

// ---- registro de impresoras (por estación, en este navegador)
export const readPrinters = (storage = globalThis.localStorage) => {
  try { return JSON.parse(storage.getItem(PRINTERS_KEY)) || {}; } catch { return {}; }
};

export const savePrinter = (key, printer, storage = globalThis.localStorage) => {
  const all = readPrinters(storage);
  if (printer) all[key] = { vendorId: printer.vendorId, productId: printer.productId, serialNumber: printer.serialNumber || '', name: printer.name || '' };
  else delete all[key];
  storage.setItem(PRINTERS_KEY, JSON.stringify(all));
  return all;
};

// Impresora de una estación; si no tiene, la predeterminada del equipo. Para las etiquetas: la de etiquetas y, si no, la predeterminada.
export const printerFor = (key, all = readPrinters()) => all[key] || all[DEFAULT_KEY] || null;

export const stationKey = (stationId) => (Number(stationId) > 0 ? `station-${Number(stationId)}` : DEFAULT_KEY);

// Trabajos de una comanda: una impresión por estación y copia, y las etiquetas si se piden.
export const buildJobs = (comanda, { withLabels = false } = {}) => {
  const jobs = [];
  for (const station of comanda.stations) {
    for (let copy = 0; copy < station.copies; copy += 1) jobs.push({ key: stationKey(station.stationId), kind: 'comanda', lines: comandaLines(comanda, station) });
  }
  if (withLabels) for (const label of comanda.labels) jobs.push({ key: LABELS_KEY, kind: 'label', lines: labelLines(comanda, label) });
  return jobs;
};

export const usbSupported = () => typeof navigator !== 'undefined' && Boolean(navigator.usb);

// Pide al usuario elegir una impresora USB (el navegador muestra su selector).
export const pickPrinter = async () => {
  const device = await navigator.usb.requestDevice({ filters: [] });
  return { vendorId: device.vendorId, productId: device.productId, serialNumber: device.serialNumber || '', name: device.productName || 'USB' };
};

const sameDevice = (device, saved) => device.vendorId === saved.vendorId && device.productId === saved.productId && (!saved.serialNumber || device.serialNumber === saved.serialNumber);

// Envía bytes al dispositivo guardado (ya autorizado antes con `pickPrinter`).
export const sendToPrinter = async (saved, bytes) => {
  const device = (await navigator.usb.getDevices()).find((d) => sameDevice(d, saved));
  if (!device) throw new Error('printer.notFound');
  await device.open();
  try {
    if (device.configuration === null) await device.selectConfiguration(1);
    const iface = device.configuration.interfaces.find((i) => i.alternates.some((a) => a.endpoints.some((e) => e.direction === 'out' && e.type === 'bulk')));
    if (!iface) throw new Error('printer.noEndpoint');
    await device.claimInterface(iface.interfaceNumber);
    const endpoint = iface.alternates[0].endpoints.find((e) => e.direction === 'out' && e.type === 'bulk');
    for (let i = 0; i < bytes.length; i += 4096) await device.transferOut(endpoint.endpointNumber, bytes.slice(i, i + 4096));
    await device.releaseInterface(iface.interfaceNumber);
  } finally {
    await device.close();
  }
};

// Respaldo: hoja de 80 mm con el diálogo de impresión del navegador (imprime en la impresora predeterminada del sistema).
export const printWithBrowser = (jobs) => {
  const html = jobs.map((job) => `<pre>${job.lines.map((l) => `<div style="${l.center ? 'text-align:center;' : ''}${l.bold ? 'font-weight:bold;' : ''}${l.big ? 'font-size:18px;' : ''}">${toAscii(l.text).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>`).join('')}</pre>`).join('<hr/>');
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(frame);
  frame.contentDocument.write(`<html><head><style>@page{size:80mm auto;margin:2mm}body{width:76mm;font-family:monospace;font-size:12px}pre{margin:0;white-space:pre-wrap}hr{border:0;border-top:1px dashed #000;page-break-after:always}</style></head><body>${html}</body></html>`);
  frame.contentDocument.close();
  frame.contentWindow.focus();
  frame.contentWindow.print();
  setTimeout(() => frame.remove(), 1500);
};

// Imprime los trabajos: por WebUSB en la impresora de cada estación y, si no hay o falla, el resto por el navegador. Devuelve { sent, fallback, errors }.
export const printJobs = async (jobs, { printers = readPrinters(), send = sendToPrinter, browser = printWithBrowser, usb = usbSupported() } = {}) => {
  const pending = [];
  const errors = [];
  let sent = 0;
  for (const job of jobs) {
    const saved = printerFor(job.key, printers);
    if (!saved || !usb) { pending.push(job); continue; }
    try { await send(saved, escposBytes(job.lines)); sent += 1; } catch (err) { errors.push(err.message); pending.push(job); }
  }
  if (pending.length > 0) browser(pending);
  return { sent, fallback: pending.length, errors };
};
