import { useEffect, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import { buildAccountOption } from '@Helpers/accountOptions';
import createNotification from '@Containers/ui/Notifications';
import { BASE_PATH, EMPTY_FORM, PRIVILEGE, buildPayload, toForm, validateForm } from './infoRequestRules';

// Solicitudes entre áreas (SPEC v2-222-sr): bandejas, alta y edición, conversación, cierre y adjuntos.
export const useInfoRequests = () => {
  const screen = getPrivilegeData(PRIVILEGE);
  const [rows, setRows] = useState([]);
  const [settings, setSettings] = useState({ canViewAll: false, userId: 0 });
  const [filters, setFilters] = useState({ box: 'assigned', state: '', periodKey: '', accountNumber: '', search: '' });
  const [users, setUsers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState(null); // { form, errors, sent }
  const [detail, setDetail] = useState(null);
  const [message, setMessage] = useState('');

  const fail = (err) => notifyError(err, 'msg.save.record.error');

  const loadList = (f = filters) => request.GET(
    buildUrl(BASE_PATH, { box: f.box || undefined, state: f.state || undefined, periodKey: f.periodKey || undefined, accountNumber: f.accountNumber || undefined, search: f.search || undefined }),
    (resp) => setRows(resp?.data || []), () => { }
  );

  useEffect(() => {
    request.GET(`${BASE_PATH}/settings`, (resp) => setSettings(resp?.data || {}), () => { });
    request.GET(`${BASE_PATH}/assignees`, (resp) => setUsers((resp?.data || []).map((u) => ({ value: u.id, label: u.name }))), () => { });
    request.GET('accounting/settings/accountants/getSL', (resp) => setAccounts((resp?.data || []).map(buildAccountOption)), () => { });
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeFilter = (name, value) => { const next = { ...filters, [name]: value }; setFilters(next); loadList(next); };

  const openNew = () => setForm({ form: { ...EMPTY_FORM }, errors: {}, sent: false });
  const openEdit = (row) => { setDetail(null); setForm({ form: toForm(row), errors: {}, sent: false }); };
  const changeForm = (name, value) => setForm((prev) => {
    const next = { ...prev.form, [name]: value };
    return { ...prev, form: next, errors: prev.sent ? validateForm(next) : prev.errors };
  });
  const save = () => {
    const errors = validateForm(form.form);
    if (Object.keys(errors).length) { setForm({ ...form, errors, sent: true }); return; }
    const done = () => { setForm(null); createNotification('success', 'page.infoRequests.msg.saved', 'alert.success.title'); loadList(); };
    const payload = buildPayload(form.form);
    if (form.form.id) request.PUT(`${BASE_PATH}/${form.form.id}`, payload, done, fail, false);
    else request.POST(BASE_PATH, payload, done, fail, false);
  };

  const openDetail = (id) => request.GET(`${BASE_PATH}/${id}`, (resp) => { setMessage(''); setDetail(resp?.data || null); }, fail);

  // reply, return, close y cancel: al terminar se vuelve a leer la solicitud y la lista.
  const act = (action, needsMessage = false) => {
    if (needsMessage && !message.trim()) { createNotification('warning', 'page.infoRequests.msg.writeMessage', 'alert.warning.title'); return; }
    const { id } = detail;
    request.POST(`${BASE_PATH}/${id}/${action}`, needsMessage ? { message: message.trim() } : {}, () => { openDetail(id); loadList(); }, fail, false);
  };

  return {
    rows, settings, filters, changeFilter, users, accounts, form, setForm, openNew, openEdit, changeForm, save, detail, setDetail, openDetail, message, setMessage, act,
    attachAccess: { canUpload: !!screen?.fnUpdate, canDelete: !!screen?.fnDelete }
  };
};
