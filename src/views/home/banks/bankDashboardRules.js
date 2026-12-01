// Reglas puras del dashboard de Bancos. Sin React ni red.
import { adminRoot } from '@Constants/defaultValues';
import { sectionState } from '../admin/adminDashboardRules';

// Pantalla que identifica al personal de Bancos (Reportes -> Libro de Bancos). El back exige este mismo privilegio en `GET banks/dashboard` (el administrador entra sin él).
export const BANKS_ACCESS_CODE = '05.03.002';

// `modules` es `mw_current_userModules` ({ [code]: { active } }): la pantalla Libro de Bancos asignada y activa.
export const hasBanksAccess = (modules) => {
  const entry = modules?.[BANKS_ACCESS_CODE];
  return Boolean(entry) && Number(entry.active) === 1;
};

const banks = (path) => `${adminRoot}/banks/${path}`;
const number = (value) => { const n = Number(value); return Number.isFinite(n) ? n : 0; };

// Ingresos y egresos por mes como barras pareadas con la misma escala (mínimo 2 % para que un mes sin movimiento se vea).
export const buildFlowBars = (flows = []) => {
  const max = Math.max(...flows.map((f) => Math.max(number(f.income), number(f.expense))), 0);
  const h = (value) => (max > 0 ? Math.max(2, Math.round((number(value) / max) * 100)) : 2);
  return flows.map((f) => ({ month: f.month, income: number(f.income), expense: number(f.expense), net: number(f.net), incomeHeight: h(f.income), expenseHeight: h(f.expense) }));
};

// Variación porcentual de un mes contra el anterior (1 decimal); sin base de comparación (<= 0): null.
export const percentChange = (current, previous) => (number(previous) > 0 ? Math.round(((number(current) - number(previous)) / number(previous)) * 1000) / 10 : null);

// Tono de la variación: lo que sube es bueno en ingresos y malo en egresos (`inverse`).
export const deltaTone = (change, { inverse = false } = {}) => {
  if (change === null || change === undefined || change === 0) return 'neutral';
  return ((change > 0) !== inverse) ? 'up' : 'down';
};

// Saldos por cuenta como barras: ancho relativo al mayor saldo positivo (un saldo negativo o cero queda con una raya y se pinta de rojo aparte).
export const buildBalanceBars = (rows = []) => {
  const max = Math.max(...rows.map((r) => number(r.balance)), 0);
  return rows.map((r) => ({ ...r, balance: number(r.balance), width: max > 0 && number(r.balance) > 0 ? Math.max(2, Math.round((number(r.balance) / max) * 100)) : 2 }));
};

// Nivel de la cobertura de la liquidez (bancos / obligaciones vencidas y de 30 días): sin obligaciones no hay nivel.
export const coverageLevel = (coverage) => {
  if (coverage === null || coverage === undefined) return 'none';
  if (coverage < 1) return 'low';
  if (coverage < 1.5) return 'medium';
  return 'good';
};

// Ancho (0 a 100) de la barra de cobertura: 2x o más llena la barra.
export const coverageWidth = (coverage) => (coverage === null || coverage === undefined ? 100 : Math.max(2, Math.min(100, Math.round((coverage / 2) * 100))));

// Alertas que Bancos debe atender, en orden de importancia, con la pantalla donde se resuelven.
export const buildAlerts = (data) => {
  const alerts = [];
  const accounts = data?.accounts;
  if (sectionState(accounts) === 'ready' && accounts.overdrawn > 0) alerts.push({ id: 'overdrawn', level: 'danger', count: accounts.overdrawn, to: banks('reports/banksBook') });
  const liq = data?.liquidity;
  if (sectionState(liq) === 'ready') {
    const level = coverageLevel(liq.coverage);
    if (level === 'low') alerts.push({ id: 'coverageLow', level: 'danger', count: liq.coverage, to: banks('reports/payments') });
    else if (level === 'medium') alerts.push({ id: 'coverageMedium', level: 'warning', count: liq.coverage, to: banks('reports/payments') });
  }
  const pending = data?.pending;
  if (sectionState(pending) === 'ready' && pending.total > 0) alerts.push({ id: 'pending', level: 'warning', count: pending.total, to: banks('process/checks') });
  const rec = data?.reconciliation;
  if (sectionState(rec) === 'ready' && rec.behind > 0) alerts.push({ id: 'reconciliation', level: 'warning', count: rec.behind, to: banks('reports/bankConciliation') });
  const period = data?.period;
  if (sectionState(period) === 'ready' && period.closeControl) {
    if (!period.period) alerts.push({ id: 'noPeriod', level: 'warning', count: 0, to: `${adminRoot}/accounting/reports/moduleOpeningClosing` });
    else if (!period.period.open) alerts.push({ id: 'periodClosed', level: 'warning', count: 0, names: period.period.name, to: `${adminRoot}/accounting/reports/moduleOpeningClosing` });
  }
  return alerts;
};

// Rutas de cada tipo de documento (mismo orden que el back).
export const DOCUMENT_ROUTES = {
  check: banks('process/checks'),
  transfer: banks('process/transfers'),
  deposit: banks('process/variousDeposits'),
  cashOut: banks('process/cashWithdrawal'),
  debitNote: banks('process/debCredNotes')
};

export const SHORTCUTS = [
  { id: 'checks', icon: 'bi-journal-check', to: banks('process/checks') },
  { id: 'transfers', icon: 'bi-arrow-left-right', to: banks('process/transfers') },
  { id: 'customerDeposits', icon: 'bi-piggy-bank', to: banks('process/customerDeposits') },
  { id: 'variousDeposits', icon: 'bi-cash-stack', to: banks('process/variousDeposits') },
  { id: 'cashWithdrawal', icon: 'bi-wallet2', to: banks('process/cashWithdrawal') },
  { id: 'debCredNotes', icon: 'bi-file-earmark-minus', to: banks('process/debCredNotes') },
  { id: 'betweenAccounts', icon: 'bi-shuffle', to: banks('process/transBetweenAccounts') },
  { id: 'conciliation', icon: 'bi-check2-square', to: banks('reports/bankConciliation') },
  { id: 'book', icon: 'bi-journal-text', to: banks('reports/banksBook') },
  { id: 'payments', icon: 'bi-credit-card', to: banks('reports/payments') },
  { id: 'littleCash', icon: 'bi-coin', to: banks('process/littleCash') },
  { id: 'accounts', icon: 'bi-bank2', to: banks('settings/banksAccounts') }
];
