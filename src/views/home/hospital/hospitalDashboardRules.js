// Reglas puras del dashboard de Hospital. Sin React ni red.
import { adminRoot } from '@Constants/defaultValues';
import { sectionState } from '../admin/adminDashboardRules';

// Pantalla que identifica al personal del hospital (Proceso -> Eventos). El back exige este mismo privilegio en `GET hospital/dashboard` (el administrador entra sin él).
export const HOSPITAL_ACCESS_CODE = '13.02.002';

// `modules` es `mw_current_userModules` ({ [code]: { active } }): la pantalla Eventos asignada y activa.
export const hasHospitalAccess = (modules) => {
  const entry = modules?.[HOSPITAL_ACCESS_CODE];
  return Boolean(entry) && Number(entry.active) === 1;
};

const hp = (path) => `${adminRoot}/hospitalManagement/${path}`;
const number = (value) => { const n = Number(value); return Number.isFinite(n) ? n : 0; };

// Atenciones por mes (eventos y hospitalizaciones) como barras apiladas con la misma escala. Mínimo 2 % para que un mes con datos se vea.
export const buildActivityBars = (series = []) => {
  const max = Math.max(...series.map((s) => number(s.total)), 0);
  const h = (value) => (max > 0 && number(value) > 0 ? Math.max(2, Math.round((number(value) / max) * 100)) : 0);
  return series.map((s) => ({ month: s.month, events: number(s.events), hospitalizations: number(s.hospitalizations), total: number(s.total), eventsHeight: h(s.events), hospitalizationsHeight: h(s.hospitalizations) }));
};

// Facturado por mes: altura relativa al mayor mes (mínimo 2 %).
export const buildBillingBars = (series = []) => {
  const max = Math.max(...series.map((s) => number(s.total)), 0);
  return series.map((s) => ({ month: s.month, total: number(s.total), count: number(s.count), height: max > 0 ? Math.max(2, Math.round((Math.max(0, number(s.total)) / max) * 100)) : 2 }));
};

// Tono de la ocupación: sin habitaciones libres es rojo, desde 70 % ámbar y por debajo verde.
export const occupancyTone = (rooms) => {
  if (!rooms || rooms.total === 0) return 'neutral';
  if (rooms.free === 0) return 'danger';
  return rooms.occupancy >= 70 ? 'warning' : 'ok';
};

export const deltaTone = (change) => {
  if (change === null || change === undefined || change === 0) return 'neutral';
  return change > 0 ? 'up' : 'down';
};

// Ancho relativo de las barras horizontales (áreas y aseguradoras): la mayor ocupa 100 % (mínimo 2 %).
export const buildShareBars = (rows = [], key) => {
  const max = Math.max(...rows.map((r) => number(r[key])), 0);
  return rows.map((r) => ({ ...r, width: max > 0 ? Math.max(2, Math.round((Math.max(0, number(r[key])) / max) * 100)) : 0 }));
};

// Alertas del hospital, en orden de importancia, con la pantalla donde se atienden.
export const buildAlerts = (data) => {
  const alerts = [];
  const control = data?.control;
  const hosp = data?.hospitalized;
  if (sectionState(hosp) === 'ready' && hosp.rooms.total > 0 && hosp.rooms.free === 0) alerts.push({ id: 'noFreeRooms', level: 'danger', count: hosp.rooms.total, to: hp('settings/rooms') });
  if (sectionState(hosp) === 'ready' && hosp.rooms.overbooked > 0) alerts.push({ id: 'overbooked', level: 'warning', count: hosp.rooms.overbooked, to: hp('process/hospitalizations') });
  if (sectionState(control) === 'ready') {
    if (control.noRoom > 0) alerts.push({ id: 'noRoom', level: 'warning', count: control.noRoom, to: hp('process/hospitalizations') });
    if (control.longStays > 0) alerts.push({ id: 'longStays', level: 'warning', count: control.longStays, to: hp('process/hospitalizations') });
    if (control.staleOpen > 0) alerts.push({ id: 'staleOpen', level: 'warning', count: control.staleOpen, to: hp('process/events') });
    if (control.overdueAppointments > 0) alerts.push({ id: 'overdueAppointments', level: 'warning', count: control.overdueAppointments, to: hp('process/scheduledAppointments') });
    if (control.closedUnbilled > 0) alerts.push({ id: 'closedUnbilled', level: 'warning', count: control.closedUnbilled, to: hp('process/events') });
    if (control.futureEvents > 0) alerts.push({ id: 'futureEvents', level: 'danger', count: control.futureEvents, to: hp('process/events') });
  }
  const pending = data?.pending;
  if (sectionState(pending) === 'ready' && pending.aging.over30.count > 0) alerts.push({ id: 'pendingOld', level: 'warning', count: pending.aging.over30.count, to: `${adminRoot}/billing/process/pointSales` });
  const agenda = data?.agenda;
  if (sectionState(agenda) === 'ready' && agenda.doctors.count === 0) alerts.push({ id: 'noDoctors', level: 'warning', count: 0, to: hp('settings/specialists') });
  return alerts;
};

// Controles de integridad como lista ordenada (cada uno con su gravedad cuando es mayor que cero).
export const buildChecks = (control) => {
  if (!control || control.error) return [];
  const rows = [
    { id: 'futureEvents', count: control.futureEvents, level: 'danger', to: hp('process/events') },
    { id: 'noRoom', count: control.noRoom, level: 'warning', to: hp('process/hospitalizations') },
    { id: 'longStays', count: control.longStays, level: 'warning', to: hp('process/hospitalizations') },
    { id: 'staleOpen', count: control.staleOpen, level: 'warning', to: hp('process/events') },
    { id: 'closedUnbilled', count: control.closedUnbilled, level: 'warning', to: hp('process/events') },
    { id: 'overdueAppointments', count: control.overdueAppointments, level: 'warning', to: hp('process/scheduledAppointments') }
  ];
  return rows.map((r) => ({ ...r, ok: r.count === 0, level: r.count > 0 ? r.level : 'ok' }));
};

export const SHORTCUTS = [
  { id: 'patientFiles', icon: 'bi-person-vcard', to: hp('process/patientFiles') },
  { id: 'events', icon: 'bi-clipboard2-pulse', to: hp('process/events') },
  { id: 'hospitalizations', icon: 'bi-hospital', to: hp('process/hospitalizations') },
  { id: 'appointments', icon: 'bi-calendar-check', to: hp('process/scheduledAppointments') },
  { id: 'pointSales', icon: 'bi-receipt', to: `${adminRoot}/billing/process/pointSales` },
  { id: 'honorarios', icon: 'bi-cash-coin', to: hp('reports/honorariosReport') },
  { id: 'managementReport', icon: 'bi-graph-up-arrow', to: hp('reports/managementReport') },
  { id: 'specialists', icon: 'bi-person-badge', to: hp('settings/specialists') },
  { id: 'rooms', icon: 'bi-door-open', to: hp('settings/rooms') }
];
