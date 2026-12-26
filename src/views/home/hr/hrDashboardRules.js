// Reglas puras del dashboard de Recursos Humanos. Sin React ni red.
import { adminRoot } from '@Constants/defaultValues';
import { sectionState } from '../admin/adminDashboardRules';

// Pantalla que identifica al personal de RRHH (Proceso -> Empleados). El back exige este mismo privilegio en `GET rrhh/dashboard` (el administrador entra sin él).
export const HR_ACCESS_CODE = '07.02.001';

// `modules` es `mw_current_userModules` ({ [code]: { active } }): la pantalla Empleados asignada y activa.
export const hasHrAccess = (modules) => {
  const entry = modules?.[HR_ACCESS_CODE];
  return Boolean(entry) && Number(entry.active) === 1;
};

// Turnos programados por proyecto (inicio de quien no tiene tablero): solo con Empleados o Proyectos. El back exige lo mismo.
export const hasScheduleAccess = (modules) => [HR_ACCESS_CODE, '07.02.010'].some((code) => Number(modules?.[code]?.active) === 1);

const hr = (path) => `${adminRoot}/humanResources/${path}`;

// Altas y bajas por mes como pares de barras: alto relativo al mes con más movimiento (mínimo 2 % para que un mes en cero se vea).
export const buildMovementBars = (movements = []) => {
  const max = Math.max(...movements.map((m) => Math.max(Number(m.hires) || 0, Number(m.exits) || 0)), 0);
  const h = (value) => (max > 0 ? Math.max(2, Math.round(((Number(value) || 0) / max) * 100)) : 2);
  return movements.map((m) => ({ month: m.month, hires: Number(m.hires) || 0, exits: Number(m.exits) || 0, net: Number(m.net) || 0, hiresHeight: h(m.hires), exitsHeight: h(m.exits) }));
};

// Barras horizontales de la plantilla (por proyecto, puesto o contrato): ancho relativo al mayor y participación sobre el total de activos.
export const buildShares = (rows = [], active = 0) => {
  const max = Math.max(...rows.map((r) => Number(r.count) || 0), 0);
  return rows.map((r) => ({ ...r, count: Number(r.count) || 0, width: max > 0 ? Math.max(2, Math.round(((Number(r.count) || 0) / max) * 100)) : 0, share: Number(active) > 0 ? Math.round(((Number(r.count) || 0) / Number(active)) * 1000) / 10 : 0 }));
};

// Variación contra el mes anterior: tono, ícono y texto. `inverse` marca como bueno lo que baja (bajas, rotación).
export const deltaInfo = (current, previous, { inverse = false } = {}) => {
  const diff = (Number(current) || 0) - (Number(previous) || 0);
  if (diff === 0) return { tone: 'neutral', icon: 'bi-dash', diff };
  const up = diff > 0;
  return { tone: (up !== inverse) ? 'up' : 'down', icon: up ? 'bi-arrow-up-right' : 'bi-arrow-down-right', diff };
};

// Nivel de la rotación a 12 meses (sobre la plantilla de hoy): solo orienta el color de la tarjeta. null (sin plantilla) no tiene nivel.
export const turnoverLevel = (rate) => {
  if (rate === null || rate === undefined) return 'neutral';
  if (rate >= 40) return 'high';
  if (rate >= 20) return 'medium';
  return 'low';
};

// Alertas que RRHH debe atender, en orden de importancia, con la pantalla donde se resuelven.
export const buildAlerts = (data) => {
  const alerts = [];
  const people = data?.people;
  if (sectionState(people) === 'ready') {
    const expired = people.contracts.filter((c) => c.expired);
    const soon = people.contracts.filter((c) => !c.expired);
    if (expired.length > 0) alerts.push({ id: 'contractsExpired', level: 'danger', count: expired.length, to: hr('process/employees') });
    if (soon.length > 0) alerts.push({ id: 'contractsSoon', level: 'warning', count: soon.length, to: hr('process/employees') });
  }
  const quality = data?.dataQuality;
  if (sectionState(quality) === 'ready') {
    if (quality.noProject > 0) alerts.push({ id: 'noProject', level: 'danger', count: quality.noProject, to: hr('process/projects') });
    if (quality.noSalary > 0) alerts.push({ id: 'noSalary', level: 'danger', count: quality.noSalary, to: hr('process/employees') });
    if (quality.noDni > 0) alerts.push({ id: 'noDni', level: 'warning', count: quality.noDni, to: hr('process/employees') });
    if (quality.noPhone > 0) alerts.push({ id: 'noPhone', level: 'warning', count: quality.noPhone, to: hr('process/employees') });
  }
  const absent = data?.absent;
  if (sectionState(absent) === 'ready' && absent.absences.count > 0) alerts.push({ id: 'absences', level: 'warning', count: absent.absences.count, to: hr('process/absences') });
  const adm = data?.admonitions;
  if (sectionState(adm) === 'ready' && adm.last90 > 0) alerts.push({ id: 'admonitions', level: 'warning', count: adm.last90, to: hr('process/admonitions') });
  return alerts;
};

export const SHORTCUTS = [
  { id: 'employees', icon: 'bi-person-vcard', to: hr('process/employees') },
  { id: 'vacations', icon: 'bi-sun', to: hr('process/vacations') },
  { id: 'incapacities', icon: 'bi-bandaid', to: hr('process/incapacities') },
  { id: 'permissions', icon: 'bi-door-open', to: hr('process/permissions') },
  { id: 'admonitions', icon: 'bi-exclamation-diamond', to: hr('process/admonitions') },
  { id: 'proofWork', icon: 'bi-file-earmark-check', to: hr('process/proofWork') },
  { id: 'projects', icon: 'bi-diagram-3', to: hr('process/projects') },
  { id: 'payroll', icon: 'bi-cash-coin', to: hr('process/resumePayroll') },
  { id: 'newStaff', icon: 'bi-person-plus', to: hr('reports/newStaff') },
  { id: 'departures', icon: 'bi-person-dash', to: hr('reports/staffDepartures') },
  { id: 'birthdays', icon: 'bi-cake2', to: hr('reports/birthdaysMonth') },
  { id: 'byCustomer', icon: 'bi-buildings', to: hr('reports/employeesByCust') }
];
