import { useEffect, useRef, useState } from 'react';
import { request, buildUrl } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import createNotification from '@Containers/ui/Notifications';
import { formatAccountCode } from '@Helpers/accountFormat';
import { useCostCenterSettings } from '@Components/costCenter/useCostCenterSettings';
import { BASE_PATH, EMPTY_DRIVER, EMPTY_RULE, buildRulePayload, formFromRule, invalidValues, lastClosedMonth, normalizeList, normalizePreview, normalizeRun, pendingItems, toggleTarget, validateDriver, validatePeriod, validateRule } from './allocationRules';

// Distribución de Gastos (SPEC v2-221-sr): reglas, bases capturadas y generación mensual (vista previa, contabilizar, anular y Excel).
export const useAllocations = ({ setLoading }) => {
  const canDelete = !!getPrivilegeData('03.02.016')?.fnDelete;
  const { dimensions } = useCostCenterSettings();
  const [tab, setTab] = useState('rules');
  const [accounts, setAccounts] = useState([]);
  const [accountFormat, setAccountFormat] = useState('');
  const [rules, setRules] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [editing, setEditing] = useState(null); // { form, errors, sent }
  const [editingDriver, setEditingDriver] = useState(null);
  const [values, setValues] = useState(null); // { driver, period, rows }
  const [confirm, setConfirm] = useState(null); // { type, row }
  const [period, setPeriod] = useState(lastClosedMonth());
  const [periodError, setPeriodError] = useState('');
  const [preview, setPreview] = useState([]);
  const [runs, setRuns] = useState([]);
  const [result, setResult] = useState(null);
  const latest = useRef(0);

  const loadCatalogs = () => {
    request.GET(`${BASE_PATH}/rules`, (resp) => setRules(normalizeList(resp)), () => { });
    request.GET(`${BASE_PATH}/drivers`, (resp) => setDrivers(normalizeList(resp)), () => { });
  };
  const loadMonth = (value = period) => {
    const error = validatePeriod(value);
    setPeriodError(error);
    const current = latest.current + 1;
    latest.current = current;
    if (error) { setPreview([]); setRuns([]); return; }
    request.GET(buildUrl(`${BASE_PATH}/preview`, { period: value }), (resp) => { if (current === latest.current) setPreview(normalizePreview(resp)); }, () => { });
    request.GET(buildUrl(`${BASE_PATH}/runs`, { period: value }), (resp) => { if (current === latest.current) setRuns(normalizeList(resp)); }, () => { });
  };

  useEffect(() => {
    request.GET('accounting/settings/accountants/format', (resp) => setAccountFormat(resp.data?.format || ''), () => { });
    request.GET(`${BASE_PATH}/accounts`, (resp) => setAccounts(normalizeList(resp)), () => { });
    loadCatalogs();
    loadMonth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const accountLabel = (code) => {
    const found = accounts.find((a) => a.cta === code);
    return `${formatAccountCode(code, accountFormat)}${found ? ` - ${found.name}` : ''}`;
  };
  const accountOptions = accounts.map((a) => ({ value: a.cta, label: accountLabel(a.cta) }));
  const dimensionOf = (id) => dimensions.find((d) => String(d.id) === String(id));
  const centersOf = (id) => dimensionOf(id)?.centers || [];

  const changeTab = (value) => { setTab(value); if (value === 'process') loadMonth(); };
  const changePeriod = (value) => { setPeriod(value); setResult(null); loadMonth(value); };

  // ---------- Reglas ----------
  const openRule = (rule) => setEditing({ form: rule ? formFromRule(rule) : { ...EMPTY_RULE }, errors: {}, sent: false });
  const updateForm = (changes) => setEditing((prev) => {
    const form = { ...prev.form, ...changes };
    return { ...prev, form, errors: prev.sent ? validateRule(form) : prev.errors };
  });
  const changeField = (name, value) => {
    const clean = value === '0' && ['dimensionId', 'driverId', 'sourceCenterId'].includes(name) ? '' : value;
    // Cambiar de dimensión invalida los centros y la base elegidos.
    updateForm({ [name]: clean, ...(name === 'dimensionId' ? { sourceCenterId: '', targets: [], driverId: '' } : {}), ...(name === 'sourceCenterId' ? { targets: editing.form.targets.filter((t) => String(t.centerId) !== clean) } : {}) });
  };
  const addAccount = (cta) => { if (cta && cta !== '0' && !editing.form.accounts.includes(cta)) updateForm({ accounts: [...editing.form.accounts, cta] }); };
  const removeAccount = (cta) => updateForm({ accounts: editing.form.accounts.filter((c) => c !== cta) });
  const flipTarget = (centerId) => updateForm({ targets: toggleTarget(editing.form.targets, centerId) });
  const setPercent = (centerId, percent) => updateForm({ targets: editing.form.targets.map((t) => (t.centerId === centerId ? { ...t, percent } : t)) });

  const saveRule = () => {
    const errors = validateRule(editing.form);
    if (Object.keys(errors).length > 0) { setEditing({ ...editing, errors, sent: true }); createNotification('warning', Object.values(errors)[0], 'alert.warning.title'); return; }
    setLoading(true);
    const done = () => { setLoading(false); setEditing(null); loadCatalogs(); loadMonth(); };
    const payload = buildRulePayload(editing.form);
    if (editing.form.id) request.PUT(`${BASE_PATH}/rules/${editing.form.id}`, payload, done, () => setLoading(false));
    else request.POST(`${BASE_PATH}/rules`, payload, done, () => setLoading(false));
  };

  // ---------- Bases capturadas ----------
  const openDriver = (driver) => setEditingDriver({ form: driver ? { id: driver.id, name: driver.name, unit: driver.unit, dimensionId: String(driver.dimensionId) } : { ...EMPTY_DRIVER }, errors: {} });
  const changeDriver = (name, value) => setEditingDriver((prev) => ({ ...prev, form: { ...prev.form, [name]: value === '0' && name === 'dimensionId' ? '' : value } }));
  const saveDriver = () => {
    const errors = validateDriver(editingDriver.form);
    if (Object.keys(errors).length > 0) { setEditingDriver({ ...editingDriver, errors }); createNotification('warning', Object.values(errors)[0], 'alert.warning.title'); return; }
    const { id, name, unit, dimensionId } = editingDriver.form;
    const payload = { name: name.trim(), unit: unit.trim(), dimensionId: Number(dimensionId) };
    setLoading(true);
    const done = () => { setLoading(false); setEditingDriver(null); loadCatalogs(); };
    if (id) request.PUT(`${BASE_PATH}/drivers/${id}`, payload, done, () => setLoading(false));
    else request.POST(`${BASE_PATH}/drivers`, payload, done, () => setLoading(false));
  };
  const openValues = (driver, month = lastClosedMonth()) => {
    setValues({ driver, period: month, rows: [] });
    if (!month) return;
    request.GET(buildUrl(`${BASE_PATH}/drivers/${driver.id}/values`, { period: month }), (resp) => setValues((prev) => (prev && prev.period === month ? { ...prev, rows: (resp.data?.centers || []).map((c) => ({ ...c, value: String(c.value) })) } : prev)), () => { });
  };
  const setValue = (centerId, value) => setValues((prev) => ({ ...prev, rows: prev.rows.map((r) => (r.centerId === centerId ? { ...r, value } : r)) }));
  const saveValues = () => {
    if (invalidValues(values.rows)) { createNotification('warning', 'page.allocations.error.value', 'alert.warning.title'); return; }
    setLoading(true);
    request.PUT(`${BASE_PATH}/drivers/${values.driver.id}/values`, { period: values.period, values: values.rows.map((r) => ({ centerId: r.centerId, value: r.value === '' ? '0' : r.value })) },
      () => { setLoading(false); setValues(null); loadMonth(); }, () => setLoading(false));
  };

  // ---------- Confirmaciones: anular regla, quitar base, contabilizar mes y anular corrida ----------
  const accept = () => {
    const { type, row } = confirm;
    setConfirm(null);
    const fail = () => setLoading(false);
    const done = () => { setLoading(false); setResult(null); loadCatalogs(); loadMonth(); };
    if (type === 'run') {
      const error = validatePeriod(period);
      if (error) { setPeriodError(error); return; }
      setLoading(true);
      request.POST(`${BASE_PATH}/run`, { period }, (resp) => { setLoading(false); setResult(normalizeRun(resp)); loadMonth(); }, fail);
      return;
    }
    setLoading(true);
    const path = { rule: `rules/${row.id}`, driver: `drivers/${row.id}`, void: `runs/${row.runId}` }[type];
    request.DELETE(`${BASE_PATH}/${path}`, done, fail);
  };

  const exportExcel = () => {
    setLoading(true);
    request.GETPdf(`${BASE_PATH}/exportXLSX`, { period }, `Prorrateo_${period}.xlsx`, () => setLoading(false), 'GET', () => setLoading(false));
  };

  return {
    canDelete, tab, changeTab, dimensions, dimensionOf, centersOf, accountOptions, accountLabel, rules, drivers,
    editing, setEditing, openRule, changeField, updateForm, addAccount, removeAccount, flipTarget, setPercent, saveRule,
    editingDriver, setEditingDriver, openDriver, changeDriver, saveDriver, values, setValues, openValues, setValue, saveValues,
    confirm, setConfirm, accept, period, changePeriod, periodError, preview, runs, result, pendingCount: pendingItems(preview).length, exportExcel
  };
};
