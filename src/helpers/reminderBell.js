import { adminRoot } from '@Constants/defaultValues';
import { getPrivilegeData } from '@Helpers/Utils';

// Aviso de recordatorios de oportunidad en la campana de la barra superior (SPEC ERP-CRM-17): vencidos y de hoy del usuario, en cualquier pantalla. Solo se consulta con el privilegio del
// pipeline (`01.02.015`) activo; el cuerpo de `GET billing/process/pipeline/reminders/summary` es `{ overdue, today }`.
export const REMINDERS_PRIVILEGE = '01.02.015';
export const REMINDERS_SUMMARY_PATH = 'billing/process/pipeline/reminders/summary';
export const REMINDERS_PATH = `${adminRoot}/billing/process/pipeline`;
export const REFRESH_MS = 5 * 60 * 1000;

export const canSeeReminders = () => {
  try { return Boolean(getPrivilegeData(REMINDERS_PRIVILEGE)?.active); } catch { return false; }
};

export const normalizeBellSummary = (data) => ({ overdue: Math.max(Number(data?.overdue) || 0, 0), today: Math.max(Number(data?.today) || 0, 0) });

// Lo que suma a la campana (el aviso cuenta como un solo elemento) y si hay algo que mostrar.
export const bellCount = (summary, otherCount = 0, approvals = 0, projectAlerts = 0, checklist = 0, obligations = 0, taxDeclarations = 0, infoRequests = 0) => (Number(otherCount) || 0) + summary.overdue + summary.today + (Number(approvals) || 0) + (Number(projectAlerts) || 0) + (Number(checklist) || 0) + (Number(obligations) || 0) + (Number(taxDeclarations) || 0) + (Number(infoRequests) || 0);

// Tareas del checklist de cierre mensual asignadas al usuario (SPEC v2-204-sr): `GET .../closeChecklist/pending` responde `{ data: [...] }`.
export const CHECKLIST_PRIVILEGE = '03.02.012';
export const CHECKLIST_PATH = 'accounting/process/closeChecklist';
export const CHECKLIST_NAV = `${adminRoot}/accounting/process/closeChecklist`;
export const canSeeChecklist = () => {
  try { return Boolean(getPrivilegeData(CHECKLIST_PRIVILEGE)?.active); } catch { return false; }
};
export const normalizeChecklistPending = (data) => {
  const rows = Array.isArray(data) ? data : [];
  return { count: rows.length, overdue: rows.filter((r) => r.overdue).length, first: rows.slice(0, 3).map((r) => ({ id: Number(r.id) || 0, name: String(r.name || ''), period: String(r.period || '') })) };
};

// Obligaciones del calendario (seguros, permisos, alquileres...) vencidas o dentro de su ventana de aviso (SPEC v2-213-sr): `GET .../obligations/pending` responde `{ data: [...] }`.
export const OBLIGATIONS_PRIVILEGE = '03.02.015';
export const OBLIGATIONS_PATH = 'accounting/process/obligations';
export const OBLIGATIONS_NAV = `${adminRoot}/accounting/process/obligations`;
export const canSeeObligations = () => {
  try { return Boolean(getPrivilegeData(OBLIGATIONS_PRIVILEGE)?.active); } catch { return false; }
};
export const normalizeObligationsPending = (data) => {
  const rows = Array.isArray(data) ? data : [];
  return { count: rows.length, overdue: rows.filter((r) => r.situation === 'OVERDUE').length, first: rows.slice(0, 3).map((r) => ({ id: Number(r.id) || 0, name: String(r.name || ''), dueDate: String(r.dueDate || '') })) };
};

// Declaraciones fiscales por presentar, vencidas o dentro de la ventana de aviso de su tipo (SPEC v2-215-sr): `GET .../declarations/pending` responde `{ data: [...] }`.
export const TAX_DECLARATIONS_PRIVILEGE = '04.02.002';
export const TAX_DECLARATIONS_PATH = 'tax/process/declarations';
export const TAX_DECLARATIONS_NAV = `${adminRoot}/taxes/process/declarations`;
export const canSeeTaxDeclarations = () => {
  try { return Boolean(getPrivilegeData(TAX_DECLARATIONS_PRIVILEGE)?.active); } catch { return false; }
};
export const normalizeTaxDeclarationsPending = (data) => {
  const rows = Array.isArray(data) ? data : [];
  return { count: rows.length, overdue: rows.filter((r) => r.situation === 'OVERDUE').length, first: rows.slice(0, 3).map((r) => ({ id: Number(r.id) || 0, name: String(r.typeName || ''), dueDate: String(r.dueDate || '') })) };
};

// Solicitudes entre áreas por responder o por cerrar (SPEC v2-222-sr): `GET .../infoRequests/pending` responde `{ data: [...] }`.
export const INFO_REQUESTS_PRIVILEGE = '03.02.017';
export const INFO_REQUESTS_PATH = 'accounting/process/infoRequests';
export const INFO_REQUESTS_NAV = `${adminRoot}/accounting/process/infoRequests`;
export const canSeeInfoRequests = () => {
  try { return Boolean(getPrivilegeData(INFO_REQUESTS_PRIVILEGE)?.active); } catch { return false; }
};
export const normalizeInfoRequestsPending = (data) => {
  const rows = Array.isArray(data) ? data : [];
  return { count: rows.length, overdue: rows.filter((r) => r.situation === 'OVERDUE').length, first: rows.slice(0, 3).map((r) => ({ id: Number(r.id) || 0, name: String(r.subject || ''), dueDate: String(r.dueDate || '') })) };
};

// Alertas de presupuesto de los proyectos a cargo del usuario (SPEC v2-177-sr): sin leer, con el privilegio de la pantalla de Proyectos (`09.02.001`) activo. `GET .../budgetAlerts/pending` responde
// `{ unread, alerts }` y `PUT .../budgetAlerts/read` las marca como leídas.
export const PROJECT_ALERTS_PRIVILEGE = '09.02.001';
export const PROJECT_ALERTS_PATH = 'accounting/process/projects/budgetAlerts';
export const PROJECT_ALERTS_NAV = `${adminRoot}/projects/process/projects`;
export const canSeeProjectAlerts = () => {
  try { return Boolean(getPrivilegeData(PROJECT_ALERTS_PRIVILEGE)?.active); } catch { return false; }
};
export const normalizeProjectAlerts = (data) => ({
  unread: Math.max(Number(data?.unread) || 0, 0),
  alerts: (Array.isArray(data?.alerts) ? data.alerts : []).slice(0, 20).map((a) => ({
    id: Number(a.id) || 0, projectName: String(a.projectName || ''), scope: a.scope === 'RUBRO' ? 'RUBRO' : 'TOTAL', rubroName: String(a.rubroName || ''), level: a.level === 'EXCEDIDO' ? 'EXCEDIDO' : 'ALERTA', percent: Number(a.percent) || 0
  }))
});
export const hasProjectAlerts = (summary) => (summary?.unread || 0) > 0;
export const hasReminderNotice = (summary) => summary.overdue + summary.today > 0;

// Estado de navegación para abrir el pipeline directo en la pestaña de recordatorios.
export const reminderNavigation = () => ({ state: { tab: 'reminders' } });
