import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { formatNumber } from '@Helpers/Utils';
import DateHelper from '@Helpers/DateHelper';
import { request, buildUrl } from '@Helpers/core';
import { isLatestRequest, SEARCH_DEBOUNCE_MS } from '../../../inventory/settings/productsCatalog/pagingRules';
import { BASE_PATH, buildActionPayload, buildQueueParams, initialAction, normalizeQueue, normalizeSummary, validateAction } from './collectionRules';

const PAGE = 50;

// Cobranza asistida (SPEC ERP-CRM-16): cola paginada en el servidor con filtros, resumen del día y bitácora del cliente elegido. Una respuesta vieja nunca pisa a una más nueva.
export const useCollections = ({ setLoading }) => {
  const location = useLocation();
  const today = DateHelper.format(DateHelper.now());
  const [filters, setFilters] = useState({ search: '', minDays: '', sellerId: '' });
  const [offset, setOffset] = useState(0);
  const [queue, setQueue] = useState(normalizeQueue(undefined));
  const [summary, setSummary] = useState(normalizeSummary(undefined));
  const [customer, setCustomer] = useState(null); // { customerId, customerName }
  const [actions, setActions] = useState([]);
  const [form, setForm] = useState(initialAction(today));
  const [sendForm, setSendForm] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [reason, setReason] = useState('');
  const latestQueue = useRef(0);
  const latestActions = useRef(0);
  const timer = useRef(null);

  const loadQueue = useCallback((nextFilters, nextOffset) => {
    latestQueue.current += 1;
    const id = latestQueue.current;
    const params = buildQueueParams({ ...nextFilters, limit: PAGE, offset: nextOffset });
    setLoading(true);
    request.GET(buildUrl(`${BASE_PATH}/queue`, params), (res) => {
      if (!isLatestRequest(id, latestQueue.current)) return;
      setQueue(normalizeQueue(res?.data));
      setLoading(false);
    }, () => { if (isLatestRequest(id, latestQueue.current)) setLoading(false); });
    request.GET(buildUrl(`${BASE_PATH}/summary`, params.minDays || params.sellerId || params.search ? { minDays: params.minDays, sellerId: params.sellerId, search: params.search } : {}), (res) => setSummary(normalizeSummary(res?.data)));
  }, [setLoading]);

  const loadActions = useCallback((customerId) => {
    latestActions.current += 1;
    const id = latestActions.current;
    request.GET(`${BASE_PATH}/customers/${customerId}/actions`, (res) => {
      if (isLatestRequest(id, latestActions.current)) setActions(Array.isArray(res?.data) ? res.data : []);
    }, () => { if (isLatestRequest(id, latestActions.current)) setActions([]); });
  }, []);

  useEffect(() => {
    loadQueue(filters, 0);
    const linked = Number(location.state?.customerId);
    if (linked > 0) { setCustomer({ customerId: linked, customerName: location.state?.customerName || `#${linked}` }); loadActions(linked); }
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onFilterChange = (e) => {
    const next = { ...filters, [e.target.name]: e.target.value };
    setFilters(next);
    setOffset(0);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => loadQueue(next, 0), SEARCH_DEBOUNCE_MS);
  };
  const goTo = (nextOffset) => { setOffset(nextOffset); loadQueue(filters, nextOffset); };
  const fnRefresh = () => { loadQueue(filters, offset); if (customer) loadActions(customer.customerId); };

  const openCustomer = (row) => {
    setCustomer({ customerId: row.customerId, customerName: row.customerName });
    setForm(initialAction(today));
    setSendForm(false);
    loadActions(row.customerId);
  };
  const closeCustomer = () => { setCustomer(null); setActions([]); };
  const onFormChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const errors = sendForm ? validateAction(form, today) : {};

  const fnSaveAction = () => {
    setSendForm(true);
    if (Object.keys(validateAction(form, today)).length > 0) return;
    setLoading(true);
    request.POST(`${BASE_PATH}/customers/${customer.customerId}/actions`, buildActionPayload(form), () => {
      setForm(initialAction(today));
      setSendForm(false);
      loadActions(customer.customerId);
      loadQueue(filters, offset);
      setLoading(false);
    }, () => setLoading(false));
  };

  const fnConfirmCancel = () => {
    if (!cancelTarget) return;
    if (!reason.trim()) { setSendForm(true); return; }
    setLoading(true);
    request.PUT(`${BASE_PATH}/actions/${cancelTarget.id}/cancel`, { reason: reason.trim() }, () => {
      setCancelTarget(null);
      setReason('');
      loadActions(customer.customerId);
      loadQueue(filters, offset);
      setLoading(false);
    }, () => setLoading(false));
  };

  const fnResolve = (action, status) => {
    setLoading(true);
    request.PUT(`${BASE_PATH}/actions/${action.id}/promise`, { status }, () => {
      loadActions(customer.customerId);
      loadQueue(filters, offset);
      setLoading(false);
    }, () => setLoading(false));
  };

  return {
    today, filters, onFilterChange, queue, summary, offset, goTo, fnRefresh, customer, openCustomer, closeCustomer, actions, form, onFormChange, errors, fnSaveAction,
    cancelTarget, setCancelTarget, reason, setReason, sendForm, fnConfirmCancel, fnResolve, formatNumber, pageSize: PAGE
  };
};
