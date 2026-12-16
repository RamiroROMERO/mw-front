import { useEffect, useRef, useState } from 'react';
import { request, buildUrl } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import createNotification from '@Containers/ui/Notifications';
import { BASE_PATH, PAGE_SIZE, PRIVILEGE_FORCE, validateSetting, buildSettingPayload, formFromTask, validatePeriod, buildRunPayload, normalizeTasks, normalizeRuns } from './scheduledTasksRules';

// Tareas Programadas (SPEC v2-200-sr): lista de tareas con su estado, edición de la configuración, ejecución manual e historial. El back decide todo; aquí solo se valida igual y se muestra.
export const useScheduledTasks = ({ setLoading }) => {
  const canForce = !!getPrivilegeData(PRIVILEGE_FORCE)?.active;
  const [tasks, setTasks] = useState([]);
  const [editing, setEditing] = useState(null); // { task, form, errors }
  const [running, setRunning] = useState(null); // { task, periodKey, force, error }
  const [history, setHistory] = useState(null); // { task, rows, totalRecords, offset }
  const requestId = useRef(0);

  const load = () => {
    setLoading(true);
    request.GET(`${BASE_PATH}/tasks`, (resp) => { setTasks(normalizeTasks(resp)); setLoading(false); }, () => setLoading(false));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);

  const openEdit = (task) => setEditing({ task, form: formFromTask(task), errors: {}, sent: false });
  const changeEdit = (name, value) => setEditing((prev) => ({ ...prev, form: { ...prev.form, [name]: value }, errors: prev.sent ? validateSetting({ ...prev.form, [name]: value }, prev.task.schedule) : prev.errors }));
  const saveEdit = () => {
    const errors = validateSetting(editing.form, editing.task.schedule);
    if (Object.keys(errors).length > 0) { setEditing({ ...editing, errors, sent: true }); createNotification('warning', Object.values(errors)[0], 'alert.warning.title'); return; }
    setLoading(true);
    request.PUT(`${BASE_PATH}/tasks/${editing.task.code}`, buildSettingPayload(editing.form, editing.task.schedule), () => { setEditing(null); load(); }, () => setLoading(false));
  };

  const openRun = (task) => setRunning({ task, periodKey: '', force: false, error: '' });
  const changeRun = (name, value) => setRunning((prev) => ({ ...prev, [name]: value, error: '' }));
  const confirmRun = () => {
    const error = validatePeriod(running.task.schedule, running.periodKey);
    if (error) { setRunning({ ...running, error }); return; }
    setLoading(true);
    request.POST(`${BASE_PATH}/tasks/${running.task.code}/run`, buildRunPayload(running, canForce), () => { setRunning(null); load(); }, () => setLoading(false));
  };

  const loadHistory = (task, offset) => {
    const current = requestId.current + 1;
    requestId.current = current;
    setLoading(true);
    request.GET(buildUrl(`${BASE_PATH}/runs`, { taskCode: task.code, limit: PAGE_SIZE, offset }), (resp) => {
      if (current !== requestId.current) return;
      setHistory({ task, offset, ...normalizeRuns(resp) });
      setLoading(false);
    }, () => { if (current === requestId.current) setLoading(false); });
  };

  return { tasks, canForce, editing, setEditing, openEdit, changeEdit, saveEdit, running, setRunning, openRun, changeRun, confirmRun, history, setHistory, loadHistory, reload: load };
};
