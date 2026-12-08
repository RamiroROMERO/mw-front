// Control y alertas del presupuesto de un proyecto (SPEC v2-183-sr). Mismas reglas del back: porcentaje de alerta entero de 0 a 100; los niveles y porcentajes los calcula el back.
export const BUDGET_STATUS_PATH = (projectId) => `accounting/process/projects/${projectId}/budgetStatus`;
export const BUDGET_ALERTS_PATH = (projectId) => `accounting/process/projects/${projectId}/budgetAlerts`;
export const DEFAULT_ALERT_PERCENT = 80;

export const validateAlertPercent = (value) => {
  const raw = String(value ?? '').trim();
  if (raw === '') return null;
  return /^\d+$/.test(raw) && Number(raw) >= 0 && Number(raw) <= 100 ? null : 'page.accProjects.error.budgetAlertPercent.invalid';
};

export const LEVEL_COLOR = Object.freeze({ OK: 'success', ALERTA: 'warning', EXCEDIDO: 'danger' });
export const LEVEL_TEXT = Object.freeze({ OK: 'page.accProjects.budget.level.ok', ALERTA: 'page.accProjects.budget.level.alert', EXCEDIDO: 'page.accProjects.budget.level.exceeded' });

const number = (value) => Number(value) || 0;

// Respuesta de GET .../budgetStatus a filas de la tabla; `rubroNames` es un mapa id -> nombre (el total se rotula aparte).
export const normalizeBudgetStatus = (data, rubroNames = {}) => ({
  alertPercent: data?.alertPercent === undefined || data?.alertPercent === null ? DEFAULT_ALERT_PERCENT : number(data.alertPercent),
  control: Boolean(data?.control),
  level: data?.level || 'OK',
  rows: (Array.isArray(data?.entries) ? data.entries : []).map((entry) => ({
    key: `${entry.scope}-${entry.rubroId}`,
    scope: entry.scope,
    name: entry.scope === 'TOTAL' ? '' : (rubroNames[number(entry.rubroId)] || `#${number(entry.rubroId)}`),
    budget: number(entry.budget), projected: number(entry.projected), percent: number(entry.percent), level: entry.level || 'OK'
  }))
});

export const normalizeBudgetAlerts = (data) => (Array.isArray(data) ? data : []).map((row) => ({
  id: number(row.id), scope: row.scope, rubroId: number(row.rubroId), level: row.level, percent: number(row.percent), budget: number(row.budget), projected: number(row.projected),
  documentCode: row.documentCode || '', documentId: number(row.documentId), date: String(row.date || '').slice(0, 10)
}));
