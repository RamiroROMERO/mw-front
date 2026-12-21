import { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { useIntl } from 'react-intl';
import {
  UncontrolledDropdown,
  DropdownToggle,
  DropdownMenu,
  NavLink,
} from 'reactstrap';
import PerfectScrollbar from 'react-perfect-scrollbar';
import { request } from '@Helpers/core';
import { showDate } from '@Helpers/companyDate';
import { INFO_REQUESTS_NAV, INFO_REQUESTS_PATH, canSeeInfoRequests, normalizeInfoRequestsPending, TAX_DECLARATIONS_NAV, TAX_DECLARATIONS_PATH, canSeeTaxDeclarations, normalizeTaxDeclarationsPending, OBLIGATIONS_NAV, OBLIGATIONS_PATH, canSeeObligations, normalizeObligationsPending, CHECKLIST_NAV, CHECKLIST_PATH, canSeeChecklist, normalizeChecklistPending, PROJECT_ALERTS_NAV, PROJECT_ALERTS_PATH, REFRESH_MS, REMINDERS_PATH, REMINDERS_SUMMARY_PATH, bellCount, canSeeProjectAlerts, canSeeReminders, hasProjectAlerts, hasReminderNotice, normalizeBellSummary, normalizeProjectAlerts, reminderNavigation } from '@Helpers/reminderBell';
import ApprovalInboxModal from '@Components/approvals/ApprovalInboxModal';
import { normalizeSummary } from '@Components/approvals/approvalRules';
import { APPROVALS_PATH } from '@Components/approvals/useApproval';

// (Los avisos de proyectos de Producción para los próximos 5 días se quitaron el 2026-12-07: el módulo Producción está desmontado en el back.)

// Recordatorios de oportunidad del usuario (vencidos y de hoy), con enlace al pipeline (SPEC ERP-CRM-17).
const ReminderNotice = ({ summary, setOpen }) => {
  const navigate = useNavigate();
  const intl = useIntl();
  const fnOpen = () => { navigate(REMINDERS_PATH, reminderNavigation()); setOpen(false); };
  return (
    <div className="d-flex flex-row mb-3 pb-3 border-bottom">
      <div className="ps-3 pe-2">
        <NavLink onClick={fnOpen} href="#">
          <p className="font-weight-medium mb-1">{intl.formatMessage({ id: 'topnav.reminders.title' })}</p>
          <p className="text-muted mb-0 text-small">{intl.formatMessage({ id: 'topnav.reminders.detail' }, { overdue: summary.overdue, today: summary.today })}</p>
        </NavLink>
      </div>
    </div>
  );
};

// Alertas de presupuesto de los proyectos a cargo del usuario (SPEC v2-177-sr): lista las más recientes, abre Proyectos y permite marcarlas como leídas.
const ProjectAlertsNotice = ({ summary, setOpen, onRead }) => {
  const navigate = useNavigate();
  const intl = useIntl();
  const fnOpen = () => { navigate(PROJECT_ALERTS_NAV); setOpen(false); };
  const label = (a) => `${a.projectName}${a.scope === 'RUBRO' ? ` · ${a.rubroName}` : ''}: ${intl.formatMessage({ id: a.level === 'EXCEDIDO' ? 'topnav.projectAlerts.exceeded' : 'topnav.projectAlerts.warning' })} (${a.percent.toFixed(2)} %)`;
  return (
    <div className="d-flex flex-row mb-3 pb-3 border-bottom">
      <div className="ps-3 pe-2">
        <NavLink onClick={fnOpen} href="#">
          <p className="font-weight-medium mb-1">{intl.formatMessage({ id: 'topnav.projectAlerts.title' })}</p>
          <p className="text-muted mb-1 text-small">{intl.formatMessage({ id: 'topnav.projectAlerts.detail' }, { count: summary.unread })}</p>
          {summary.alerts.slice(0, 3).map((a) => <p key={a.id} className="text-muted mb-0 text-small">{label(a)}</p>)}
        </NavLink>
        <NavLink onClick={onRead} href="#" className="px-0 text-small">{intl.formatMessage({ id: 'topnav.projectAlerts.markRead' })}</NavLink>
      </div>
    </div>
  );
};

// Tareas del checklist de cierre mensual pendientes del usuario (SPEC v2-204-sr).
const ChecklistNotice = ({ summary, setOpen }) => {
  const navigate = useNavigate();
  const intl = useIntl();
  return (
    <div className="d-flex flex-row mb-3 pb-3 border-bottom">
      <div className="ps-3 pe-2">
        <NavLink onClick={() => { navigate(CHECKLIST_NAV); setOpen(false); }} href="#">
          <p className="font-weight-medium mb-1">{intl.formatMessage({ id: 'topnav.checklist.title' })}</p>
          <p className="text-muted mb-1 text-small">{intl.formatMessage({ id: 'topnav.checklist.detail' }, { count: summary.count, overdue: summary.overdue })}</p>
          {summary.first.map((a) => <p key={a.id} className="text-muted mb-0 text-small">{a.period} · {a.name}</p>)}
        </NavLink>
      </div>
    </div>
  );
};

// Declaraciones fiscales por presentar del usuario (SPEC v2-215-sr).
const TaxDeclarationsNotice = ({ summary, setOpen }) => {
  const navigate = useNavigate();
  const intl = useIntl();
  return (
    <div className="d-flex flex-row mb-3 pb-3 border-bottom">
      <div className="ps-3 pe-2">
        <NavLink onClick={() => { navigate(TAX_DECLARATIONS_NAV); setOpen(false); }} href="#">
          <p className="font-weight-medium mb-1">{intl.formatMessage({ id: 'topnav.taxDeclarations.title' })}</p>
          <p className="text-muted mb-1 text-small">{intl.formatMessage({ id: 'topnav.taxDeclarations.detail' }, { count: summary.count, overdue: summary.overdue })}</p>
          {summary.first.map((a) => <p key={a.id} className="text-muted mb-0 text-small">{showDate(a.dueDate)} · {a.name}</p>)}
        </NavLink>
      </div>
    </div>
  );
};

// Obligaciones del calendario por atender del usuario (SPEC v2-213-sr).
const ObligationsNotice = ({ summary, setOpen }) => {
  const navigate = useNavigate();
  const intl = useIntl();
  return (
    <div className="d-flex flex-row mb-3 pb-3 border-bottom">
      <div className="ps-3 pe-2">
        <NavLink onClick={() => { navigate(OBLIGATIONS_NAV); setOpen(false); }} href="#">
          <p className="font-weight-medium mb-1">{intl.formatMessage({ id: 'topnav.obligations.title' })}</p>
          <p className="text-muted mb-1 text-small">{intl.formatMessage({ id: 'topnav.obligations.detail' }, { count: summary.count, overdue: summary.overdue })}</p>
          {summary.first.map((a) => <p key={a.id} className="text-muted mb-0 text-small">{showDate(a.dueDate)} · {a.name}</p>)}
        </NavLink>
      </div>
    </div>
  );
};

// Solicitudes entre áreas por responder o por cerrar (SPEC v2-222-sr).
const InfoRequestsNotice = ({ summary, setOpen }) => {
  const navigate = useNavigate();
  const intl = useIntl();
  return (
    <div className="d-flex flex-row mb-3 pb-3 border-bottom">
      <div className="ps-3 pe-2">
        <NavLink onClick={() => { navigate(INFO_REQUESTS_NAV); setOpen(false); }} href="#">
          <p className="font-weight-medium mb-1">{intl.formatMessage({ id: 'topnav.infoRequests.title' })}</p>
          <p className="text-muted mb-1 text-small">{intl.formatMessage({ id: 'topnav.infoRequests.detail' }, { count: summary.count, overdue: summary.overdue })}</p>
          {summary.first.map((a) => <p key={a.id} className="text-muted mb-0 text-small">{showDate(a.dueDate)} · {a.name}</p>)}
        </NavLink>
      </div>
    </div>
  );
};

// Aprobaciones de compras que esperan la decisión del usuario (SPEC ERP-CRM-18): abre la bandeja.
const ApprovalNotice = ({ pending, onOpen, setOpen }) => {
  const intl = useIntl();
  return (
    <div className="d-flex flex-row mb-3 pb-3 border-bottom">
      <div className="ps-3 pe-2">
        <NavLink onClick={() => { onOpen(); setOpen(false); }} href="#">
          <p className="font-weight-medium mb-1">{intl.formatMessage({ id: 'topnav.approvals.title' })}</p>
          <p className="text-muted mb-0 text-small">{intl.formatMessage({ id: 'topnav.approvals.detail' }, { count: pending })}</p>
        </NavLink>
      </div>
    </div>
  );
};

const TopnavNotifications = () => {
  const [reminderSummary, setReminderSummary] = useState({ overdue: 0, today: 0 });
  const [approvals, setApprovals] = useState({ pending: 0 });
  const [projectAlerts, setProjectAlerts] = useState({ unread: 0, alerts: [] });
  const [inboxOpen, setInboxOpen] = useState(false);
  const [openNotifications, setOpenNotifications] = useState(false);
  const toggle = () => setOpenNotifications((prevState) => !prevState);

  // Aprobaciones pendientes de decidir por el usuario: al abrir y cada 5 minutos (sin privilegio: el servidor responde 0 a quien no es aprobador).
  const loadApprovals = () => request.GET(`${APPROVALS_PATH}/pending/summary`, (resp) => setApprovals(normalizeSummary(resp?.data)), () => { });
  useEffect(() => {
    loadApprovals();
    const timer = setInterval(loadApprovals, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  // Recordatorios de oportunidad: se piden al abrir y cada 5 minutos, solo con el privilegio del pipeline.
  useEffect(() => {
    if (!canSeeReminders()) return undefined;
    const load = () => request.GET(REMINDERS_SUMMARY_PATH, (resp) => setReminderSummary(normalizeBellSummary(resp?.data)), () => { });
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  // Alertas de presupuesto de los proyectos del usuario: al abrir y cada 5 minutos, solo con el privilegio de Proyectos.
  const [checklist, setChecklist] = useState({ count: 0, overdue: 0, first: [] });
  const loadChecklist = () => request.GET(`${CHECKLIST_PATH}/pending`, (resp) => setChecklist(normalizeChecklistPending(resp?.data)), () => { });
  useEffect(() => {
    if (!canSeeChecklist()) return undefined;
    loadChecklist();
    const timer = setInterval(loadChecklist, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);
  const [obligations, setObligations] = useState({ count: 0, overdue: 0, first: [] });
  const loadObligations = () => request.GET(`${OBLIGATIONS_PATH}/pending`, (resp) => setObligations(normalizeObligationsPending(resp?.data)), () => { });
  useEffect(() => {
    if (!canSeeObligations()) return undefined;
    loadObligations();
    const timer = setInterval(loadObligations, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);
  const [taxDeclarations, setTaxDeclarations] = useState({ count: 0, overdue: 0, first: [] });
  const loadTaxDeclarations = () => request.GET(`${TAX_DECLARATIONS_PATH}/pending`, (resp) => setTaxDeclarations(normalizeTaxDeclarationsPending(resp?.data)), () => { });
  useEffect(() => {
    if (!canSeeTaxDeclarations()) return undefined;
    loadTaxDeclarations();
    const timer = setInterval(loadTaxDeclarations, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);
  const [infoRequests, setInfoRequests] = useState({ count: 0, overdue: 0, first: [] });
  useEffect(() => {
    if (!canSeeInfoRequests()) return undefined;
    const load = () => request.GET(`${INFO_REQUESTS_PATH}/pending`, (resp) => setInfoRequests(normalizeInfoRequestsPending(resp?.data)), () => { });
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);
  const loadProjectAlerts = () => request.GET(`${PROJECT_ALERTS_PATH}/pending`, (resp) => setProjectAlerts(normalizeProjectAlerts(resp?.data)), () => { });
  useEffect(() => {
    if (!canSeeProjectAlerts()) return undefined;
    loadProjectAlerts();
    const timer = setInterval(loadProjectAlerts, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);
  const markProjectAlertsRead = () => request.PUT(`${PROJECT_ALERTS_PATH}/read`, {}, () => setProjectAlerts({ unread: 0, alerts: [] }), () => { }, false);

  return (
    <div className="position-relative d-inline-block">
      <UncontrolledDropdown isOpen={openNotifications} toggle={toggle}>
        <DropdownToggle
          className="header-icon notificationButton"
          color="empty"
        >
          <i className="simple-icon-bell" />
          <span className="count">{bellCount(reminderSummary, 0, approvals.pending, projectAlerts.unread, checklist.count, obligations.count, taxDeclarations.count, infoRequests.count)}</span>
        </DropdownToggle>
        <DropdownMenu
          className="position-absolute mt-3 scroll"
          end
          id="notificationDropdown"
        >
          <PerfectScrollbar
            options={{ suppressScrollX: true, wheelPropagation: false }}
          >
            {approvals.pending > 0 && <ApprovalNotice pending={approvals.pending} onOpen={() => setInboxOpen(true)} setOpen={setOpenNotifications} />}
            {checklist.count > 0 && <ChecklistNotice summary={checklist} setOpen={setOpenNotifications} />}
            {taxDeclarations.count > 0 && <TaxDeclarationsNotice summary={taxDeclarations} setOpen={setOpenNotifications} />}
            {infoRequests.count > 0 && <InfoRequestsNotice summary={infoRequests} setOpen={setOpenNotifications} />}
            {obligations.count > 0 && <ObligationsNotice summary={obligations} setOpen={setOpenNotifications} />}
            {hasProjectAlerts(projectAlerts) && <ProjectAlertsNotice summary={projectAlerts} setOpen={setOpenNotifications} onRead={markProjectAlertsRead} />}
            {hasReminderNotice(reminderSummary) && <ReminderNotice summary={reminderSummary} setOpen={setOpenNotifications} />}
          </PerfectScrollbar>
        </DropdownMenu>
      </UncontrolledDropdown>
      <ApprovalInboxModal isOpen={inboxOpen} toggle={() => setInboxOpen(false)} onChanged={loadApprovals} />
    </div>
  );
};

export default TopnavNotifications;
