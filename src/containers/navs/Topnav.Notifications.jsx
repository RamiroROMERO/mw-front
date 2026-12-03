import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from "react-router-dom";
import { useIntl } from 'react-intl';
import {
  UncontrolledDropdown,
  DropdownToggle,
  DropdownMenu,
  NavLink,
} from 'reactstrap';
import PerfectScrollbar from 'react-perfect-scrollbar';
import { adminRoot } from '@Constants/defaultValues';
import { request } from '@Helpers/core';
import { REFRESH_MS, REMINDERS_PATH, REMINDERS_SUMMARY_PATH, bellCount, canSeeReminders, hasReminderNotice, normalizeBellSummary, reminderNavigation } from '@Helpers/reminderBell';
import DateHelper from '@Helpers/DateHelper';
import ApprovalInboxModal from '@Components/approvals/ApprovalInboxModal';
import { normalizeSummary } from '@Components/approvals/approvalRules';
import { APPROVALS_PATH } from '@Components/approvals/useApproval';

const NotificationItem = ({ title, date, data, setOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const fnOpenProject = () => {
    const projectDetailPath = `${adminRoot}/production/process/workOrders/projectDetail`;
    if (location.pathname === projectDetailPath) {
      navigate(projectDetailPath, { state: data, replace: true });
      window.location.reload(false);
    } else {
      navigate(projectDetailPath, { state: data });
    }
    setOpen(false);
  }
  return (
    <div className="d-flex flex-row mb-3 pb-3 border-bottom">
      {/* <NavLink to={`${adminRoot}/production/process/workOrders`}>
        <img
          src={img}
          alt={title}
          className="img-thumbnail list-thumbnail xsmall border-0 rounded-circle"
        />
      </NavLink> */}
      <div className="ps-3 pe-2">
        <NavLink onClick={fnOpenProject} href="#">
          <p className="font-weight-medium mb-1">{title}</p>
          <p className="text-muted mb-0 text-small">{date}</p>
        </NavLink>
      </div>
    </div>
  );
};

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
  const [dataNotifications, setDatanotifications] = useState([]);
  const [reminderSummary, setReminderSummary] = useState({ overdue: 0, today: 0 });
  const [approvals, setApprovals] = useState({ pending: 0 });
  const [inboxOpen, setInboxOpen] = useState(false);
  const [openNotifications, setOpenNotifications] = useState(false);
  const toggle = () => setOpenNotifications((prevState) => !prevState);

  useEffect(() => {
    request.GET('prodProjects/findByNext5Days', (resp) => {
      const listProjects = resp.data.map((item) => {
        item.title = item.name
        item.date = `${item.code} | ${DateHelper.format(item.startDate, 'DD/MM/YYYY')}`
        return item;
      });
      setDatanotifications(listProjects);
    }, () => {
    });
  }, []);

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

  return (
    <div className="position-relative d-inline-block">
      <UncontrolledDropdown isOpen={openNotifications} toggle={toggle}>
        <DropdownToggle
          className="header-icon notificationButton"
          color="empty"
        >
          <i className="simple-icon-bell" />
          <span className="count">{bellCount(reminderSummary, dataNotifications.length, approvals.pending)}</span>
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
            {hasReminderNotice(reminderSummary) && <ReminderNotice summary={reminderSummary} setOpen={setOpenNotifications} />}
            {dataNotifications.map((notification, index) => {
              return <NotificationItem key={index} {...notification} data={notification} setOpen={setOpenNotifications} />;
            })}
          </PerfectScrollbar>
        </DropdownMenu>
      </UncontrolledDropdown>
      <ApprovalInboxModal isOpen={inboxOpen} toggle={() => setInboxOpen(false)} onChanged={loadApprovals} />
    </div>
  );
};

export default TopnavNotifications;
