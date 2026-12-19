import { useEffect, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import createNotification from '@Containers/ui/Notifications';
import { buildAccountOption } from '@Helpers/accountOptions';
import { useReportPdfPreview } from '@Hooks';
import { BASE_PATH, ACCOUNTS_PATH, EMPTY_VERSION, emptyLine, validateVersion, validateLines, buildCreatePayload, buildLinesPayload, linesFromDetail, filterResultAccounts, normalizeList, normalizeDetail, comparisonRequest, comparisonExportRequest } from './budgetPlanningRules';

// Presupuesto por versiones (SPEC v2-211-sr): lista por año, captura de líneas, flujo enviar / oficializar / reabrir y comparación contra lo real.
export const useBudgetPlanning = ({ setLoading }) => {
  const canOfficial = !!getPrivilegeData('99.03.011')?.active;
  const canDelete = !!getPrivilegeData('03.02.014')?.fnDelete;
  const canCompare = !!getPrivilegeData('03.03.013')?.active;
  const canConfigVariance = !!getPrivilegeData('03.02.014')?.fnUpdate;
  // Adjuntos (Drive) de la versión: subir con fn_update y eliminar con fn_delete de la pantalla (el back valida igual).
  const screen = getPrivilegeData('03.02.014');
  const attachAccess = { canUpload: !!screen?.fnUpdate, canDelete: !!screen?.fnDelete };
  const [year, setYear] = useState(new Date().getFullYear() + 1);
  const [accounts, setAccounts] = useState([]);
  const [rows, setRows] = useState([]);
  const [creating, setCreating] = useState(null); // { form, errors, sent }
  const [editing, setEditing] = useState(null); // { detail, lines, error }
  const [confirm, setConfirm] = useState(null); // { kind }
  const [comparison, setComparison] = useState(null); // { versionId, month, data }
  const [variance, setVariance] = useState(null); // { versionId }: justificación de variaciones (SPEC v2-214-sr)

  const load = (value = year) => {
    if (!value) return;
    request.GET(buildUrl(BASE_PATH, { year: value }), (resp) => setRows(normalizeList(resp)), () => { });
  };
  useEffect(() => {
    request.GET(ACCOUNTS_PATH, (resp) => setAccounts(filterResultAccounts(resp.data || []).map((item) => buildAccountOption(item))), () => { });
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeYear = (value) => { setYear(value); load(value); };

  const openDetail = (id) => request.GET(`${BASE_PATH}/${id}`, (resp) => {
    const detail = normalizeDetail(resp);
    setEditing({ detail, lines: linesFromDetail(detail), error: null });
  }, () => { });

  // Alta de versión
  const openNew = () => setCreating({ form: { ...EMPTY_VERSION, year }, errors: {}, sent: false });
  const changeNew = (name, value) => setCreating((prev) => {
    const form = { ...prev.form, [name]: value };
    return { ...prev, form, errors: prev.sent ? validateVersion(form) : prev.errors };
  });
  const saveNew = () => {
    const errors = validateVersion(creating.form);
    if (Object.keys(errors).length > 0) { setCreating({ ...creating, errors, sent: true }); createNotification('warning', Object.values(errors)[0], 'alert.warning.title'); return; }
    setLoading(true);
    request.POST(BASE_PATH, buildCreatePayload(creating.form), (resp) => {
      setLoading(false);
      const created = creating.form;
      setCreating(null);
      if (Number(created.year) !== Number(year)) { setYear(created.year); load(created.year); } else load();
      if (resp?.data?.id) openDetail(resp.data.id);
    }, () => setLoading(false));
  };

  // Captura de líneas
  const changeLine = (index, name, value) => setEditing((prev) => ({ ...prev, error: null, lines: prev.lines.map((l, i) => (i === index ? { ...l, [name]: value } : l)) }));
  const addLine = () => setEditing((prev) => ({ ...prev, lines: [...prev.lines, emptyLine()] }));
  const removeLine = (index) => setEditing((prev) => ({ ...prev, lines: prev.lines.filter((_, i) => i !== index) }));
  const saveLines = (after) => {
    const error = validateLines(editing.lines);
    if (error) { setEditing({ ...editing, error }); createNotification('warning', error, 'alert.warning.title'); return; }
    setLoading(true);
    request.PUT(`${BASE_PATH}/${editing.detail.id}/lines`, buildLinesPayload(editing.lines), () => {
      setLoading(false);
      if (after) after(); else { openDetail(editing.detail.id); load(); }
    }, () => setLoading(false));
  };

  const doConfirm = () => {
    const { kind } = confirm;
    const id = editing.detail.id;
    setLoading(true);
    const fail = () => { setLoading(false); setConfirm(null); };
    const done = () => { setLoading(false); setConfirm(null); openDetail(id); load(); };
    if (kind === 'delete') request.DELETE(`${BASE_PATH}/${id}`, () => { setLoading(false); setConfirm(null); setEditing(null); load(); }, fail);
    else if (kind === 'submit') saveLines(() => request.POST(`${BASE_PATH}/${id}/submit`, {}, done, fail));
    else request.POST(`${BASE_PATH}/${id}/${kind}`, {}, done, fail);
  };

  // Comparación presupuesto vs real
  const runComparison = (versionId, month) => {
    const { url, params } = comparisonRequest(year, versionId, month);
    setLoading(true);
    request.GET(buildUrl(url, params), (resp) => { setLoading(false); setComparison({ versionId, month, data: resp?.data || null }); }, () => setLoading(false));
  };
  // PDF con vista previa (visor) y Excel con descarga directa: ambos de la misma comparación, en memoria.
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setLoading, errorId: 'page.budgetPlanning.msg.reportError' });
  const printComparison = () => {
    const { url, params } = comparisonExportRequest('pdf', year, comparison.versionId, comparison.month);
    previewReport(url, params, 'GET');
  };
  const exportComparison = () => {
    const { url, params } = comparisonExportRequest('xlsx', year, comparison.versionId, comparison.month);
    setLoading(true);
    request.GETPdf(url, params, 'PresupuestoVsReal.xlsx', (err) => { setLoading(false); notifyError(err, 'page.budgetPlanning.msg.reportError'); }, 'GET', () => setLoading(false));
  };
  const openComparison = (row) => runComparison(row.id, new Date().getMonth() + 1);

  return { canConfigVariance, variance, setVariance, canOfficial, canDelete, canCompare, attachAccess, year, changeYear, accounts, rows, creating, setCreating, openNew, changeNew, saveNew, editing, setEditing, openDetail, changeLine, addLine, removeLine, saveLines, confirm, setConfirm, doConfirm, comparison, setComparison, runComparison, openComparison, printComparison, exportComparison, propsToModalViewPdf };
};
