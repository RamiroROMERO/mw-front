import { useEffect, useRef, useState } from 'react';
import { request, buildUrl } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import createNotification from '@Containers/ui/Notifications';
import { buildAccountOption } from '@Helpers/accountOptions';
import { formatAccountCode } from '@Helpers/accountFormat';
import { BASE_PATH, ACCOUNTS_PATH, EMPTY_DEFERRED, EMPTY_PROVISION, validateDeferred, validateProvision, buildDeferredPayload, buildProvisionPayload, formFromDeferred, formFromProvision, isLocked, validatePeriod, lastClosedMonth, normalizeList, normalizePreview, normalizeRun, runVoidKind } from './deferralRules';

// Diferidos y Provisiones (SPEC v2-201-sr): catálogos de diferidos y provisiones, y el proceso mensual (vista previa, generar y anular).
export const useDeferrals = ({ setLoading }) => {
  const canDelete = !!getPrivilegeData('03.02.009')?.fnDelete;
  const [tab, setTab] = useState('deferred');
  const [accounts, setAccounts] = useState([]);
  const [accountFormat, setAccountFormat] = useState('');
  const [accountNames, setAccountNames] = useState({});
  const [deferred, setDeferred] = useState([]);
  const [provisions, setProvisions] = useState([]);
  const [editing, setEditing] = useState(null); // { kind, form, errors, sent }
  const [confirm, setConfirm] = useState(null);
  const [confirmRun, setConfirmRun] = useState(false); // { kind, row }
  const [period, setPeriod] = useState(lastClosedMonth());
  const [periodError, setPeriodError] = useState('');
  const [preview, setPreview] = useState([]);
  const [runs, setRuns] = useState([]);
  const [result, setResult] = useState(null);
  const [voiding, setVoiding] = useState(null);
  const latest = useRef(0);

  const loadLists = () => {
    request.GET(`${BASE_PATH}/deferred`, (resp) => setDeferred(normalizeList(resp)), () => { });
    request.GET(`${BASE_PATH}/provisions`, (resp) => setProvisions(normalizeList(resp)), () => { });
  };
  const loadMonth = (value = period) => {
    const error = validatePeriod(value);
    setPeriodError(error);
    if (error) { setPreview([]); setRuns([]); return; }
    const current = latest.current + 1;
    latest.current = current;
    request.GET(buildUrl(`${BASE_PATH}/preview`, { period: value }), (resp) => { if (current === latest.current) setPreview(normalizePreview(resp)); }, () => { });
    request.GET(buildUrl(`${BASE_PATH}/runs`, { period: value }), (resp) => { if (current === latest.current) setRuns(normalizeList(resp)); }, () => { });
  };

  useEffect(() => {
    request.GET('accounting/settings/accountants/format', (resp) => setAccountFormat(resp.data?.format || ''), () => { });
    request.GET(ACCOUNTS_PATH, (resp) => {
      const items = resp.data || [];
      setAccounts(items.map((item) => buildAccountOption(item)));
      setAccountNames(Object.fromEntries(items.map((item) => [item.cta, item.nombre])));
    }, () => { });
    loadLists();
    loadMonth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changePeriod = (value) => { setPeriod(value); setResult(null); loadMonth(value); };

  const openNew = (kind) => setEditing({ kind, form: kind === 'deferred' ? { ...EMPTY_DEFERRED } : { ...EMPTY_PROVISION }, errors: {}, sent: false });
  const openEdit = (kind, row) => setEditing({ kind, form: kind === 'deferred' ? formFromDeferred(row) : formFromProvision(row), errors: {}, sent: false, locked: isLocked(row) });
  const validate = (kind, form) => (kind === 'deferred' ? validateDeferred(form) : validateProvision(form));
  const changeField = (name, value) => setEditing((prev) => {
    const form = { ...prev.form, [name]: value === '0' && /Cta$/.test(name) ? '' : value };
    return { ...prev, form, errors: prev.sent ? validate(prev.kind, form) : prev.errors };
  });
  const save = () => {
    // Con corridas contabilizadas solo cambian nombre y descripción: no se revalidan los demás campos.
    const errors = editing.locked ? {} : validate(editing.kind, editing.form);
    if (Object.keys(errors).length > 0) { setEditing({ ...editing, errors, sent: true }); createNotification('warning', Object.values(errors)[0], 'alert.warning.title'); return; }
    const isNew = !editing.form.id;
    const path = `${BASE_PATH}/${editing.kind === 'deferred' ? 'deferred' : 'provisions'}`;
    const payload = editing.kind === 'deferred' ? buildDeferredPayload(editing.form, editing.locked) : buildProvisionPayload(editing.form, editing.locked);
    setLoading(true);
    const done = () => { setLoading(false); setEditing(null); loadLists(); loadMonth(); };
    if (isNew) request.POST(path, payload, done, () => setLoading(false));
    else request.PUT(`${path}/${editing.form.id}`, payload, done, () => setLoading(false));
  };

  const cancelElement = () => {
    const { kind, row } = confirm;
    setLoading(true);
    request.DELETE(`${BASE_PATH}/${kind === 'deferred' ? 'deferred' : 'provisions'}/${row.id}`, () => { setLoading(false); setConfirm(null); loadLists(); loadMonth(); }, () => { setLoading(false); setConfirm(null); });
  };

  const runMonth = () => {
    const error = validatePeriod(period);
    if (error) { setPeriodError(error); return; }
    setLoading(true);
    request.POST(`${BASE_PATH}/run`, { period }, (resp) => { setLoading(false); setResult(normalizeRun(resp)); loadLists(); loadMonth(); }, () => setLoading(false));
  };

  const voidRun = () => {
    setLoading(true);
    request.DELETE(`${BASE_PATH}/runs/${runVoidKind(voiding.kind)}/${voiding.runId}`, () => { setLoading(false); setVoiding(null); setResult(null); loadLists(); loadMonth(); }, () => { setLoading(false); setVoiding(null); });
  };

  const pendingCount = preview.filter((item) => item.state === 'PENDING' || item.state === 'FAILED').length;

  const accountOptions = accounts.map((option) => ({ ...option, label: `${option.blocked ? '🔒 ' : ''}${formatAccountCode(option.value, accountFormat)} - ${accountNames[option.value] || ''}` }));

  return { accountFormat, accountNames, accountOptions, confirmRun, setConfirmRun, tab, setTab, accounts, deferred, provisions, editing, setEditing, openNew, openEdit, changeField, save, confirm, setConfirm, cancelElement, canDelete, period, changePeriod, periodError, preview, runs, pendingCount, result, runMonth, voiding, setVoiding, voidRun };
};
