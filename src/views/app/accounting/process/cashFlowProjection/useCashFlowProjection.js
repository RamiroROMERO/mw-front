import { useEffect, useRef, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import { useReportPdfPreview } from '@Hooks';
import { BASE_PATH, EMPTY_ADJUSTMENT, normalizeProjection, normalizeRows, normalizeList, validateAdjustment, buildAdjustmentPayload, weekParam, isDate } from './cashFlowProjectionRules';

const pad = (n) => String(n).padStart(2, '0');
const todayLocal = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

// Flujo de Caja Proyectado (SPEC v2-210-sr): proyección de 13 semanas, documentos de cada celda, ajustes manuales y proyectado contra real.
export const useCashFlowProjection = ({ setLoading }) => {
  const canAdjust = !!getPrivilegeData('99.03.010')?.active;
  const [tab, setTab] = useState('projection');
  const [date, setDate] = useState(todayLocal());
  const [dateError, setDateError] = useState('');
  const [accountFormat, setAccountFormat] = useState(''); // formato del catálogo de cuentas (cont_ctas_set)
  const [projection, setProjection] = useState(normalizeProjection(null));
  const [adjustments, setAdjustments] = useState([]);
  const [comparison, setComparison] = useState([]);
  const [documents, setDocuments] = useState(null); // { source, column, rows }
  const [editing, setEditing] = useState(null); // { form, errors, sent }
  const [confirmDelete, setConfirmDelete] = useState(null);
  const latest = useRef(0);
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setLoading, errorId: 'page.cashFlowProjection.msg.exportError' });

  const load = (value = date) => {
    if (!isDate(value)) { setDateError('page.cashFlowProjection.error.date'); return; }
    setDateError('');
    const current = latest.current + 1;
    latest.current = current;
    setLoading(true);
    request.GET(buildUrl(BASE_PATH, { date: value }), (resp) => { if (current === latest.current) { setProjection(normalizeProjection(resp)); setLoading(false); } }, () => setLoading(false));
    request.GET(buildUrl(`${BASE_PATH}/adjustments`, { date: value }), (resp) => { if (current === latest.current) setAdjustments(normalizeList(resp)); }, () => { });
    request.GET(buildUrl(`${BASE_PATH}/comparison`, { date: value }), (resp) => { if (current === latest.current) setComparison(normalizeRows(resp)); }, () => { });
  };

  useEffect(() => {
    request.GET('accounting/settings/accountants/format', (resp) => setAccountFormat(resp.data?.format || ''), () => { });
    load(date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openDocuments = (source, column) => {
    setLoading(true);
    request.GET(buildUrl(`${BASE_PATH}/documents`, { date: projection.date || date, source, week: weekParam(column) }), (resp) => {
      setLoading(false);
      setDocuments({ source, column, rows: normalizeRows(resp) });
    }, () => setLoading(false));
  };

  const openNew = (weekStart = '') => setEditing({ form: { ...EMPTY_ADJUSTMENT, weekStart }, errors: {}, sent: false });
  const openEdit = (row) => setEditing({ form: { id: row.id, weekStart: String(row.weekStart).slice(0, 10), direction: row.direction, amount: String(row.amount), description: row.description }, errors: {}, sent: false });
  const changeField = (name, value) => setEditing((prev) => {
    const form = { ...prev.form, [name]: value };
    return { ...prev, form, errors: prev.sent ? validateAdjustment(form) : prev.errors };
  });
  const saveAdjustment = () => {
    const errors = validateAdjustment(editing.form);
    if (Object.keys(errors).length) { setEditing({ ...editing, errors, sent: true }); return; }
    const payload = buildAdjustmentPayload(editing.form);
    const done = () => { setLoading(false); setEditing(null); load(); };
    setLoading(true);
    if (editing.form.id) request.PUT(`${BASE_PATH}/adjustments/${editing.form.id}`, payload, done, () => setLoading(false));
    else request.POST(`${BASE_PATH}/adjustments`, payload, done, () => setLoading(false));
  };
  const deleteAdjustment = () => {
    const row = confirmDelete;
    setLoading(true);
    request.DELETE(`${BASE_PATH}/adjustments/${row.id}`, () => { setLoading(false); setConfirmDelete(null); load(); }, () => { setLoading(false); setConfirmDelete(null); });
  };
  const takeSnapshot = () => {
    setLoading(true);
    request.POST(`${BASE_PATH}/snapshot`, { date: projection.date || date }, () => { setLoading(false); load(); }, () => setLoading(false));
  };

  const exportReport = (format) => {
    const params = { date: projection.date || date, format };
    if (format === 'pdf') { previewReport(`${BASE_PATH}/export`, params); return; }
    setLoading(true);
    request.GETPdf(`${BASE_PATH}/export`, params, 'Flujo de Caja Proyectado.xlsx', (err) => { setLoading(false); notifyError(err, 'page.cashFlowProjection.msg.exportError'); }, 'GET', () => setLoading(false));
  };

  return { accountFormat, tab, setTab, date, setDate, dateError, projection, adjustments, comparison, load, documents, setDocuments, openDocuments, editing, setEditing, openNew, openEdit, changeField, saveAdjustment, confirmDelete, setConfirmDelete, deleteAdjustment, takeSnapshot, exportReport, canAdjust, propsToModalViewPdf };
};
