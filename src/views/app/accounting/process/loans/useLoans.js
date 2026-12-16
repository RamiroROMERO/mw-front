import { useEffect, useRef, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import createNotification from '@Containers/ui/Notifications';
import { useReportPdfPreview } from '@Hooks';
import { buildAccountOption } from '@Helpers/accountOptions';
import { BASE_PATH, ACCOUNTS_PATH, EMPTY_LOAN, validateLoan, buildLoanPayload, formFromLoan, isLocked, validatePeriod, lastClosedMonth, normalizeList, normalizeDetail, normalizeSchedule, normalizePreview, normalizeRun, normalizeReport, reportRequest } from './loanRules';

// Préstamos bancarios (SPEC v2-202-sr): catálogo de préstamos con su tabla de amortización, el proceso mensual (cuotas y reclasificación corto/largo plazo) y el reporte.
export const useLoans = ({ setLoading }) => {
  const canDelete = !!getPrivilegeData('03.02.010')?.fnDelete;
  const [tab, setTab] = useState('loans');
  const [accounts, setAccounts] = useState([]);
  const [loans, setLoans] = useState([]);
  const [editing, setEditing] = useState(null); // { form, errors, sent, locked, schedule }
  const [detail, setDetail] = useState(null);
  const [confirm, setConfirm] = useState(null); // { kind: 'cancel'|'disburse', row }
  const [confirmRun, setConfirmRun] = useState(false);
  const [period, setPeriod] = useState(lastClosedMonth());
  const [periodError, setPeriodError] = useState('');
  const [preview, setPreview] = useState([]);
  const [result, setResult] = useState(null);
  const [voiding, setVoiding] = useState(null);
  const [report, setReport] = useState([]);
  const latest = useRef(0);
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setLoading, errorId: 'page.loans.msg.reportError' });

  const loadLoans = () => request.GET(BASE_PATH, (resp) => setLoans(normalizeList(resp)), () => { });
  const loadMonth = (value = period) => {
    const error = validatePeriod(value);
    setPeriodError(error);
    if (error) { setPreview([]); setReport([]); return; }
    const current = latest.current + 1;
    latest.current = current;
    request.GET(buildUrl(`${BASE_PATH}/preview`, { period: value }), (resp) => { if (current === latest.current) setPreview(normalizePreview(resp)); }, () => { });
    request.GET(buildUrl(`${BASE_PATH}/report`, { period: value, format: 'json' }), (resp) => { if (current === latest.current) setReport(normalizeReport(resp)); }, () => { });
  };
  const refresh = () => { loadLoans(); loadMonth(); };

  useEffect(() => {
    request.GET(ACCOUNTS_PATH, (resp) => setAccounts((resp.data || []).map((item) => buildAccountOption(item))), () => { });
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changePeriod = (value) => { setPeriod(value); setResult(null); loadMonth(value); };

  const loadSchedule = (form) => {
    request.POST(`${BASE_PATH}/preview-schedule`, buildLoanPayload(form), (resp) => setEditing((prev) => (prev ? { ...prev, schedule: normalizeSchedule(resp) } : prev)), (err) => notifyError(err, 'msg.save.record.error'), false);
  };
  const openNew = () => setEditing({ form: { ...EMPTY_LOAN }, errors: {}, sent: false, locked: false, schedule: [] });
  const openEdit = (row) => setEditing({ form: formFromLoan(row), errors: {}, sent: false, locked: isLocked(row), schedule: [] });
  const changeField = (name, value) => setEditing((prev) => {
    const form = { ...prev.form, [name]: value === '0' && /Cta$/.test(name) ? '' : value };
    return { ...prev, form, errors: prev.sent ? validateLoan(form) : prev.errors };
  });
  const previewSchedule = () => {
    const errors = validateLoan(editing.form);
    if (Object.keys(errors).length > 0) { setEditing({ ...editing, errors, sent: true }); createNotification('warning', Object.values(errors)[0], 'alert.warning.title'); return; }
    loadSchedule(editing.form);
  };
  const save = () => {
    const errors = validateLoan(editing.form);
    if (Object.keys(errors).length > 0) { setEditing({ ...editing, errors, sent: true }); createNotification('warning', Object.values(errors)[0], 'alert.warning.title'); return; }
    setLoading(true);
    const done = () => { setLoading(false); setEditing(null); refresh(); };
    const payload = buildLoanPayload(editing.form);
    if (editing.form.id) request.PUT(`${BASE_PATH}/${editing.form.id}`, payload, done, () => setLoading(false));
    else request.POST(BASE_PATH, payload, done, () => setLoading(false));
  };

  const openDetail = (row) => request.GET(`${BASE_PATH}/${row.id}`, (resp) => setDetail(normalizeDetail(resp)), () => { });

  const doConfirm = () => {
    const { kind, row } = confirm;
    setLoading(true);
    const done = () => { setLoading(false); setConfirm(null); refresh(); };
    const fail = () => { setLoading(false); setConfirm(null); };
    if (kind === 'cancel') request.DELETE(`${BASE_PATH}/${row.id}`, done, fail);
    else request.POST(`${BASE_PATH}/${row.id}/disburse`, {}, done, fail);
  };

  const runMonth = () => {
    const error = validatePeriod(period);
    if (error) { setPeriodError(error); return; }
    setLoading(true);
    request.POST(`${BASE_PATH}/run`, { period }, (resp) => { setLoading(false); setResult(normalizeRun(resp)); refresh(); }, () => setLoading(false));
  };
  const voidRun = () => {
    setLoading(true);
    request.DELETE(`${BASE_PATH}/runs/${voiding.runId}`, () => { setLoading(false); setVoiding(null); setResult(null); setDetail(null); refresh(); }, () => { setLoading(false); setVoiding(null); });
  };

  const exportReport = (format) => {
    const { url, params, fileName } = reportRequest(period, format);
    if (format === 'pdf') { previewReport(url, params); return; }
    setLoading(true);
    request.GETPdf(url, params, fileName, () => setLoading(false), 'GET', () => setLoading(false));
  };

  const pendingCount = preview.length;
  return { tab, setTab, accounts, loans, editing, setEditing, openNew, openEdit, changeField, previewSchedule, save, detail, setDetail, openDetail, confirm, setConfirm, doConfirm, canDelete, confirmRun, setConfirmRun, period, changePeriod, periodError, preview, pendingCount, result, runMonth, voiding, setVoiding, voidRun, report, exportReport, propsToModalViewPdf };
};
