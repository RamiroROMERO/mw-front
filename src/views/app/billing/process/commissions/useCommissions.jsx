import { useCallback, useEffect, useState } from 'react';
import { formatNumber } from '@Helpers/Utils';
import { request } from '@Helpers/core';
import { usePdfPreview } from '@Hooks';
import { BASE_PATH, buildStatementQuery, currentPeriod, normalizePreview, validateExpenseAccount, validatePeriod, validateTier } from './commissionRules';

export const useCommissions = ({ setLoading }) => {
  const [period, setPeriod] = useState(currentPeriod());
  const [sendForm, setSendForm] = useState(false);
  const [preview, setPreview] = useState(normalizePreview(undefined));
  const [runs, setRuns] = useState([]);
  const [detail, setDetail] = useState(null);
  const [settings, setSettings] = useState({ expenseCtaCode: '' });
  const [tiers, setTiers] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [providerTypes, setProviderTypes] = useState([]);
  const [providers, setProviders] = useState([]);
  const [tierForm, setTierForm] = useState({ sellerCode: '', fromAmount: '', extraPercent: '' });
  const [tierSend, setTierSend] = useState(false);
  const [expenseSend, setExpenseSend] = useState(false);
  const [quick, setQuick] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const { previewPdf, propsToModalViewPdf } = usePdfPreview({ setLoading, title: 'page.commissions.statement.title' });

  const done = () => setLoading(false);
  const periodError = sendForm ? validatePeriod(period) : '';

  const loadRuns = useCallback(() => request.GET(BASE_PATH, (res) => setRuns(Array.isArray(res?.data) ? res.data : [])), []);
  const loadConfig = useCallback(() => {
    request.GET(`${BASE_PATH}/settings`, (res) => setSettings({ expenseCtaCode: res?.data?.expenseCtaCode || '' }));
    request.GET(`${BASE_PATH}/tiers`, (res) => setTiers(Array.isArray(res?.data) ? res.data : []));
    request.GET(`${BASE_PATH}/sellers`, (res) => setSellers(Array.isArray(res?.data) ? res.data : []));
  }, []);

  useEffect(() => {
    loadRuns();
    loadConfig();
    request.GET('accounting/settings/accountants/getSL', (res) => setAccounts((Array.isArray(res?.data) ? res.data : []).filter((a) => Number(a.opera) === 1).map((a) => ({ value: a.cta, label: `${a.cta} - ${a.nombre}` }))));
    request.GET('inventory/process/providers/getSL', (res) => setProviders((Array.isArray(res?.data) ? res.data : []).map((p) => ({ value: p.id, label: p.name || p.nombre || String(p.id) }))));
    request.GET('admin/providerTypes/getSL', (res) => setProviderTypes(Array.isArray(res?.data) ? res.data : []));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fnPreview = () => {
    setSendForm(true);
    if (validatePeriod(period)) return;
    setLoading(true);
    request.GET(`${BASE_PATH}/preview?period=${period}`, (res) => { setPreview(normalizePreview(res?.data)); done(); }, done);
  };

  const after = () => { loadRuns(); setDetail(null); setPreview(normalizePreview(undefined)); done(); };
  const fnRun = () => {
    setSendForm(true);
    if (validatePeriod(period)) return;
    setLoading(true);
    request.POST(`${BASE_PATH}/run`, { period }, () => { after(); }, done);
  };
  const openRun = (id) => { setLoading(true); request.GET(`${BASE_PATH}/${id}`, (res) => { setDetail(res?.data || null); done(); }, done); };
  const act = (id, method, path = '') => {
    setLoading(true);
    const cb = () => { loadRuns(); openRun(id); };
    if (method === 'PUT') request.PUT(`${BASE_PATH}/${id}${path}`, {}, cb, done);
    else if (method === 'POST') request.POST(`${BASE_PATH}/${id}${path}`, {}, cb, done);
    else request.DELETE(`${BASE_PATH}/${id}`, () => after(), done);
  };
  const askConfirm = (messageId, fn) => setConfirm({ messageId, fn });
  const closeConfirm = () => setConfirm(null);
  const runConfirmed = () => { const fn = confirm?.fn; setConfirm(null); if (fn) fn(); };

  const saveExpense = () => {
    setExpenseSend(true);
    if (validateExpenseAccount(settings.expenseCtaCode)) return;
    setLoading(true);
    request.PUT(`${BASE_PATH}/settings`, { expenseCtaCode: settings.expenseCtaCode }, () => { loadConfig(); done(); }, done);
  };
  const tierErrors = tierSend ? validateTier(tierForm) : {};
  const addTier = () => {
    setTierSend(true);
    if (Object.keys(validateTier(tierForm)).length) return;
    setLoading(true);
    request.POST(`${BASE_PATH}/tiers`, { sellerCode: tierForm.sellerCode || '', fromAmount: Number(tierForm.fromAmount), extraPercent: Number(tierForm.extraPercent) }, () => {
      setTierForm({ sellerCode: '', fromAmount: '', extraPercent: '' }); setTierSend(false); loadConfig(); done();
    }, done);
  };
  const removeTier = (id) => { setLoading(true); request.DELETE(`${BASE_PATH}/tiers/${id}`, () => { loadConfig(); done(); }, done); };

  const linkProvider = (sellerCode, providerId) => {
    setLoading(true);
    request.PUT(`${BASE_PATH}/sellers/${sellerCode}/provider`, { providerId: Number(providerId) || 0 }, () => { loadConfig(); done(); }, done);
  };
  const openQuick = (seller) => setQuick({ seller, dni: '', phone: '', email: '', providerTypeId: 0, send: false });
  const saveQuick = () => {
    const q = { ...quick, send: true };
    setQuick(q);
    if (String(q.dni).trim().length < 13 || !(Number(q.providerTypeId) > 0)) return;
    const type = providerTypes.find((p) => Number(p.id) === Number(q.providerTypeId)) || {};
    setLoading(true);
    request.POST(`${BASE_PATH}/sellers/${q.seller.sellerCode}/provider/quick`, {
      dni: q.dni, phone: q.phone, email: q.email, providerTypeId: Number(q.providerTypeId),
      payableCtaCode: type.idCtaCxp, discountCtaCode: type.idCtaDesc, taxCtaCode: type.idCtaIva, freightCtaCode: type.idCtaFlete, bonusCtaCode: type.idCtaBon, otherCtaCode: type.idCtaOther
    }, () => { setQuick(null); loadConfig(); done(); }, done);
  };

  const statement = (run, sellerCode, format) => {
    if (format === 'pdf') previewPdf({ path: BASE_PATH, id: run.id, suffix: 'statement', query: buildStatementQuery('pdf', sellerCode), valueTitle: run.period });
    else {
      setLoading(true);
      request.GETPdf(`${BASE_PATH}/${run.id}/statement`, buildStatementQuery('xlsx', sellerCode), `Comisiones ${run.period}.xlsx`, done, 'GET', done);
    }
  };

  return {
    period, setPeriod, periodError, preview, runs, detail, setDetail, settings, setSettings, tiers, sellers, accounts, providerTypes, providers, tierForm, setTierForm, tierErrors,
    expenseError: expenseSend ? validateExpenseAccount(settings.expenseCtaCode) : '', quick, setQuick, confirm, formatNumber,
    fnPreview, fnRun, openRun, act, askConfirm, closeConfirm, runConfirmed, saveExpense, addTier, removeTier, linkProvider, openQuick, saveQuick, statement, propsToModalViewPdf
  };
};
