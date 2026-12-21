import { useEffect, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import createNotification from '@Containers/ui/Notifications';
import { buildMonthGrid, groupByDate, gridRange, monthKey, shiftMonth } from '@Views/app/accounting/process/obligations/obligationRules';
import {
  BASE_PATH, EMPTY_FORM, PRIVILEGE, applyDraft, buildFilePayload, buildGeneratePayload, buildPayload, buildPayPayload, fieldsOf, toFileForm, toForm, toPayForm, todayText, validateFile,
  validateForm, validateGenerate, validatePay
} from './declarationRules';

// Declaraciones fiscales (SPEC v2-215-sr): lista con situación, calendario mensual, generar el año, alta y edición, presentar, pagar y adjuntos (acuse y comprobante).
export const useDeclarations = ({ setLoading }) => {
  const screen = getPrivilegeData(PRIVILEGE);
  const attachAccess = { canUpload: !!screen?.fnUpdate, canDelete: !!screen?.fnDelete };
  const [tab, setTab] = useState('list');
  const [rows, setRows] = useState([]);
  const [types, setTypes] = useState([]);
  const [summary, setSummary] = useState({ overdue: 0, today: 0, soon: 0, ok: 0, closed: 0, total: 0 });
  const [filters, setFilters] = useState({ year: String(new Date().getFullYear()), typeId: '', state: '', situation: '', search: '' });
  const [month, setMonth] = useState(monthKey());
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(null);
  const [generate, setGenerate] = useState(null);
  const [filing, setFiling] = useState(null); // { row, form, errors, sent, draft }
  const [paying, setPaying] = useState(null);
  const [detail, setDetail] = useState(null); // { row, draft }
  const [toDelete, setToDelete] = useState(null);

  const fail = (err) => notifyError(err, 'msg.save.record.error');

  const loadList = (f = filters) => {
    const q = { year: f.year || undefined, typeId: f.typeId || undefined, state: f.state || undefined, situation: f.situation || undefined, search: f.search || undefined };
    request.GET(buildUrl(BASE_PATH, q), (resp) => setRows(resp?.data || []), () => { });
    request.GET(buildUrl(`${BASE_PATH}/summary`, { year: f.year || undefined }), (resp) => setSummary(resp?.data || {}), () => { });
  };
  const loadCalendar = (m = month) => {
    const { from, to } = gridRange(m);
    request.GET(buildUrl(`${BASE_PATH}/calendar`, { from, to }), (resp) => setEvents(resp?.data || []), () => { });
  };
  const reload = () => { loadList(); loadCalendar(); };

  useEffect(() => {
    request.GET(`${BASE_PATH}/types?active=1`, (resp) => setTypes(resp?.data || []), () => { });
    loadList();
    loadCalendar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeFilter = (name, value) => { const next = { ...filters, [name]: value }; setFilters(next); loadList(next); };
  const moveMonth = (delta) => { const m = shiftMonth(month, delta); setMonth(m); loadCalendar(m); };
  const goToday = () => { const m = monthKey(); setMonth(m); loadCalendar(m); };
  const done = (msg) => { createNotification('success', msg, 'alert.success.title'); reload(); };

  // Generar el año
  const openGenerate = () => setGenerate({ form: { year: filters.year || String(new Date().getFullYear()), typeId: '' }, errors: {}, sent: false });
  const changeGenerate = (name, value) => setGenerate((prev) => {
    const next = { ...prev.form, [name]: value };
    return { ...prev, form: next, errors: prev.sent ? validateGenerate(next) : prev.errors };
  });
  const saveGenerate = () => {
    const errors = validateGenerate(generate.form);
    if (Object.keys(errors).length) { setGenerate({ ...generate, errors, sent: true }); return; }
    request.POST(`${BASE_PATH}/generate`, buildGeneratePayload(generate.form), () => {
      setGenerate(null);
      createNotification('success', 'page.declarations.msg.generated', 'alert.success.title');
      reload();
    }, fail, false);
  };

  // Alta y edición
  const openNew = () => setForm({ form: { ...EMPTY_FORM, dueDate: todayText() }, errors: {}, sent: false, locked: false });
  const openEdit = (row) => setForm({ form: toForm(row), errors: {}, sent: false, locked: row.state !== 'PENDING' });
  const changeForm = (name, value) => setForm((prev) => {
    const next = { ...prev.form, [name]: value };
    return { ...prev, form: next, errors: prev.sent ? validateForm(next) : prev.errors };
  });
  const save = () => {
    const errors = validateForm(form.form);
    if (Object.keys(errors).length) { setForm({ ...form, errors, sent: true }); return; }
    const payload = buildPayload(form.form);
    const ok = () => { setForm(null); done('page.declarations.msg.saved'); };
    if (form.form.id) request.PUT(`${BASE_PATH}/${form.form.id}`, payload, ok, fail, false);
    else request.POST(BASE_PATH, payload, ok, fail, false);
  };

  // Presentar
  const openFile = (row) => setFiling({ row, form: toFileForm(row), errors: {}, sent: false, draft: null });
  const changeFile = (name, value) => setFiling((prev) => {
    const next = name.startsWith('declared.') ? { ...prev.form, declared: { ...prev.form.declared, [name.slice(9)]: value } } : { ...prev.form, [name]: value };
    return { ...prev, form: next, errors: prev.sent ? validateFile(next, prev.row) : prev.errors };
  });
  const loadFilingDraft = () => request.GET(`${BASE_PATH}/${filing.row.id}/draft`, (resp) => {
    const draft = resp?.data?.draft || null;
    setFiling((prev) => ({ ...prev, draft, form: applyDraft(prev.form, draft, prev.row) }));
  }, fail);
  const saveFile = () => {
    const errors = validateFile(filing.form, filing.row);
    if (Object.keys(errors).length) { setFiling({ ...filing, errors, sent: true }); return; }
    request.POST(`${BASE_PATH}/${filing.row.id}/file`, buildFilePayload(filing.form, filing.row), () => { setFiling(null); done('page.declarations.msg.filed'); }, fail, false);
  };

  // Pagar
  const openPay = (row) => setPaying({ row, form: toPayForm(row), errors: {}, sent: false });
  const changePay = (name, value) => setPaying((prev) => {
    const next = { ...prev.form, [name]: value };
    return { ...prev, form: next, errors: prev.sent ? validatePay(next, prev.row) : prev.errors };
  });
  const savePay = () => {
    const errors = validatePay(paying.form, paying.row);
    if (Object.keys(errors).length) { setPaying({ ...paying, errors, sent: true }); return; }
    request.POST(`${BASE_PATH}/${paying.row.id}/pay`, buildPayPayload(paying.form), () => { setPaying(null); done('page.declarations.msg.paid'); }, fail, false);
  };
  const reopen = (row) => request.POST(`${BASE_PATH}/${row.id}/reopen`, {}, () => done('page.declarations.msg.reopened'), fail, false);

  // Detalle: cifras declaradas frente al borrador de los libros, y adjuntos.
  const openDetail = (row) => {
    setDetail({ row, draft: null, reconcile: null, loading: fieldsOf(row.source).length > 0 });
    if (!fieldsOf(row.source).length) return;
    request.GET(`${BASE_PATH}/${row.id}/draft`, (resp) => {
      setDetail((prev) => (prev && prev.row.id === row.id ? { ...prev, draft: resp?.data || null, loading: false } : prev));
    }, () => setDetail((prev) => (prev ? { ...prev, loading: false } : prev)));
    request.GET(`${BASE_PATH}/${row.id}/reconcile`, (resp) => setDetail((prev) => (prev && prev.row.id === row.id ? { ...prev, reconcile: resp?.data || null } : prev)), () => { });
  };

  const confirmRemove = () => {
    const row = toDelete;
    setToDelete(null);
    if (!row) return;
    setLoading(true);
    request.DELETE(`${BASE_PATH}/${row.id}`, () => { setLoading(false); reload(); }, (err) => { setLoading(false); fail(err); });
  };

  return {
    attachAccess, tab, setTab, rows, types, summary, filters, changeFilter, month, moveMonth, goToday, grid: buildMonthGrid(month), byDate: groupByDate(events),
    generate, setGenerate, openGenerate, changeGenerate, saveGenerate, form, setForm, openNew, openEdit, changeForm, save, filing, setFiling, openFile, changeFile, loadFilingDraft, saveFile,
    paying, setPaying, openPay, changePay, savePay, reopen, detail, setDetail, openDetail, toDelete, setToDelete, confirmRemove
  };
};
