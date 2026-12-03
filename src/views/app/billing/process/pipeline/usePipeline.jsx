import { useCallback, useEffect, useRef, useState } from 'react';
import { formatNumber } from '@Helpers/Utils';
import DateHelper from '@Helpers/DateHelper';
import { request, buildUrl } from '@Helpers/core';
import { isLatestRequest, SEARCH_DEBOUNCE_MS } from '../../../inventory/settings/productsCatalog/pagingRules';
import {
  BASE_PATH, buildOpportunityPayload, buildStagePayload, initialOpportunity, normalizeBoard, normalizeForecast, opportunityToForm, validateOpportunity, validateStageChange
} from './pipelineRules';

// Pipeline de ventas (SPEC ERP-CRM-17): tablero por etapas, pronóstico, alta y edición de oportunidades, cambio de etapa con nota (motivo al perder, factura al ganar) y ligar
// cotización. Una respuesta vieja nunca pisa a una más nueva.
export const usePipeline = ({ setLoading }) => {
  const today = DateHelper.format(DateHelper.now());
  const [tab, setTab] = useState('board');
  const [search, setSearch] = useState('');
  const [board, setBoard] = useState(normalizeBoard(undefined));
  const [forecast, setForecast] = useState(normalizeForecast(undefined));
  const [form, setForm] = useState(null); // formulario de alta o edición (null = cerrado)
  const [sendForm, setSendForm] = useState(false);
  const [detail, setDetail] = useState(null);
  const [customerQuotes, setCustomerQuotes] = useState([]);
  const [stageForm, setStageForm] = useState(null); // { id, from, to, note, lostReason, invoiceId }
  const latestBoard = useRef(0);
  const latestForecast = useRef(0);
  const timer = useRef(null);

  const loadBoard = useCallback((text) => {
    latestBoard.current += 1;
    const id = latestBoard.current;
    setLoading(true);
    request.GET(buildUrl(`${BASE_PATH}/board`, { search: String(text || '').trim() || undefined }), (res) => {
      if (!isLatestRequest(id, latestBoard.current)) return;
      setBoard(normalizeBoard(res?.data));
      setLoading(false);
    }, () => { if (isLatestRequest(id, latestBoard.current)) setLoading(false); });
  }, [setLoading]);

  const loadForecast = useCallback(() => {
    latestForecast.current += 1;
    const id = latestForecast.current;
    request.GET(buildUrl(`${BASE_PATH}/forecast`, { months: 6 }), (res) => {
      if (isLatestRequest(id, latestForecast.current)) setForecast(normalizeForecast(res?.data));
    });
  }, []);

  useEffect(() => {
    loadBoard('');
    loadForecast();
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = () => { loadBoard(search); loadForecast(); };
  const onSearchChange = (e) => {
    setSearch(e.target.value);
    clearTimeout(timer.current);
    const text = e.target.value;
    timer.current = setTimeout(() => loadBoard(text), SEARCH_DEBOUNCE_MS);
  };

  const openNew = () => { setForm(initialOpportunity()); setSendForm(false); };
  const onFormChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const onCustomerChange = (e) => setForm((prev) => ({ ...prev, customerId: Number(e.target.value) || 0 }));
  const closeForm = () => setForm(null);
  const errors = form && sendForm ? validateOpportunity(form, today, { isNew: !form.id }) : {};

  const fnSaveOpportunity = () => {
    setSendForm(true);
    if (Object.keys(validateOpportunity(form, today, { isNew: !form.id })).length > 0) return;
    setLoading(true);
    const done = () => { setForm(null); setSendForm(false); setLoading(false); refresh(); };
    if (form.id) request.PUT(`${BASE_PATH}/opportunities/${form.id}`, buildOpportunityPayload(form), done, () => setLoading(false));
    else request.POST(`${BASE_PATH}/opportunities`, buildOpportunityPayload({ ...form }), done, () => setLoading(false));
  };

  const loadCustomerQuotes = (customerId) => {
    setCustomerQuotes([]);
    if (!(Number(customerId) > 0)) return;
    request.GET(`${BASE_PATH}/customers/${customerId}`, (res) => setCustomerQuotes(Array.isArray(res?.data?.quotes) ? res.data.quotes : []), () => { });
  };

  const openDetail = (item) => {
    setDetail(null);
    request.GET(`${BASE_PATH}/opportunities/${item.id}`, (res) => { setDetail(res?.data || null); loadCustomerQuotes(res?.data?.customerId); }, () => { });
  };
  const closeDetail = () => { setDetail(null); setCustomerQuotes([]); };
  const reloadDetail = (id) => request.GET(`${BASE_PATH}/opportunities/${id}`, (res) => setDetail(res?.data || null), () => { });

  const openEdit = (item) => { setForm(opportunityToForm(item)); setSendForm(false); closeDetail(); };

  const openStage = (item, to) => setStageForm({ id: item.id, from: item.stage, to, note: '', lostReason: '', invoiceId: '', send: false });
  const onStageChange = (e) => setStageForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const closeStage = () => setStageForm(null);
  const stageErrors = stageForm && stageForm.send ? validateStageChange(stageForm) : {};
  const fnSaveStage = () => {
    setStageForm((prev) => ({ ...prev, send: true }));
    if (Object.keys(validateStageChange(stageForm)).length > 0) return;
    setLoading(true);
    request.PUT(`${BASE_PATH}/opportunities/${stageForm.id}/stage`, buildStagePayload({ ...stageForm, to: stageForm.to }), () => {
      const id = stageForm.id;
      setStageForm(null);
      setLoading(false);
      refresh();
      if (detail && detail.id === id) reloadDetail(id);
    }, () => setLoading(false));
  };

  const fnLinkQuote = (quoteId) => {
    setLoading(true);
    request.PUT(`${BASE_PATH}/opportunities/${detail.id}/quote`, { quoteId: Number(quoteId) || 0 }, () => {
      setLoading(false);
      reloadDetail(detail.id);
      loadCustomerQuotes(detail.customerId);
      refresh();
    }, () => setLoading(false));
  };

  return {
    today, tab, setTab, search, onSearchChange, board, forecast, refresh, form, openNew, onFormChange, onCustomerChange, closeForm, errors, fnSaveOpportunity, detail, openDetail, closeDetail, openEdit,
    customerQuotes, stageForm, openStage, onStageChange, closeStage, stageErrors, fnSaveStage, fnLinkQuote, formatNumber
  };
};
