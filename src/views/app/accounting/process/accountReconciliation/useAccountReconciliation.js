import { useEffect, useRef, useState } from 'react';
import { request, buildUrl } from '@Helpers/core';
import { getPrivilegeData, getCurrentUser } from '@Helpers/Utils';
import createNotification from '@Containers/ui/Notifications';
import { useReportPdfPreview } from '@Hooks';
import { buildAccountOption } from '@Helpers/accountOptions';
import { BASE_PATH, ACCOUNTS_PATH, EMPTY_RECON, EMPTY_ITEM, validateRecon, buildPayload, formFromRecon, filterBalanceAccounts, normalizeList, normalizeDetail, reportRequest, todayText } from './reconRules';

// Conciliación de cuentas de balance (SPEC v2-203-sr): lista por fecha de corte, captura con partidas conciliatorias, flujo preparar / aprobar / reabrir y reporte.
export const useAccountReconciliation = ({ setLoading }) => {
  const userId = Number(getCurrentUser()?.id) || 0;
  const canApproveRole = !!getPrivilegeData('99.03.008')?.active;
  const canDelete = !!getPrivilegeData('03.02.011')?.fnDelete;
  const [cutoff, setCutoff] = useState(todayText());
  const [accounts, setAccounts] = useState([]);
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null); // { form, errors, sent, detail, ledgerBalance }
  const [confirm, setConfirm] = useState(null); // { kind: 'prepare'|'approve'|'reopen'|'delete' }
  const latest = useRef(0);
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setLoading, errorId: 'page.accountRecon.msg.reportError' });

  const load = (date = cutoff) => {
    if (!date) return;
    request.GET(buildUrl(BASE_PATH, { cutoffDate: date }), (resp) => setRows(normalizeList(resp)), () => { });
  };
  useEffect(() => {
    request.GET(ACCOUNTS_PATH, (resp) => setAccounts(filterBalanceAccounts(resp.data || []).map((item) => buildAccountOption(item))), () => { });
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeCutoff = (value) => { setCutoff(value); load(value); };

  // Saldo del mayor al elegir cuenta y fecha (una respuesta vieja no pisa a una nueva).
  const fetchLedger = (form) => {
    if (!form.accountCode || !form.cutoffDate) { setEditing((prev) => (prev ? { ...prev, ledgerBalance: null } : prev)); return; }
    const current = latest.current + 1;
    latest.current = current;
    request.GET(buildUrl(`${BASE_PATH}/ledgerBalance`, { accountCode: form.accountCode, cutoffDate: form.cutoffDate }),
      (resp) => { if (current === latest.current) setEditing((prev) => (prev ? { ...prev, ledgerBalance: Number(resp?.data?.ledgerBalance) } : prev)); },
      () => { if (current === latest.current) setEditing((prev) => (prev ? { ...prev, ledgerBalance: null } : prev)); });
  };

  const openNew = () => { const form = { ...EMPTY_RECON, cutoffDate: cutoff }; setEditing({ form, errors: {}, sent: false, detail: null, ledgerBalance: null }); };
  const openRow = (row) => request.GET(`${BASE_PATH}/${row.id}`, (resp) => {
    const detail = normalizeDetail(resp);
    setEditing({ form: formFromRecon(detail), errors: {}, sent: false, detail, ledgerBalance: Number(detail.ledgerBalance) });
  }, () => { });

  const changeField = (name, value) => setEditing((prev) => {
    const form = { ...prev.form, [name]: value };
    const next = { ...prev, form, errors: prev.sent ? validateRecon(form) : prev.errors };
    if (!prev.detail && (name === 'accountCode' || name === 'cutoffDate')) setTimeout(() => fetchLedger(form), 0);
    return next;
  });
  const changeItem = (index, name, value) => setEditing((prev) => {
    const items = prev.form.items.map((it, i) => (i === index ? { ...it, [name]: value } : it));
    const form = { ...prev.form, items };
    return { ...prev, form, errors: prev.sent ? validateRecon(form) : prev.errors };
  });
  const addItem = () => setEditing((prev) => ({ ...prev, form: { ...prev.form, items: [...prev.form.items, { ...EMPTY_ITEM, itemDate: prev.form.cutoffDate }] } }));
  const removeItem = (index) => setEditing((prev) => ({ ...prev, form: { ...prev.form, items: prev.form.items.filter((_, i) => i !== index) } }));

  const reopenDetail = (id) => request.GET(`${BASE_PATH}/${id}`, (resp) => {
    const detail = normalizeDetail(resp);
    setEditing({ form: formFromRecon(detail), errors: {}, sent: false, detail, ledgerBalance: Number(detail.ledgerBalance) });
    load();
  }, () => { });

  const save = () => {
    const errors = validateRecon(editing.form);
    if (Object.keys(errors).length > 0) { setEditing({ ...editing, errors, sent: true }); createNotification('warning', Object.values(errors)[0], 'alert.warning.title'); return; }
    setLoading(true);
    const payload = buildPayload(editing.form);
    const done = (resp) => { setLoading(false); const id = editing.form.id || resp?.data?.id; if (id) reopenDetail(id); else { setEditing(null); load(); } };
    if (editing.form.id) request.PUT(`${BASE_PATH}/${editing.form.id}`, payload, done, () => setLoading(false));
    else request.POST(BASE_PATH, payload, done, () => setLoading(false));
  };

  const doConfirm = () => {
    const { kind } = confirm;
    const id = editing.form.id;
    setLoading(true);
    const fail = () => { setLoading(false); setConfirm(null); };
    const done = () => { setLoading(false); setConfirm(null); reopenDetail(id); };
    if (kind === 'delete') request.DELETE(`${BASE_PATH}/${id}`, () => { setLoading(false); setConfirm(null); setEditing(null); load(); }, fail);
    else request.POST(`${BASE_PATH}/${id}/${kind}`, {}, done, fail);
  };

  const exportReport = (format) => {
    const { url, params, fileName } = reportRequest(cutoff, format);
    if (format === 'pdf') { previewReport(url, params); return; }
    setLoading(true);
    request.GETPdf(url, params, fileName, () => setLoading(false), 'GET', () => setLoading(false));
  };

  return { userId, canApproveRole, canDelete, cutoff, changeCutoff, accounts, rows, editing, setEditing, openNew, openRow, changeField, changeItem, addItem, removeItem, save, confirm, setConfirm, doConfirm, exportReport, propsToModalViewPdf };
};
