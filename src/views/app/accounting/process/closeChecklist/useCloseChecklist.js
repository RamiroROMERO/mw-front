import { useEffect, useState } from 'react';
import { request, buildUrl } from '@Helpers/core';
import { getPrivilegeData, getCurrentUser } from '@Helpers/Utils';
import createNotification from '@Containers/ui/Notifications';
import { useReportPdfPreview } from '@Hooks';
import { BASE_PATH, EMPTY_TEMPLATE, buildTaskPayload, buildTemplatePayload, defaultPeriod, isPeriod, normalizeChecklist, reportRequest, shiftPeriod, userOptions, validateTaskEdit, validateTemplate } from './closeChecklistRules';

// Checklist de cierre mensual (SPEC v2-204-sr): tablero del mes, tareas con su flujo, plantilla y bitácora de módulos.
export const useCloseChecklist = ({ setLoading }) => {
  const userId = Number(getCurrentUser()?.id) || 0;
  const isManager = !!getPrivilegeData('03.01.018')?.active;
  const canReopen = !!getPrivilegeData('99.03.009')?.active;
  const [period, setPeriod] = useState(defaultPeriod());
  const [data, setData] = useState(normalizeChecklist(null));
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('tasks');
  const [template, setTemplate] = useState([]);
  const [moduleLog, setModuleLog] = useState([]);
  const [taskForm, setTaskForm] = useState(null); // { form, errors, sent }
  const [tplForm, setTplForm] = useState(null);
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setLoading, errorId: 'page.closeChecklist.msg.reportError' });

  const load = (p = period) => {
    if (!isPeriod(p)) return;
    request.GET(`${BASE_PATH}/period/${p}`, (resp) => setData(normalizeChecklist(resp)), () => { });
  };
  const loadTemplate = () => request.GET(`${BASE_PATH}/template`, (resp) => setTemplate(resp?.data || []), () => { });
  const loadLog = (p = period) => request.GET(`${BASE_PATH}/period/${p}/moduleLog`, (resp) => setModuleLog(resp?.data || []), () => { });

  useEffect(() => {
    request.GET('admin/users/getSL', (resp) => setUsers(userOptions(resp?.data)), () => { });
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (tab === 'template') loadTemplate();
    if (tab === 'log') loadLog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, period]);

  const changePeriod = (p) => { setPeriod(p); load(p); };
  const move = (delta) => changePeriod(shiftPeriod(period, delta));

  const generate = () => request.POST(`${BASE_PATH}/period/${period}`, {}, () => {
    createNotification('success', 'page.closeChecklist.msg.generated', 'alert.success.title');
    load();
  }, () => { }, { showMessage: false });

  const setState = (task, to) => request.POST(`${BASE_PATH}/tasks/${task.id}/state`, { state: to }, () => load(), () => { }, { showMessage: false });

  const openTask = (task) => setTaskForm({ form: { id: task.id, name: task.name, note: task.note || '', responsibleId: task.responsibleId, reviewerId: task.reviewerId, dueDate: task.dueDate || '', locked: task.state === 'REVIEWED' }, errors: {}, sent: false });
  const changeTask = (name, value) => setTaskForm((prev) => {
    const form = { ...prev.form, [name]: value };
    return { ...prev, form, errors: prev.sent ? validateTaskEdit(form) : prev.errors };
  });
  const saveTask = () => {
    const errors = validateTaskEdit(taskForm.form);
    if (Object.keys(errors).length) { setTaskForm({ ...taskForm, errors, sent: true }); return; }
    request.PUT(`${BASE_PATH}/tasks/${taskForm.form.id}`, buildTaskPayload(taskForm.form, isManager), () => { setTaskForm(null); load(); }, () => { }, { showMessage: false });
  };

  const openTemplate = (row) => setTplForm({ form: row ? { ...row } : { ...EMPTY_TEMPLATE }, errors: {}, sent: false });
  const changeTemplate = (name, value) => setTplForm((prev) => {
    const form = { ...prev.form, [name]: value };
    return { ...prev, form, errors: prev.sent ? validateTemplate(form) : prev.errors };
  });
  const saveTemplate = () => {
    const errors = validateTemplate(tplForm.form);
    if (Object.keys(errors).length) { setTplForm({ ...tplForm, errors, sent: true }); return; }
    const payload = buildTemplatePayload(tplForm.form);
    const done = () => { setTplForm(null); loadTemplate(); };
    if (tplForm.form.id) request.PUT(`${BASE_PATH}/template/${tplForm.form.id}`, payload, done, () => { }, { showMessage: false });
    else request.POST(`${BASE_PATH}/template`, payload, done, () => { }, { showMessage: false });
  };
  const [templateToDelete, setTemplateToDelete] = useState(null);
  const removeTemplate = (row) => request.DELETE(`${BASE_PATH}/template/${row.id}`, () => loadTemplate(), () => { });
  const confirmRemoveTemplate = () => { const row = templateToDelete; setTemplateToDelete(null); if (row) removeTemplate(row); };

  const exportReport = (format) => {
    const { url, params, fileName } = reportRequest(period, format);
    if (format === 'pdf') { previewReport(url, params); return; }
    setLoading(true);
    request.GETPdf(url, params, fileName, () => setLoading(false), 'GET', () => setLoading(false));
  };

  return { userId, isManager, canReopen, period, changePeriod, move, data, users, tab, setTab, template, moduleLog, taskForm, setTaskForm, changeTask, saveTask, tplForm, setTplForm, changeTemplate, saveTemplate, openTemplate, removeTemplate, templateToDelete, setTemplateToDelete, confirmRemoveTemplate, openTask, generate, setState, exportReport, propsToModalViewPdf, buildUrl };
};
