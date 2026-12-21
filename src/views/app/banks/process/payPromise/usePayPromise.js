import { useEffect, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import { usePdfPreview } from '@Hooks';
import createNotification from '@Containers/ui/Notifications';
import {
  BASE_PATH, EMPTY_HEADER, PRIVILEGE, REQUEST_PRIVILEGE, REQUEST_TYPES, SIGN_PRIVILEGE, actionsFor, buildGeneratePayload, buildPayload, groupSelection, pendingProviders, selectionFromLines,
  selectionTotal, todayText, toggleSelection, validateGenerate, validateHeader, validateSign, validateVoid
} from './payPromiseRules';

const flag = (code) => Boolean(getPrivilegeData(code)?.active ?? getPrivilegeData(code));

// Promesa de Pago (SPEC v2-217-sr): lista, armado (facturas de CxP con saldo), firma, anulación y generación de Solicitudes de Pago.
export const usePayPromise = ({ setLoading }) => {
  const screen = getPrivilegeData(PRIVILEGE) || {};
  const canSign = flag(SIGN_PRIVILEGE);
  const canRequest = Boolean(getPrivilegeData(REQUEST_PRIVILEGE)?.fnCreate);
  const { previewPdf, propsToModalViewPdf } = usePdfPreview({ setLoading, title: 'page.payPromise.print.title' });

  const [view, setView] = useState('list');
  const [rows, setRows] = useState([]);
  const [stateFilter, setStateFilter] = useState('');
  const [promise, setPromise] = useState(null); // lo guardado: encabezado, líneas, proveedores, historial
  const [header, setHeader] = useState(EMPTY_HEADER());
  const [selected, setSelected] = useState({});
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [payables, setPayables] = useState({ rows: [], truncated: false });
  const [providers, setProviders] = useState([]);
  const [filters, setFilters] = useState({ providerId: '', dueTo: '', search: '' });
  const [signing, setSigning] = useState(null);
  const [voiding, setVoiding] = useState(null);
  const [generating, setGenerating] = useState(null); // { form, providers, errors, sent, result }
  const [confirmRemove, setConfirmRemove] = useState(false);

  const fail = (err) => notifyError(err, 'msg.save.record.error');
  const actions = actionsFor(promise || { id: 0, state: 'DRAFT' }, { canSign, canRequest });
  const editable = actions.edit;

  const loadList = (state = stateFilter) => request.GET(buildUrl(BASE_PATH, { state: state || undefined }), (resp) => setRows(resp?.data || []), () => {});
  const loadPayables = (promiseId, f = filters) => {
    request.GET(buildUrl(`${BASE_PATH}/payables`, { providerId: f.providerId || undefined, dueTo: f.dueTo || undefined, search: f.search || undefined, promiseId: promiseId || undefined }),
      (resp) => setPayables(resp?.data || { rows: [], truncated: false }), () => {});
  };

  useEffect(() => {
    loadList();
    request.GET(buildUrl('inventory/process/providers/getSL', { status: 1 }), (resp) => setProviders((resp?.data || []).map((p) => ({ value: p.id, label: p.name }))), () => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeStateFilter = (value) => { setStateFilter(value); loadList(value); };

  const resetEditor = (data) => {
    setPromise(data);
    setHeader(data ? { id: data.id, date: String(data.date).slice(0, 10), title: data.title || '', notes: data.notes || '' } : EMPTY_HEADER());
    setErrors({});
    setSent(false);
  };

  const openNew = () => {
    resetEditor(null);
    setSelected({});
    setFilters({ providerId: '', dueTo: '', search: '' });
    setView('edit');
    loadPayables(0, { providerId: '', dueTo: '', search: '' });
  };

  const openPromise = (id) => {
    request.GET(`${BASE_PATH}/${id}`, (resp) => {
      const data = resp?.data;
      resetEditor(data);
      setSelected(selectionFromLines(data.lines, []));
      setView('edit');
      if (data.state === 'DRAFT') {
        request.GET(buildUrl(`${BASE_PATH}/payables`, { promiseId: data.id }), (res) => {
          const list = res?.data || { rows: [], truncated: false };
          setPayables(list);
          setSelected(selectionFromLines(data.lines, list.rows));
        }, () => {});
      } else {
        setPayables({ rows: [], truncated: false });
      }
    }, fail);
  };

  const refresh = (id) => { loadList(); openPromise(id); };
  const backToList = () => { setView('list'); setPromise(null); loadList(); };

  const changeHeader = (name, value) => {
    const next = { ...header, [name]: value };
    setHeader(next);
    if (sent) setErrors(validateHeader(next, selected));
  };

  const changeFilters = (name, value) => setFilters((prev) => ({ ...prev, [name]: value }));
  const search = () => loadPayables(promise?.id || 0, filters);

  const toggle = (row) => {
    const next = toggleSelection(selected, row);
    setSelected(next);
    if (sent) setErrors(validateHeader(header, next));
  };
  const changeAmount = (cxpId, value) => {
    const next = { ...selected, [cxpId]: { ...selected[cxpId], amount: value } };
    setSelected(next);
    if (sent) setErrors(validateHeader(header, next));
  };
  const removeSelected = (cxpId) => {
    const next = { ...selected };
    delete next[cxpId];
    setSelected(next);
    if (sent) setErrors(validateHeader(header, next));
  };

  const save = () => {
    const found = validateHeader(header, selected);
    if (Object.keys(found).length) { setErrors(found); setSent(true); return; }
    const payload = buildPayload(header, selected);
    const done = (resp) => {
      createNotification('success', 'page.payPromise.msg.saved', 'alert.success.title');
      refresh(promise?.id || resp?.data?.id);
    };
    if (promise?.id) request.PUT(`${BASE_PATH}/${promise.id}`, payload, done, fail, false);
    else request.POST(BASE_PATH, payload, done, fail, false);
  };

  // Impresión: resumen o detallado, en el visor.
  const print = (mode) => previewPdf({ path: BASE_PATH, id: promise?.id, suffix: 'print', query: { mode }, valueTitle: promise?.id });

  // Firma
  const openSign = () => setSigning({ form: { signedBy: '', signedDate: todayText() }, errors: {}, sent: false });
  const changeSign = (name, value) => setSigning((prev) => {
    const form = { ...prev.form, [name]: value };
    return { ...prev, form, errors: prev.sent ? validateSign(form) : prev.errors };
  });
  const saveSign = () => {
    const found = validateSign(signing.form);
    if (Object.keys(found).length) { setSigning({ ...signing, errors: found, sent: true }); return; }
    request.PUT(`${BASE_PATH}/${promise.id}/sign`, { signedBy: signing.form.signedBy.trim(), signedDate: signing.form.signedDate }, () => {
      setSigning(null);
      createNotification('success', 'page.payPromise.msg.signed', 'alert.success.title');
      refresh(promise.id);
    }, fail, false);
  };
  const unsign = () => request.PUT(`${BASE_PATH}/${promise.id}/unsign`, {}, () => {
    createNotification('success', 'page.payPromise.msg.unsigned', 'alert.success.title');
    refresh(promise.id);
  }, fail, false);

  // Anular
  const openVoid = () => setVoiding({ form: { reason: '' }, errors: {}, sent: false });
  const changeVoid = (value) => setVoiding((prev) => {
    const form = { reason: value };
    return { ...prev, form, errors: prev.sent ? validateVoid(form) : prev.errors };
  });
  const saveVoid = () => {
    const found = validateVoid(voiding.form);
    if (Object.keys(found).length) { setVoiding({ ...voiding, errors: found, sent: true }); return; }
    request.PUT(`${BASE_PATH}/${promise.id}/void`, { reason: voiding.form.reason.trim() }, () => {
      setVoiding(null);
      createNotification('success', 'page.payPromise.msg.voided', 'alert.success.title');
      refresh(promise.id);
    }, fail, false);
  };

  const remove = () => {
    setConfirmRemove(false);
    setLoading(true);
    request.DELETE(`${BASE_PATH}/${promise.id}`, () => { setLoading(false); createNotification('success', 'page.payPromise.msg.removed', 'alert.success.title'); backToList(); }, (err) => { setLoading(false); fail(err); });
  };

  // Generar las solicitudes: global o de un proveedor; con transferencia se ofrece la cuenta de cada proveedor.
  const openGenerate = () => {
    const pending = pendingProviders(promise).map((p) => ({ providerId: p.providerId, providerName: p.providerName, count: p.pending, accounts: [] }));
    setGenerating({ form: { scope: 'ALL', providerId: '', typeId: String(REQUEST_TYPES.CHECK), bankAccounts: {} }, providers: pending, errors: {}, sent: false, result: null });
  };
  const loadAccounts = (providerId) => request.GET(buildUrl(`${BASE_PATH}/providerBankAccounts`, { providerId }), (resp) => {
    const accounts = resp?.data || [];
    setGenerating((prev) => (prev ? {
      ...prev,
      providers: prev.providers.map((p) => (p.providerId === providerId ? { ...p, accounts, loaded: true } : p)),
      form: accounts.length === 1 ? { ...prev.form, bankAccounts: { ...prev.form.bankAccounts, [providerId]: accounts[0].id } } : prev.form
    } : prev));
  }, () => {});
  const changeGenerate = (name, value) => setGenerating((prev) => {
    const form = { ...prev.form, [name]: value };
    if (name === 'typeId' && Number(value) === REQUEST_TYPES.TRANSFER) prev.providers.filter((p) => !p.loaded).forEach((p) => loadAccounts(p.providerId));
    return { ...prev, form, errors: prev.sent ? validateGenerate(form, prev.providers) : prev.errors };
  });
  const chooseAccount = (providerId, accountId) => setGenerating((prev) => {
    const form = { ...prev.form, bankAccounts: { ...prev.form.bankAccounts, [providerId]: accountId } };
    return { ...prev, form, errors: prev.sent ? validateGenerate(form, prev.providers) : prev.errors };
  });
  const runGenerate = () => {
    const found = validateGenerate(generating.form, generating.providers);
    if (Object.keys(found).length) { setGenerating({ ...generating, errors: found, sent: true }); return; }
    request.POST(`${BASE_PATH}/${promise.id}/requests`, buildGeneratePayload(generating.form), (resp) => {
      const result = resp?.data || { created: [], failed: [], remaining: 0 };
      setGenerating((prev) => ({ ...prev, result }));
      if (result.created.length) createNotification('success', 'page.payPromise.msg.generated', 'alert.success.title');
      refresh(promise.id);
    }, fail, false);
  };
  const closeGenerate = () => setGenerating(null);

  return {
    screen, canSign, canRequest, actions, editable, view, rows, stateFilter, changeStateFilter, promise, header, changeHeader, selected, errors, payables, providers, filters, changeFilters, search,
    toggle, changeAmount, removeSelected, groups: groupSelection(selected), total: selectionTotal(selected), openNew, openPromise, backToList, save, print, propsToModalViewPdf,
    signing, setSigning, openSign, changeSign, saveSign, unsign, voiding, setVoiding, openVoid, changeVoid, saveVoid, confirmRemove, setConfirmRemove, remove,
    generating, openGenerate, changeGenerate, chooseAccount, runGenerate, closeGenerate
  };
};
