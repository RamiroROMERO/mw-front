// Reglas de la Vista 360 de cliente (SPEC ERP-CRM-15): ruta, lectura segura de la respuesta del back y datos de las barras (antigüedad y ventas por mes), alertas y opciones del buscador.
// El back calcula todo (saldo, crédito, ventas, alertas); aquí solo se prepara lo que se dibuja.
export const BASE_PATH = 'billing/process/customer360';
export const AGING_KEYS = ['current', 'd1to30', 'd31to60', 'd61to90', 'd91to120', 'over120'];
export const TIMELINE_TYPES = ['invoice', 'quote', 'creditNote', 'debitNote', 'payment'];

export const isCustomerId = (value) => Number.isInteger(Number(value)) && Number(value) > 0;

const EMPTY_CREDIT = { requested: false, days: 0, balance: 0, limit: null, available: null, overLimit: false, usedPercent: null };
const EMPTY_BALANCE = { total: 0, aging: {}, documents: 0, overdueCount: 0, overdueTotal: 0, maxOverdueDays: 0, overdue: [] };
const EMPTY_SALES = {
  series: [], last12Months: { invoices: 0, total: 0 }, yearToDate: { current: 0, previous: 0, change: 0, changePercent: null },
  history: { invoices: 0, total: 0, averageTicket: 0, firstPurchase: null, lastPurchase: null, daysSinceLastPurchase: null }
};

// Respuesta del back con valores por omisión (nunca rompe la pantalla si falta una sección).
export const normalizeOverview = (data) => {
  if (!data || !data.profile) return null;
  return {
    date: data.date || '',
    profile: data.profile,
    credit: { ...EMPTY_CREDIT, ...(data.credit || {}) },
    balance: { ...EMPTY_BALANCE, ...(data.balance || {}), overdue: Array.isArray(data.balance?.overdue) ? data.balance.overdue : [] },
    sales: { ...EMPTY_SALES, ...(data.sales || {}), series: Array.isArray(data.sales?.series) ? data.sales.series : [] },
    quotes: { summary: { count: 0, total: 0, ...(data.quotes?.summary || {}) }, recent: Array.isArray(data.quotes?.recent) ? data.quotes.recent : [] },
    recent: Array.isArray(data.recent) ? data.recent : [],
    alerts: Array.isArray(data.alerts) ? data.alerts : []
  };
};

// Barras de antigüedad: cada tramo con su valor y su porcentaje del total por cobrar (0 si no hay saldo). Un saldo negativo (a favor del cliente) no se dibuja.
export const agingBars = (aging = {}) => {
  const values = AGING_KEYS.map((key) => ({ key, value: Number(aging[key]) || 0 }));
  const total = values.reduce((sum, item) => sum + Math.max(item.value, 0), 0);
  return values.map((item) => ({ ...item, percent: total > 0 && item.value > 0 ? Math.round((item.value / total) * 1000) / 10 : 0 }));
};

// Barras de ventas por mes (altura relativa al mejor mes; una venta pequeña no desaparece: mínimo 3 %). Etiqueta MM/AA.
export const salesBars = (series = []) => {
  const max = Math.max(0, ...series.map((s) => Number(s.total) || 0));
  return series.map((s) => {
    const total = Number(s.total) || 0;
    const [year, month] = String(s.month).split('-');
    return { month: s.month, label: `${month}/${String(year).slice(2)}`, total, invoices: Number(s.invoices) || 0, percent: max > 0 && total > 0 ? Math.max(3, Math.round((total / max) * 100)) : 0 };
  });
};

// Cada alerta del back a su texto: id de traducción y valores. El orden es el del back (de la más urgente a la menos).
export const alertView = (alert) => {
  const base = `page.customer360.alert.${alert.code}`;
  const levels = { removed: 'secondary', overLimit: 'danger', overdue: 'danger', noPurchase: 'warning' };
  return { code: alert.code, id: base, level: levels[alert.code] || 'warning', values: { ...alert } };
};

// Opciones del buscador de clientes: "nombre (RTN)".
export const searchOptions = (rows) => (Array.isArray(rows) ? rows : []).map((r) => ({ value: Number(r.id), label: r.dni ? `${r.name} (${r.dni})` : r.name }));

// Una opción que no esté en la lista (cliente cargado por enlace) se agrega para que el selector muestre su nombre.
export const withSelected = (options, selectedId, name) => (options.some((o) => o.value === Number(selectedId)) || !(Number(selectedId) > 0) ? options : [{ value: Number(selectedId), label: name || `#${selectedId}` }, ...options]);

// Texto del movimiento de la línea de tiempo: el signo ya viene en el valor (las notas de crédito, negativas).
export const timelineTypeId = (type) => `page.customer360.timeline.${TIMELINE_TYPES.includes(type) ? type : 'other'}`;

// Contactos con algún dato (nombre, teléfono, celular o correo), para no mostrar tarjetas vacías.
export const contactsOf = (profile = {}) => [
  { key: 'purchase', name: profile.purchaseContactName, role: profile.purchaseContactRole, phone: profile.purchaseContactPhone, mobile: profile.purchaseContactMobile, email: profile.purchaseContactEmail },
  { key: 'payment', name: profile.paymentContactName, role: profile.paymentContactRole, phone: profile.paymentContactPhone, mobile: profile.paymentContactMobile, email: profile.paymentContactEmail }
].filter((c) => [c.name, c.phone, c.mobile, c.email].some((v) => String(v || '').trim() !== ''));
