import { useState, useEffect, useMemo } from 'react';
import { request } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import { useForm } from '@Hooks';
import createNotification from '@Containers/ui/Notifications';
import { useDefaultCenters } from '@Components/costCenter/useDefaultCenters';
import {
  INITIAL_PROJECT_FORM, KINDS, PROJECTS_PATH, PROJECTS_PRIVILEGE, REOPEN_PRIVILEGE, ACTION_PHASE, buildProjectPayload, mapProjectToForm, validateProject, validateCloseDate, phaseActions, isProjectEditable, localToday,
  userOptions, accountOptions
} from './projectRules';

const ACTION_ICON = { start: 'bi bi-play-circle', suspend: 'bi bi-pause-circle', resume: 'bi bi-play-circle', close: 'bi bi-lock', reopen: 'bi bi-unlock' };

const canWriteProjects = () => {
  try {
    return Boolean(getPrivilegeData(PROJECTS_PRIVILEGE).fnUpdate);
  } catch {
    return false;
  }
};

// Adjuntos del proyecto (Drive): subir con fn_update y eliminar con fn_delete de la pantalla; el back valida igual.
const attachmentAccess = () => {
  try {
    const screen = getPrivilegeData(PROJECTS_PRIVILEGE);
    return { canUpload: Boolean(screen.fnUpdate), canDelete: Boolean(screen.fnDelete) };
  } catch {
    return { canUpload: false, canDelete: false };
  }
};

const canReopenProjects = () => {
  try {
    return Boolean(getPrivilegeData(REOPEN_PRIVILEGE).active);
  } catch {
    return false;
  }
};

// Proyectos (Órdenes de Trabajo, SPEC v2-177-sr parte A). Validación por campo con las mismas reglas del back (projectRules.js): un formulario inválido se marca y NO llama al back.
// El estado cambia con acciones propias (iniciar, suspender, reanudar, cerrar y reabrir); cerrar pide la fecha. "Eliminar" anula el proyecto (nunca borra la fila; el back rechaza con su
// mensaje si ya tiene documentos). El centro de costo por defecto se guarda aparte, después del proyecto.
export const useProjects = ({ setLoading }) => {
  const [tableData, setTableData] = useState([]);
  const [listAccounts, setListAccounts] = useState([]);
  const [listUsers, setListUsers] = useState([]);
  const [sendForm, setSendForm] = useState(false);
  const [openModalView, setOpenModalView] = useState(false);
  const [openMsgDelete, setOpenMsgDelete] = useState(false);
  const [pendingAction, setPendingAction] = useState('');
  const [openMsgAction, setOpenMsgAction] = useState(false);
  const [openModalClose, setOpenModalClose] = useState(false);
  const [openModalBudget, setOpenModalBudget] = useState(false);
  const [openModalEstimates, setOpenModalEstimates] = useState(false);
  const [openModalRetention, setOpenModalRetention] = useState(false);
  const [listCustomers, setListCustomers] = useState([]);
  const canReopen = useMemo(canReopenProjects, []);

  const { formState, onInputChange, onResetForm, setBulkForm } = useForm({ ...INITIAL_PROJECT_FORM });
  const errors = useMemo(() => validateProject(formState), [formState]);
  const { id, phase } = formState;
  const defaultCenters = useDefaultCenters(PROJECTS_PATH);
  const saved = Number(id) > 0;
  const editable = isProjectEditable(phase);

  const fnClear = () => {
    setSendForm(false);
    onResetForm();
    defaultCenters.reset();
  };

  const fnLoadProject = (projectId) => {
    request.GET(`${PROJECTS_PATH}/${projectId}`, (resp) => {
      setBulkForm(mapProjectToForm(resp.data));
      defaultCenters.load(projectId);
      setLoading(false);
    }, () => setLoading(false));
  };

  const fnSearch = () => {
    setLoading(true);
    request.GET(PROJECTS_PATH, (resp) => {
      setTableData(resp.data || []);
      setOpenModalView(true);
      setLoading(false);
    }, () => setLoading(false));
  };

  const fnView = (item) => {
    setSendForm(false);
    setBulkForm(mapProjectToForm(item));
    defaultCenters.load(item.id);
    setOpenModalView(false);
    // La lista no trae si el proyecto ya tiene estimaciones (bloquea el contrato): se completa con la ficha.
    request.GET(`${PROJECTS_PATH}/${item.id}`, (resp) => setBulkForm(mapProjectToForm(resp.data)), () => { });
  };

  const fnSave = () => {
    setSendForm(true);
    if (Object.keys(errors).length > 0) return;
    if (saved && !editable) {
      createNotification('warning', 'page.accProjects.msg.notEditable', 'alert.warning.title');
      return;
    }
    const data = buildProjectPayload(formState);
    setLoading(true);
    const done = (projectId) => defaultCenters.save(projectId, () => {
      setSendForm(false);
      fnLoadProject(projectId);
    });
    if (saved) {
      request.PUT(`${PROJECTS_PATH}/${id}`, data, () => done(id), () => setLoading(false));
    } else {
      request.POST(PROJECTS_PATH, data, (resp) => done(resp?.data?.id), () => setLoading(false));
    }
  };

  // Anular: baja lógica con bloqueo por uso; un rechazo muestra el mensaje real del back y el formulario conserva el proyecto.
  const fnAskDelete = () => {
    if (!saved) return;
    setOpenMsgDelete(true);
  };
  const fnDelete = () => {
    setOpenMsgDelete(false);
    if (!saved) return;
    setLoading(true);
    request.DELETE(`${PROJECTS_PATH}/${id}`, () => {
      fnClear();
      setLoading(false);
    }, () => setLoading(false));
  };

  // Cambio de estado: cerrar pide la fecha en su ventana; las demás acciones piden confirmación.
  const fnAction = (action) => {
    if (action === 'close') {
      setOpenModalClose(true);
      return;
    }
    setPendingAction(action);
    setOpenMsgAction(true);
  };

  const fnRunAction = (action, extra = {}) => {
    setOpenMsgAction(false);
    setOpenModalClose(false);
    setLoading(true);
    const onOk = () => fnLoadProject(id);
    const onError = () => setLoading(false);
    if (action === 'reopen') {
      request.POST(`${PROJECTS_PATH}/${id}/reopen`, {}, onOk, onError);
    } else {
      request.PUT(`${PROJECTS_PATH}/${id}/phase`, { phase: ACTION_PHASE[action], ...extra }, onOk, onError);
    }
  };

  const fnConfirmAction = () => fnRunAction(pendingAction);
  const fnConfirmClose = (closeDate) => fnRunAction('close', { closeDate });

  useEffect(() => {
    setLoading(true);
    request.GET('accounting/settings/accountants/getSL?status=1', (resp) => {
      setListAccounts(accountOptions(resp.data));
      setLoading(false);
    }, () => setLoading(false));
    request.GET('billing/settings/customers/getSL', (resp) => setListCustomers((Array.isArray(resp.data) ? resp.data : []).map((c) => ({ value: Number(c.id), label: `${c.id} | ${c.name}` }))), () => { });
    request.GET('admin/users/getSL', (resp) => setListUsers(userOptions(resp.data)), () => { });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const actions = phaseActions(phase, { canReopen, saved });
  const propsToControlPanel = {
    fnNew: fnClear,
    fnSearch,
    fnSave,
    fnDelete: fnAskDelete,
    buttonsHome: actions.map((action) => ({ icon: ACTION_ICON[action], title: `page.accProjects.action.${action}`, onClick: () => fnAction(action) })),
    buttonsOptions: [
      ...(saved ? [{ icon: 'bi bi-cash-coin', title: 'page.accProjects.budget.button', onClick: () => setOpenModalBudget(true) }] : []),
      ...(saved && Number(formState.kind) === KINDS.EXTERNAL ? [{ icon: 'bi bi-receipt-cutoff', title: 'page.accProjects.estimate.button', onClick: () => setOpenModalEstimates(true) }] : []),
      ...(saved && Number(formState.kind) === KINDS.EXTERNAL ? [{ icon: 'bi bi-unlock', title: 'page.accProjects.retention.button', onClick: () => setOpenModalRetention(true) }] : [])
    ],
    buttonsAdmin: [],
    disableTab: [false, true, true]
  };

  return {
    tableData,
    openModalView,
    setOpenModalView,
    fnView,
    propsToControlPanel,
    propsToDetail: { formState, onInputChange, errors, sendForm, listAccounts, listUsers, listCustomers, defaultCenters, editable, saved, contractLocked: saved && Boolean(formState.hasEstimates) },
    openModalEstimates,
    setOpenModalEstimates,
    attachmentsData: { projectId: Number(id), ...attachmentAccess() },
    openModalRetention,
    setOpenModalRetention,
    retentionData: { projectId: Number(id), phase, onChanged: () => fnLoadProject(id) },
    estimatesData: { projectId: Number(id), kind: formState.kind, phase, startDate: formState.startDate, onChanged: () => fnLoadProject(id) },
    propsToMsgDelete: { open: openMsgDelete, setOpen: setOpenMsgDelete, fnOnOk: fnDelete, title: 'page.accProjects.msg.confirm.void' },
    propsToMsgAction: { open: openMsgAction, setOpen: setOpenMsgAction, fnOnOk: fnConfirmAction, title: `page.accProjects.msg.confirm.${pendingAction || 'start'}` },
    openModalClose,
    setOpenModalClose,
    openModalBudget,
    setOpenModalBudget,
    budgetData: { projectId: Number(id), phase, canWrite: canWriteProjects(), onChanged: () => fnLoadProject(id) },
    closeData: { startDate: formState.startDate, today: localToday(), fnConfirmClose, validateCloseDate }
  };
};
