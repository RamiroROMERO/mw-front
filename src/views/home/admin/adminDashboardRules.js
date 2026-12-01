// Reglas puras del dashboard de administrador (inicio). Sin React ni red: el back arma los datos y aquí solo se decide cómo mostrarlos.
import { adminRoot } from '@Constants/defaultValues';

// Una sección que el back no pudo calcular llega como `{ error: true }`; una que no aplica a la empresa (módulo apagado) llega como null.
export const sectionState = (section) => {
  if (section === null || section === undefined) return 'hidden';
  if (section.error) return 'error';
  return 'ready';
};

export const isAdminUser = (user) => Number(user?.isSystemAdmin) === 1;

// Variación contra el mes anterior: el color y la flecha dependen de si sube, baja o no hay base de comparación (null).
export const changeInfo = (change) => {
  if (change === null || change === undefined) return { tone: 'neutral', icon: 'bi-dash', text: '' };
  if (change > 0) return { tone: 'up', icon: 'bi-arrow-up-right', text: `+${change}%` };
  if (change < 0) return { tone: 'down', icon: 'bi-arrow-down-right', text: `${change}%` };
  return { tone: 'neutral', icon: 'bi-dash', text: '0%' };
};

// Qué porcentaje de lo que se debe o se cobra ya está vencido (0 si no hay saldo).
export const overduePercent = (total, overdue) => {
  const t = Number(total) || 0;
  if (t <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round(((Number(overdue) || 0) / t) * 100)));
};

// Barras de la serie de ventas: altura relativa al mes más alto (mínimo 2 % para que un mes sin ventas se vea como una raya).
export const buildBars = (series = []) => {
  const max = Math.max(...series.map((s) => Number(s.total) || 0), 0);
  return series.map((item) => ({
    month: item.month,
    total: Number(item.total) || 0,
    count: Number(item.count) || 0,
    height: max > 0 ? Math.max(2, Math.round(((Number(item.total) || 0) / max) * 100)) : 2
  }));
};

// `2026-07` -> índice de mes 0..11, para traducir el nombre del mes sin depender de la zona horaria.
export const monthIndex = (month) => Number(String(month).slice(5, 7)) - 1;

// Alertas que el administrador debe atender, en orden de importancia. Cada una lleva su clave de texto, los valores para armarlo y a qué pantalla lleva.
export const buildAlerts = (data) => {
  const alerts = [];
  const fiscal = data?.fiscal;
  if (sectionState(fiscal) === 'ready') {
    const expired = fiscal.alerts.filter((a) => a.level === 'expired');
    const warning = fiscal.alerts.filter((a) => a.level === 'warning');
    if (expired.length > 0) alerts.push({ id: 'fiscalExpired', level: 'danger', count: fiscal.alertCount, names: expired.map((a) => a.name).slice(0, 3).join(', '), to: `${adminRoot}/settings/taxDocuments` });
    else if (warning.length > 0) alerts.push({ id: 'fiscalWarning', level: 'warning', count: warning.length, names: warning.map((a) => a.name).slice(0, 3).join(', '), to: `${adminRoot}/settings/taxDocuments` });
  }
  const accounting = data?.accounting;
  if (sectionState(accounting) === 'ready') {
    if (accounting.unbalancedEntries > 0) alerts.push({ id: 'unbalancedEntries', level: 'danger', count: accounting.unbalancedEntries, to: `${adminRoot}/accounting/process/entryBalancing` });
    if (!accounting.period) alerts.push({ id: 'noPeriod', level: 'warning', count: 0, to: `${adminRoot}/accounting/reports/moduleOpeningClosing` });
    else if (!accounting.period.open) alerts.push({ id: 'periodClosed', level: 'warning', count: 0, names: accounting.period.name, to: `${adminRoot}/accounting/reports/moduleOpeningClosing` });
  }
  const inventory = data?.inventory;
  if (sectionState(inventory) === 'ready') {
    if (inventory.negativeStock > 0) alerts.push({ id: 'negativeStock', level: 'danger', count: inventory.negativeStock, to: `${adminRoot}/inventory/process/stock` });
    if (inventory.belowMinimum > 0) alerts.push({ id: 'belowMinimum', level: 'warning', count: inventory.belowMinimum, to: `${adminRoot}/inventory/process/stock` });
  }
  const receivables = data?.receivables;
  if (sectionState(receivables) === 'ready' && overduePercent(receivables.total, receivables.overdue) >= 50) {
    alerts.push({ id: 'receivablesOverdue', level: 'warning', count: overduePercent(receivables.total, receivables.overdue), to: `${adminRoot}/accounting/process/accountsReceivable` });
  }
  return alerts;
};

// Accesos rápidos: pantallas de uso diario por módulo. `module` es la clave de `data.modules` (si el módulo no está activo en la empresa no se muestran);
// `always` los deja siempre. Cada pantalla valida sus propios privilegios al abrirse.
export const SHORTCUTS = [
  { id: 'pointSales', icon: 'bi-cash-stack', module: 'billing', to: `${adminRoot}/billing/process/pointSales` },
  { id: 'invoicing', icon: 'bi-receipt', module: 'billing', to: `${adminRoot}/billing/process/invoicing` },
  { id: 'quotes', icon: 'bi-file-earmark-text', module: 'billing', to: `${adminRoot}/billing/process/quotes` },
  { id: 'purchases', icon: 'bi-cart-check', module: 'inventory', to: `${adminRoot}/inventory/process/purchases` },
  { id: 'stock', icon: 'bi-boxes', module: 'inventory', to: `${adminRoot}/inventory/process/stock` },
  { id: 'accountsReceivable', icon: 'bi-wallet2', module: 'accounting', to: `${adminRoot}/accounting/process/accountsReceivable` },
  { id: 'accountsPayable', icon: 'bi-credit-card-2-front', module: 'accounting', to: `${adminRoot}/accounting/process/accountsToPay` },
  { id: 'cashFlow', icon: 'bi-graph-up-arrow', module: 'accounting', to: `${adminRoot}/accounting/process/cashFlow` },
  { id: 'dailyItems', icon: 'bi-journal-text', module: 'accounting', to: `${adminRoot}/accounting/process/dailyItems` },
  { id: 'checks', icon: 'bi-bank', module: 'banks', to: `${adminRoot}/banks/process/checks` },
  { id: 'transfers', icon: 'bi-arrow-left-right', module: 'banks', to: `${adminRoot}/banks/process/transfers` },
  { id: 'users', icon: 'bi-people', always: true, to: `${adminRoot}/settings/userAccounts/users` },
  { id: 'taxDocuments', icon: 'bi-upc-scan', always: true, to: `${adminRoot}/settings/taxDocuments` }
];

// Con `modules` desconocido (null: el back no pudo leer la configuración) se muestran todos.
export const visibleShortcuts = (modules) => SHORTCUTS.filter((s) => s.always || !modules || modules[s.module]);
