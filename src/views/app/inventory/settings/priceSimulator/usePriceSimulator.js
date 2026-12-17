import { useState, useEffect, useMemo } from 'react';
import { request, notifyError } from '@Helpers/core';
import { INITIAL_SIM, validateSimulation, buildParams, validateReason, buildApplyBody } from './priceSimulatorRules';

const qs = (params) => Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

// Simulador de precios (SPEC v2-208-sr): simular no escribe; aplicar recalcula en el back y deja historial.
const usePriceSimulator = ({ setLoading }) => {
  const [form, setForm] = useState({ ...INITIAL_SIM });
  const [result, setResult] = useState(null);
  const [excluded, setExcluded] = useState(new Set());
  const [reason, setReason] = useState('');
  const [sendForm, setSendForm] = useState(false);
  const [confirmApply, setConfirmApply] = useState(false);
  const [types, setTypes] = useState([]);
  const [trades, setTrades] = useState([]);
  const [history, setHistory] = useState({ data: [], pagination: { totalRecords: 0 } });
  const [historyCode, setHistoryCode] = useState('');
  const errors = useMemo(() => validateSimulation(form), [form]);

  const onChange = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const fnHistory = (code = historyCode) => {
    request.GET(`inventory/settings/priceSimulator/history?limit=50${code.trim() ? `&productCode=${encodeURIComponent(code.trim())}` : ''}`, (resp) => {
      setHistory({ data: resp.data || [], pagination: resp.pagination || { totalRecords: 0 } });
    }, () => {});
  };

  useEffect(() => {
    const opts = (resp) => (resp.data || []).map((r) => ({ value: Number(r.id), label: r.name }));
    request.GET('inventory/settings/productsClassifications/getSL', (resp) => setTypes(opts(resp)), () => {});
    request.GET('inventory/settings/trademarks', (resp) => setTrades(opts(resp)), () => {});
    fnHistory('');
  }, []);

  const fnSimulate = () => {
    setSendForm(true);
    if (Object.keys(errors).length > 0) return;
    setLoading(true);
    request.GET(`inventory/settings/priceSimulator/simulate?${qs(buildParams(form))}`, (resp) => {
      setResult(resp.data); setExcluded(new Set()); setLoading(false);
    }, (err) => { setLoading(false); notifyError(err); });
  };

  const toggleExcluded = (distId) => setExcluded((s) => { const n = new Set(s); if (n.has(distId)) n.delete(distId); else n.add(distId); return n; });

  const fnAskApply = () => {
    setSendForm(true);
    if (!result || validateReason(reason)) return;
    setConfirmApply(true);
  };

  const fnApply = () => {
    setConfirmApply(false);
    setLoading(true);
    request.POST(`inventory/settings/priceSimulator/apply?${qs(buildParams(form))}`, buildApplyBody(reason, excluded), () => {
      setResult(null); setReason(''); setSendForm(false); setLoading(false); fnHistory();
    }, (err) => { setLoading(false); notifyError(err); }, true);
  };

  return {
    form, onChange, errors, sendForm, result, excluded, toggleExcluded, reason, setReason, reasonError: sendForm ? validateReason(reason) : null,
    types, trades, fnSimulate, fnAskApply, fnApply, confirmApply, setConfirmApply,
    history, historyCode, setHistoryCode, fnHistory
  };
};

export default usePriceSimulator;
