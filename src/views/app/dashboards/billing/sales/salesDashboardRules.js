// Reglas puras del dashboard de ventas. Sin React ni red. Fechas por calendario `YYYY-MM-DD` armadas con los campos locales (no con toISOString, que cambia de día según la zona).

const pad = (n) => String(n).padStart(2, '0');
const toText = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const number = (value) => { const n = Number(value); return Number.isFinite(n) ? n : 0; };

export const PRESETS = ['thisMonth', 'lastMonth', 'last30', 'thisYear', 'lastYear', 'custom'];
export const MAX_DAYS = 400;

// Rango de cada atajo a partir de "hoy" (un Date). Los atajos terminan hoy salvo los de períodos ya cerrados. `custom` no tiene rango propio.
export const presetRange = (preset, today = new Date()) => {
  const y = today.getFullYear();
  const m = today.getMonth();
  switch (preset) {
    case 'thisMonth': return { startDate: toText(new Date(y, m, 1)), endDate: toText(today) };
    case 'lastMonth': return { startDate: toText(new Date(y, m - 1, 1)), endDate: toText(new Date(y, m, 0)) };
    case 'last30': return { startDate: toText(new Date(y, today.getMonth(), today.getDate() - 29)), endDate: toText(today) };
    case 'thisYear': return { startDate: `${y}-01-01`, endDate: toText(today) };
    case 'lastYear': return { startDate: `${y - 1}-01-01`, endDate: `${y - 1}-12-31` };
    default: return null;
  }
};

const toUtc = (text) => { const [y, m, d] = text.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const validDate = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text || '') && !Number.isNaN(toUtc(text));

// Validación local del rango personalizado (el back repite las mismas reglas). Devuelve ids de traducción por campo.
export const validateRange = ({ startDate, endDate }) => {
  const errors = {};
  if (!validDate(startDate)) errors.startDate = 'page.salesDashboard.error.startDate';
  if (!validDate(endDate)) errors.endDate = 'page.salesDashboard.error.endDate';
  if (Object.keys(errors).length === 0) {
    if (startDate > endDate) errors.endDate = 'page.salesDashboard.error.range';
    else if ((toUtc(endDate) - toUtc(startDate)) / 86400000 + 1 > MAX_DAYS) errors.endDate = 'page.salesDashboard.error.tooLarge';
  }
  return errors;
};

// Variación contra el período anterior: tono, ícono y texto. `inverse` marca como bueno lo que baja (por ejemplo, anuladas o devoluciones).
export const deltaInfo = (change, { inverse = false } = {}) => {
  if (change === null || change === undefined) return { tone: 'neutral', icon: 'bi-dash', text: '' };
  if (change === 0) return { tone: 'neutral', icon: 'bi-dash', text: '0%' };
  const up = change > 0;
  return { tone: (up !== inverse) ? 'up' : 'down', icon: up ? 'bi-arrow-up-right' : 'bi-arrow-down-right', text: `${up ? '+' : ''}${change}%` };
};

// Geometría de la gráfica de tendencia (SVG): una línea para el período y otra punteada para el anterior, con la misma escala. Devuelve rutas, puntos y marcas del eje.
export const buildTrendChart = (trend = [], { width = 640, height = 220, padding = { top: 12, right: 8, bottom: 24, left: 8 } } = {}) => {
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;
  const max = Math.max(...trend.map((t) => Math.max(number(t.total), number(t.previousTotal))), 0);
  const x = (i) => padding.left + (trend.length <= 1 ? innerW / 2 : (i / (trend.length - 1)) * innerW);
  const y = (value) => padding.top + innerH - (max > 0 ? (number(value) / max) * innerH : 0);
  const line = (key) => trend.map((t, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(t[key]).toFixed(1)}`).join(' ');
  const points = trend.map((t, i) => ({ x: x(i), y: y(t.total), bucket: t.bucket, total: number(t.total), previousBucket: t.previousBucket, previousTotal: number(t.previousTotal) }));
  const area = trend.length > 0 ? `${line('total')} L${x(trend.length - 1).toFixed(1)} ${(padding.top + innerH).toFixed(1)} L${x(0).toFixed(1)} ${(padding.top + innerH).toFixed(1)} Z` : '';
  return { max, current: line('total'), previous: line('previousTotal'), area, points, baseline: padding.top + innerH, width, height };
};

// Etiquetas del eje X: primer, medio y último punto (en períodos cortos, más).
export const axisLabels = (trend = []) => {
  if (trend.length === 0) return [];
  if (trend.length <= 7) return trend.map((t, i) => ({ index: i, bucket: t.bucket }));
  const last = trend.length - 1;
  return [0, Math.round(last / 4), Math.round(last / 2), Math.round((3 * last) / 4), last].map((index) => ({ index, bucket: trend[index].bucket }));
};

// `2026-11-05` -> `05/11`; `2026-11` -> índice de mes (para traducir el nombre con Intl).
export const bucketKind = (bucket) => (String(bucket).length === 7 ? 'month' : 'day');
export const dayLabel = (bucket) => `${String(bucket).slice(8, 10)}/${String(bucket).slice(5, 7)}`;
export const monthIndex = (bucket) => Number(String(bucket).slice(5, 7)) - 1;

// Barras por día de la semana: alto relativo al día más fuerte (mínimo 2 %) y marca del mejor día.
export const buildWeekdayBars = (weekdays = []) => {
  const max = Math.max(...weekdays.map((d) => number(d.total)), 0);
  const best = max > 0 ? weekdays.findIndex((d) => number(d.total) === max) : -1;
  return weekdays.map((d, i) => ({ day: d.day, total: number(d.total), invoices: number(d.invoices), height: max > 0 ? Math.max(2, Math.round((number(d.total) / max) * 100)) : 2, best: i === best }));
};

// Participación de una fila del ranking como ancho de barra (relativo al primero, para que la primera llene la barra).
export const rankingWidths = (rows = []) => {
  const max = Math.max(...rows.map((r) => number(r.total)), 0);
  return rows.map((r) => ({ ...r, width: max > 0 ? Math.max(2, Math.round((number(r.total) / max) * 100)) : 0 }));
};

// Un indicador de comparación de `comparison` listo para pintar.
export const KPI_ORDER = ['sales', 'invoices', 'averageTicket', 'profit'];

// Resumen en una frase de qué cambió: el indicador de ventas y los factores (facturas y ticket). null si no hay comparación.
export const salesInsight = (comparison) => {
  if (!comparison) return null;
  const { sales, invoices, averageTicket } = comparison;
  if (sales.change === null) return null;
  const direction = sales.change > 0 ? 'up' : sales.change < 0 ? 'down' : 'flat';
  if (direction === 'flat') return { direction, driver: null };
  let driver = 'both';
  const inv = invoices.change;
  const tick = averageTicket.change;
  if (inv !== null && tick !== null) {
    const invSame = (inv > 0) === (sales.change > 0);
    const tickSame = (tick > 0) === (sales.change > 0);
    if (invSame && !tickSame) driver = 'invoices';
    else if (!invSame && tickSame) driver = 'ticket';
    else if (!invSame && !tickSame) driver = 'none';
  }
  return { direction, driver };
};
