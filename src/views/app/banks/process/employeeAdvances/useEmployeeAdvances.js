import { useEffect, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import { usePdfPreview } from '@Hooks';
import createNotification from '@Containers/ui/Notifications';
import {
  BASE_PATH, EMPTY_EXPENSE, EMPTY_HEADER, PRIVILEGE, actionsFor, buildExpensesPayload, buildHeaderPayload, expensesTotal, headerFromAdvance, validateExpenses, validateHeader, validateVoid
} from './employeeAdvanceRules';

// Anticipos y viáticos de empleados (SPEC v2-218-sr): lista, solicitud, aprobación, pagos vinculados a Bancos, gastos con comprobante, liquidación y saldo.
export const useEmployeeAdvances = ({ setLoading }) => {
  const screen = getPrivilegeData(PRIVILEGE) || {};
  const { previewPdf, propsToModalViewPdf } = usePdfPreview({ setLoading, title: 'page.employeeAdvances.print.title' });

  const [view, setView] = useState('list');
  const [rows, setRows] = useState([]);
  const [filters, setFilters] = useState({ employeeId: '', state: '' });
  const [advance, setAdvance] = useState(null);
  const [header, setHeader] = useState(EMPTY_HEADER());
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [expenseErrors, setExpenseErrors] = useState({});
  const [approvalVersion, setApprovalVersion] = useState(0);
  const [linking, setLinking] = useState(null); // { kind, candidates, loading }
  const [voiding, setVoiding] = useState(null);
  const [confirmSettle, setConfirmSettle] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [unlinkTarget, setUnlinkTarget] = useState(null);

  const fail = (err) => notifyError(err, 'msg.save.record.error');
  const actions = actionsFor(advance);
  const categoryMap = new Map(categories.map((c) => [Number(c.id), c]));

  const loadList = (f = filters) => request.GET(buildUrl(BASE_PATH, { employeeId: f.employeeId || undefined, state: f.state || undefined }), (resp) => setRows(resp?.data || []), () => {});

  useEffect(() => {
    loadList();
    request.GET(`${BASE_PATH}/employees`, (resp) => setEmployees((resp?.data || []).map((e) => ({ value: String(e.id), label: e.name }))), () => {});
    request.GET(`${BASE_PATH}/categories/getSL`, (resp) => setCategories(resp?.data || []), () => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeFilter = (name, value) => { const next = { ...filters, [name]: value }; setFilters(next); loadList(next); };

  const load = (data) => {
    setAdvance(data);
    setHeader(data ? headerFromAdvance(data) : EMPTY_HEADER());
    setExpenses(data ? data.expenses.map((e) => ({ ...e, categoryId: String(e.categoryId), amount: String(e.amount) })) : []);
    setErrors({});
    setExpenseErrors({});
    setSent(false);
  };

  const openNew = () => { load(null); setView('edit'); };
  const open = (id) => request.GET(`${BASE_PATH}/${id}`, (resp) => { load(resp?.data); setView('edit'); setApprovalVersion((v) => v + 1); }, fail);
  const refresh = (id) => { loadList(); open(id); };
  const backToList = () => { setView('list'); setAdvance(null); loadList(); };

  const changeHeader = (name, value) => {
    const next = { ...header, [name]: value };
    setHeader(next);
    if (sent) setErrors(validateHeader(next));
  };

  const save = () => {
    const found = validateHeader(header);
    if (Object.keys(found).length) { setErrors(found); setSent(true); return; }
    const payload = buildHeaderPayload(header);
    const done = (resp) => { createNotification('success', 'page.employeeAdvances.msg.saved', 'alert.success.title'); refresh(advance?.id || resp?.data?.id); };
    if (advance?.id) request.PUT(`${BASE_PATH}/${advance.id}`, payload, done, fail, false);
    else request.POST(BASE_PATH, payload, done, fail, false);
  };

  const submit = () => request.PUT(`${BASE_PATH}/${advance.id}/submit`, {}, () => {
    createNotification('success', 'page.employeeAdvances.msg.submitted', 'alert.success.title');
    refresh(advance.id);
  }, fail, false);

  const remove = () => {
    setConfirmRemove(false);
    setLoading(true);
    request.DELETE(`${BASE_PATH}/${advance.id}`, () => { setLoading(false); createNotification('success', 'page.employeeAdvances.msg.removed', 'alert.success.title'); backToList(); }, (err) => { setLoading(false); fail(err); }, false);
  };

  const print = (mode) => previewPdf({ path: BASE_PATH, id: advance?.id, suffix: 'print', query: { mode }, valueTitle: advance?.id });

  // Gastos
  const addExpense = () => setExpenses((prev) => [...prev, EMPTY_EXPENSE()]);
  const changeExpense = (index, name, value) => setExpenses((prev) => prev.map((r, i) => (i === index ? { ...r, [name]: value } : r)));
  const removeExpense = (index) => setExpenses((prev) => prev.filter((_, i) => i !== index));
  const saveExpenses = () => {
    const found = validateExpenses(expenses, categoryMap, { advanceDate: advance.date });
    setExpenseErrors(found);
    if (Object.keys(found).length) return;
    request.PUT(`${BASE_PATH}/${advance.id}/expenses`, buildExpensesPayload(expenses), () => {
      createNotification('success', 'page.employeeAdvances.msg.expensesSaved', 'alert.success.title');
      refresh(advance.id);
    }, fail, false);
  };

  // Liquidación
  const settle = () => {
    setConfirmSettle(false);
    request.PUT(`${BASE_PATH}/${advance.id}/settle`, {}, () => {
      createNotification('success', 'page.employeeAdvances.msg.settled', 'alert.success.title');
      refresh(advance.id);
    }, fail, false);
  };

  // Pagos, devoluciones y reembolsos vinculados a Bancos
  const openLink = (kind) => {
    setLinking({ kind, candidates: [], loading: true });
    request.GET(buildUrl(`${BASE_PATH}/candidates`, { kind }), (resp) => setLinking({ kind, candidates: resp?.data || [], loading: false }), (err) => { setLinking(null); fail(err); });
  };
  const link = (candidate) => request.POST(`${BASE_PATH}/${advance.id}/movements`, { kind: linking.kind, source: candidate.source, sourceId: candidate.sourceId }, () => {
    setLinking(null);
    createNotification('success', 'page.employeeAdvances.msg.linked', 'alert.success.title');
    refresh(advance.id);
  }, fail, false);
  const unlink = () => {
    const target = unlinkTarget;
    setUnlinkTarget(null);
    request.DELETE(`${BASE_PATH}/${advance.id}/movements/${target.id}`, () => {
      createNotification('success', 'page.employeeAdvances.msg.unlinked', 'alert.success.title');
      refresh(advance.id);
    }, fail, false);
  };

  // Anular
  const openVoid = () => setVoiding({ form: { reason: '' }, errors: {}, sent: false });
  const changeVoid = (value) => setVoiding((prev) => { const form = { reason: value }; return { ...prev, form, errors: prev.sent ? validateVoid(form) : prev.errors }; });
  const saveVoid = () => {
    const found = validateVoid(voiding.form);
    if (Object.keys(found).length) { setVoiding({ ...voiding, errors: found, sent: true }); return; }
    request.PUT(`${BASE_PATH}/${advance.id}/void`, { reason: voiding.form.reason.trim() }, () => {
      setVoiding(null);
      createNotification('success', 'page.employeeAdvances.msg.voided', 'alert.success.title');
      refresh(advance.id);
    }, fail, false);
  };

  return {
    screen, view, rows, filters, changeFilter, advance, header, changeHeader, errors, employees, categories, categoryMap, actions, openNew, open, backToList, save, submit, remove, print, propsToModalViewPdf,
    expenses, expenseErrors, addExpense, changeExpense, removeExpense, saveExpenses, expensesTotal: expensesTotal(expenses), settle, confirmSettle, setConfirmSettle, confirmRemove, setConfirmRemove,
    linking, setLinking, openLink, link, unlinkTarget, setUnlinkTarget, unlink, voiding, setVoiding, openVoid, changeVoid, saveVoid, approvalVersion,
    refreshApproval: () => advance && refresh(advance.id)
  };
};
