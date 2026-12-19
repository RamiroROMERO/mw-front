import { useEffect, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import createNotification from '@Containers/ui/Notifications';
import { BASE_PATH, EMPTY_FORM, PRIVILEGE, buildFulfillPayload, buildMonthGrid, buildPayload, groupByDate, gridRange, monthKey, shiftMonth, toForm, todayText, userOptions, validateForm, validateFulfill } from './obligationRules';

// Calendario de obligaciones (SPEC v2-213-sr): lista con situación, calendario mensual, alta y edición, cumplir y adjuntos.
export const useObligations = ({ setLoading }) => {
  const screen = getPrivilegeData(PRIVILEGE);
  const attachAccess = { canUpload: !!screen?.fnUpdate, canDelete: !!screen?.fnDelete };
  const [tab, setTab] = useState('list');
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({ overdue: 0, today: 0, soon: 0, ok: 0, closed: 0, total: 0 });
  const [filters, setFilters] = useState({ situation: '', category: '', search: '' });
  const [users, setUsers] = useState([]);
  const [month, setMonth] = useState(monthKey());
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(null); // { form, errors, sent }
  const [fulfill, setFulfill] = useState(null); // { row, form, errors, sent }
  const [detail, setDetail] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const fail = (err) => notifyError(err, 'msg.save.record.error');

  const loadList = (f = filters) => {
    const url = buildUrl(BASE_PATH, { situation: f.situation || undefined, category: f.category || undefined, search: f.search || undefined });
    request.GET(url, (resp) => setRows(resp?.data || []), () => { });
    request.GET(`${BASE_PATH}/summary`, (resp) => setSummary(resp?.data || {}), () => { });
  };
  const loadCalendar = (m = month) => {
    const { from, to } = gridRange(m);
    request.GET(buildUrl(`${BASE_PATH}/calendar`, { from, to }), (resp) => setEvents(resp?.data || []), () => { });
  };
  const reload = () => { loadList(); loadCalendar(); };

  useEffect(() => {
    request.GET('admin/users/getSL', (resp) => setUsers(userOptions(resp?.data)), () => { });
    loadList();
    loadCalendar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeFilter = (name, value) => { const next = { ...filters, [name]: value }; setFilters(next); loadList(next); };
  const moveMonth = (delta) => { const m = shiftMonth(month, delta); setMonth(m); loadCalendar(m); };
  const goToday = () => { const m = monthKey(); setMonth(m); loadCalendar(m); };

  // Alta y edición
  const openNew = () => setForm({ form: { ...EMPTY_FORM, dueDate: todayText() }, errors: {}, sent: false });
  const openEdit = (row) => setForm({ form: toForm(row), errors: {}, sent: false });
  const changeForm = (name, value) => setForm((prev) => {
    const next = { ...prev.form, [name]: value };
    return { ...prev, form: next, errors: prev.sent ? validateForm(next) : prev.errors };
  });
  const save = () => {
    const errors = validateForm(form.form);
    if (Object.keys(errors).length) { setForm({ ...form, errors, sent: true }); return; }
    const payload = buildPayload(form.form);
    const done = () => { setForm(null); createNotification('success', 'page.obligations.msg.saved', 'alert.success.title'); reload(); };
    if (form.form.id) request.PUT(`${BASE_PATH}/${form.form.id}`, payload, done, fail, false);
    else request.POST(BASE_PATH, payload, done, fail, false);
  };

  // Cumplir
  const openFulfill = (row) => setFulfill({ row, form: { doneDate: todayText(), amountPaid: row.amount ?? '', notes: '' }, errors: {}, sent: false });
  const changeFulfill = (name, value) => setFulfill((prev) => {
    const next = { ...prev.form, [name]: value };
    return { ...prev, form: next, errors: prev.sent ? validateFulfill(next) : prev.errors };
  });
  const saveFulfill = () => {
    const errors = validateFulfill(fulfill.form);
    if (Object.keys(errors).length) { setFulfill({ ...fulfill, errors, sent: true }); return; }
    request.POST(`${BASE_PATH}/${fulfill.row.id}/fulfill`, buildFulfillPayload(fulfill.form), (resp) => {
      setFulfill(null);
      createNotification('success', resp?.data?.closed ? 'page.obligations.msg.closed' : 'page.obligations.msg.fulfilled', 'alert.success.title');
      reload();
    }, fail, false);
  };
  const reopen = (row) => request.POST(`${BASE_PATH}/${row.id}/reopen`, {}, () => { createNotification('success', 'page.obligations.msg.reopened', 'alert.success.title'); reload(); }, fail, false);

  // Detalle (bitácora y adjuntos)
  const openDetail = (row) => request.GET(`${BASE_PATH}/${row.id}`, (resp) => setDetail(resp?.data || null), () => { });

  const confirmRemove = () => {
    const row = toDelete;
    setToDelete(null);
    if (!row) return;
    setLoading(true);
    request.DELETE(`${BASE_PATH}/${row.id}`, () => { setLoading(false); reload(); }, () => setLoading(false));
  };

  return {
    attachAccess, tab, setTab, rows, summary, filters, changeFilter, users, month, moveMonth, goToday, grid: buildMonthGrid(month), byDate: groupByDate(events),
    form, setForm, openNew, openEdit, changeForm, save, fulfill, setFulfill, openFulfill, changeFulfill, saveFulfill, reopen, detail, setDetail, openDetail,
    toDelete, setToDelete, confirmRemove
  };
};
