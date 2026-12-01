// Reglas puras del dashboard de Contabilidad. Sin React ni red.
import { adminRoot } from '@Constants/defaultValues';
import { sectionState } from '../admin/adminDashboardRules';

// Pantalla que identifica al personal de Contabilidad (Proceso -> Partidas de Diario). El back exige este mismo privilegio en `GET accounting/dashboard` (el administrador entra sin él).
export const ACCOUNTING_ACCESS_CODE = '03.02.003';

// `modules` es `mw_current_userModules` ({ [code]: { active } }): la pantalla Partidas de Diario asignada y activa.
export const hasAccountingAccess = (modules) => {
  const entry = modules?.[ACCOUNTING_ACCESS_CODE];
  return Boolean(entry) && Number(entry.active) === 1;
};

const acc = (path) => `${adminRoot}/accounting/${path}`;
const number = (value) => { const n = Number(value); return Number.isFinite(n) ? n : 0; };

// Ingresos contra costos y gastos por mes como barras pareadas con la misma escala. Un valor negativo (por ejemplo, un reverso de costos) se dibuja con la altura mínima: el signo lo da el neto.
export const buildResultBars = (series = []) => {
  const max = Math.max(...series.map((s) => Math.max(number(s.income), number(s.outflow))), 0);
  const h = (value) => (max > 0 ? Math.max(2, Math.round((Math.max(0, number(value)) / max) * 100)) : 2);
  return series.map((s) => ({ month: s.month, income: number(s.income), outflow: number(s.outflow), profit: number(s.profit), incomeHeight: h(s.income), outflowHeight: h(s.outflow) }));
};

// Tono de una variación: lo que sube es bueno en ingresos y utilidad y malo en costos y gastos (`inverse`).
export const deltaTone = (change, { inverse = false } = {}) => {
  if (change === null || change === undefined || change === 0) return 'neutral';
  return ((change > 0) !== inverse) ? 'up' : 'down';
};

// Barras horizontales de las cuentas con más gasto: ancho relativo a la mayor (mínimo 2 %).
export const buildAccountBars = (rows = []) => {
  const max = Math.max(...rows.map((r) => number(r.value)), 0);
  return rows.map((r) => ({ ...r, value: number(r.value), width: max > 0 ? Math.max(2, Math.round((Math.max(0, number(r.value)) / max) * 100)) : 0 }));
};

// Porcentaje vencido de una cartera (0 si no hay saldo).
export const overduePercent = (total, overdue) => (number(total) > 0 ? Math.min(100, Math.max(0, Math.round((number(overdue) / number(total)) * 100))) : 0);

// Los controles de integridad como lista ordenada: cada uno con su cantidad (null = la base no tiene esa información) y su gravedad cuando es mayor que cero.
export const buildChecks = (control) => {
  if (!control || control.error) return [];
  const rows = [
    { id: 'unbalancedMonth', count: control.unbalancedMonth.count, level: 'danger', to: acc('process/entryBalancing'), detail: control.unbalancedMonth.total },
    { id: 'unbalancedYear', count: control.unbalancedYear.count, level: 'warning', to: acc('process/entryBalancing'), detail: control.unbalancedYear.total },
    { id: 'linesWithoutAccount', count: control.linesWithoutAccount, level: 'danger', to: acc('process/entryBalancing') },
    { id: 'futureDatedLines', count: control.futureDatedLines, level: 'danger', to: acc('process/entryBalancing') },
    { id: 'entriesWithoutLines', count: control.entriesWithoutLines, level: 'warning', to: acc('process/entryBalancing') },
    { id: 'unknownAccountTypes', count: control.unknownAccountTypes, level: 'warning', to: acc('settings/ledgerAccounts') },
    { id: 'lockedAccounts', count: control.lockedAccounts, level: 'info', to: acc('settings/lockedAccounts') }
  ];
  return rows.map((r) => ({ ...r, ok: r.count === 0 || r.count === null, level: r.count > 0 ? r.level : 'ok' }));
};

// Alertas que Contabilidad debe atender, en orden de importancia, con la pantalla donde se resuelven.
export const buildAlerts = (data) => {
  const alerts = [];
  const control = data?.control;
  if (sectionState(control) === 'ready') {
    if (control.unbalancedMonth.count > 0) alerts.push({ id: 'unbalancedMonth', level: 'danger', count: control.unbalancedMonth.count, to: acc('process/entryBalancing') });
    else if (control.unbalancedYear.count > 0) alerts.push({ id: 'unbalancedYear', level: 'warning', count: control.unbalancedYear.count, to: acc('process/entryBalancing') });
    if (control.linesWithoutAccount > 0) alerts.push({ id: 'linesWithoutAccount', level: 'danger', count: control.linesWithoutAccount, to: acc('process/entryBalancing') });
    if (control.futureDatedLines > 0) alerts.push({ id: 'futureDatedLines', level: 'danger', count: control.futureDatedLines, to: acc('process/entryBalancing') });
    if (control.entriesWithoutLines > 0) alerts.push({ id: 'entriesWithoutLines', level: 'warning', count: control.entriesWithoutLines, to: acc('process/entryBalancing') });
    if (control.unknownAccountTypes > 0) alerts.push({ id: 'unknownAccountTypes', level: 'warning', count: control.unknownAccountTypes, to: acc('settings/ledgerAccounts') });
  }
  const position = data?.position;
  if (sectionState(position) === 'ready' && Math.abs(position.difference) >= 1) alerts.push({ id: 'balanceDifference', level: 'danger', count: Math.abs(position.difference), to: acc('reports/balanceGeneral') });
  const profit = data?.profit;
  if (sectionState(profit) === 'ready' && profit.month.profit < 0) alerts.push({ id: 'lossMonth', level: 'warning', count: Math.abs(profit.month.profit), to: acc('reports/incomeStatementReport') });
  const periods = data?.periods;
  if (sectionState(periods) === 'ready' && periods.closeControl) {
    const accounting = periods.rows.find((r) => r.code === 6);
    if (periods.rows.length === 0) alerts.push({ id: 'noPeriod', level: 'warning', count: 0, to: acc('reports/moduleOpeningClosing') });
    else if (accounting && !accounting.open) alerts.push({ id: 'periodClosed', level: 'warning', count: 0, to: acc('reports/moduleOpeningClosing') });
  }
  const cartera = data?.receivablesPayables;
  if (sectionState(cartera) === 'ready') {
    if (overduePercent(cartera.receivable.total, cartera.receivable.overdue) >= 50) alerts.push({ id: 'receivableOverdue', level: 'warning', count: overduePercent(cartera.receivable.total, cartera.receivable.overdue), to: acc('process/accountsReceivable') });
    if (overduePercent(cartera.payable.total, cartera.payable.overdue) >= 50) alerts.push({ id: 'payableOverdue', level: 'warning', count: overduePercent(cartera.payable.total, cartera.payable.overdue), to: acc('process/accountsToPay') });
  }
  return alerts;
};

export const SHORTCUTS = [
  { id: 'dailyItems', icon: 'bi-journal-plus', to: acc('process/dailyItems') },
  { id: 'diaryBook', icon: 'bi-journal-text', to: acc('process/diaryBook') },
  { id: 'ledger', icon: 'bi-book', to: acc('process/ledger') },
  { id: 'incomeStatement', icon: 'bi-graph-up', to: acc('reports/incomeStatementReport') },
  { id: 'balanceGeneral', icon: 'bi-bar-chart-steps', to: acc('reports/balanceGeneral') },
  { id: 'trialBalance', icon: 'bi-list-check', to: acc('reports/trialBalance') },
  { id: 'entryBalancing', icon: 'bi-sliders', to: acc('process/entryBalancing') },
  { id: 'closures', icon: 'bi-lock', to: acc('reports/accountingClosures') },
  { id: 'periods', icon: 'bi-calendar-check', to: acc('reports/moduleOpeningClosing') },
  { id: 'receivable', icon: 'bi-wallet2', to: acc('process/accountsReceivable') },
  { id: 'payable', icon: 'bi-credit-card-2-front', to: acc('process/accountsToPay') },
  { id: 'cashFlow', icon: 'bi-graph-up-arrow', to: acc('process/cashFlow') },
  { id: 'moduleAudit', icon: 'bi-patch-check', to: acc('reports/moduleAudit') },
  { id: 'lockedAccounts', icon: 'bi-slash-circle', to: acc('settings/lockedAccounts') }
];
