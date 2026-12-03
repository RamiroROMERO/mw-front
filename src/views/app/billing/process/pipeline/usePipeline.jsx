import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { formatNumber } from '@Helpers/Utils';
import DateHelper from '@Helpers/DateHelper';
import { request, buildUrl } from '@Helpers/core';
import { isLatestRequest, SEARCH_DEBOUNCE_MS } from '../../../inventory/settings/productsCatalog/pagingRules';
import {
  BASE_PATH, buildBoardParams, buildOpportunityPayload, buildReminderPayload, buildStagePayload, initialOpportunity, initialReminder, normalizeBoard, normalizeForecast, normalizeReminders,
  normalizeReminderSummary, opportunityToForm, sellerOptions, userOptions, buildReminderListParams, validateOpportunity, validateReminder, validateStageChange
} from './pipelineRules';

// Pipeline de ventas (SPEC ERP-CRM-17): tablero por etapas con filtro de vendedor, pronóstico, alta y edición de oportunidades (con vendedor), cambio de etapa con nota (motivo al perder,
// factura al ganar), ligar cotización y recordatorios (lista propia, aviso de vencidos y alta, cumplido y cancelado desde el detalle). Una respuesta vieja nunca pisa a una más nueva.
export const usePipeline = ({ setLoading }) => {
  const today = DateHelper.format(DateHelper.now());
  const location = useLocation();
  const [tab, setTab] = useState(location.state?.tab === 'reminders' ? 'reminders' : 'board'); // la campana abre directo la pestaña de recordatorios
  const [search, setSearch] = useState('');
  const [sellerFilter, setSellerFilter] = useState(0);
  const [sellers, setSellers] = useState([]);
  const [board, setBoard] = useState(normalizeBoard(undefined));
  const [forecast, setForecast] = useState(normalizeForecast(undefined));
  const [form, setForm] = useState(null); // formulario de alta o edición (null = cerrado)
  const [sendForm, setSendForm] = useState(false);
  const [detail, setDetail] = useState(null);
  const [customerQuotes, setCustomerQuotes] = useState([]);
  const [stageForm, setStageForm] = useState(null); // { id, from, to, note, lostReason, invoiceId }
  const [reminderSummary, setReminderSummary] = useState(normalizeReminderSummary(undefined));
  const [users, setUsers] = useState([]);
  const [reminderScope, setReminderScope] = useState('mine'); // mine = los míos, all = los de todos (asignados a otros incluidos)
  const [reminderWhen, setReminderWhen] = useState('open');
  const [reminders, setReminders] = useState(normalizeReminders(undefined));
  const [reminderForm, setReminderForm] = useState(initialReminder(today));
  const [sendReminder, setSendReminder] = useState(false);
  const latestBoard = useRef(0);
  const latestForecast = useRef(0);
  const latestReminders = useRef(0);
  const timer = useRef(null);

  const loadBoard = useCallback((text, sellerId) => {
    latestBoard.current += 1;
    const id = latestBoard.current;
    setLoading(true);
    request.GET(buildUrl(`${BASE_PATH}/board`, buildBoardParams({ search: text, sellerId })), (res) => {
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

  const loadReminderSummary = useCallback(() => {
    request.GET(`${BASE_PATH}/reminders/summary`, (res) => setReminderSummary(normalizeReminderSummary(res?.data)), () => { });
  }, []);

  const loadReminders = useCallback((when, scope) => {
    latestReminders.current += 1;
    const id = latestReminders.current;
    request.GET(buildUrl(`${BASE_PATH}/reminders`, buildReminderListParams({ when, scope })), (res) => {
      if (isLatestRequest(id, latestReminders.current)) setReminders(normalizeReminders(res?.data));
    }, () => { if (isLatestRequest(id, latestReminders.current)) setReminders(normalizeReminders(undefined)); });
  }, []);

  useEffect(() => {
    loadBoard('', 0);
    loadForecast();
    loadReminderSummary();
    request.GET('admin/users/getSellers', (res) => setSellers(sellerOptions(res?.data)), () => { });
    request.GET('admin/users/getSL', (res) => setUsers(userOptions(res?.data)), () => { });
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (tab === 'reminders') loadReminders(reminderWhen, reminderScope); }, [tab, reminderWhen, reminderScope, loadReminders]);

  const refresh = () => {
    loadBoard(search, sellerFilter);
    loadForecast();
    loadReminderSummary();
    if (tab === 'reminders') loadReminders(reminderWhen, reminderScope);
  };
  const onSearchChange = (e) => {
    setSearch(e.target.value);
    clearTimeout(timer.current);
    const text = e.target.value;
    timer.current = setTimeout(() => loadBoard(text, sellerFilter), SEARCH_DEBOUNCE_MS);
  };
  const onSellerFilterChange = (e) => {
    const id = Number(e.target.value) || 0;
    setSellerFilter(id);
    loadBoard(search, id);
  };

  const openNew = () => { setForm(initialOpportunity()); setSendForm(false); };
  const onFormChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const onCustomerChange = (e) => setForm((prev) => ({ ...prev, customerId: Number(e.target.value) || 0 }));
  const onSellerChange = (e) => setForm((prev) => ({ ...prev, sellerId: Number(e.target.value) || 0 }));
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
    setReminderForm(initialReminder(today));
    setSendReminder(false);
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

  const onReminderChange = (e) => setReminderForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const onReminderUserChange = (e) => setReminderForm((prev) => ({ ...prev, userId: Number(e.target.value) || 0 }));
  const reminderErrors = sendReminder ? validateReminder(reminderForm, today) : {};
  const fnAddReminder = () => {
    setSendReminder(true);
    if (Object.keys(validateReminder(reminderForm, today)).length > 0) return;
    setLoading(true);
    request.POST(`${BASE_PATH}/opportunities/${detail.id}/reminders`, buildReminderPayload(reminderForm), () => {
      setReminderForm(initialReminder(today));
      setSendReminder(false);
      setLoading(false);
      reloadDetail(detail.id);
      refresh();
    }, () => setLoading(false));
  };
  // Cumplir o cancelar un recordatorio desde el detalle o desde la lista.
  const fnCloseReminder = (reminder, action) => {
    setLoading(true);
    request.PUT(`${BASE_PATH}/reminders/${reminder.id}/${action}`, {}, () => {
      setLoading(false);
      refresh();
      if (detail && detail.id === reminder.opportunityId) reloadDetail(detail.id);
    }, () => setLoading(false));
  };
  const openFromReminder = (reminder) => openDetail({ id: reminder.opportunityId });

  return {
    today, tab, setTab, search, onSearchChange, sellers, sellerFilter, onSellerFilterChange, board, forecast, refresh, form, openNew, onFormChange, onCustomerChange, onSellerChange, closeForm, errors,
    fnSaveOpportunity, detail, openDetail, closeDetail, openEdit, customerQuotes, stageForm, openStage, onStageChange, closeStage, stageErrors, fnSaveStage, fnLinkQuote, formatNumber,
    reminderSummary, reminderWhen, setReminderWhen, reminderScope, setReminderScope, users, onReminderUserChange, reminders, reminderForm, onReminderChange, reminderErrors, fnAddReminder, fnCloseReminder, openFromReminder
  };
};
