import { useState, useEffect, useMemo, useCallback } from 'react';
import { request, notifyError } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import { lineKey, canSelect, initialQty, validateOrder, buildOrderBody, changedLimits, validateLimits, REORDER_DEFAULTS, validateReorderParams, reorderChunks } from './replenishmentRules';

const LIMIT = 50;
const qs = (p) => Object.entries(p).filter(([, v]) => v !== '' && v !== 0 && v !== null && v !== undefined)
  .map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

// Reabastecimiento (SPEC v2-209-sr): sugerido de compra y mínimos y máximos por almacén.
const useReplenishment = ({ setLoading }) => {
  const [tab, setTab] = useState('suggest');
  const [stores, setStores] = useState([]);
  const [providers, setProviders] = useState([]);
  const [paymentTypes, setPaymentTypes] = useState([]);
  const [filters, setFilters] = useState({ storeId: 0, providerId: 0, search: '' });
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState({ rows: [], total: 0, summary: null });
  const [selected, setSelected] = useState(new Set());
  const [qtys, setQtys] = useState({});
  const [paymentTypeId, setPaymentTypeId] = useState(0);
  const [sendForm, setSendForm] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [result, setResult] = useState(null);
  const [lim, setLim] = useState({ rows: [], total: 0 });
  const [limFilters, setLimFilters] = useState({ storeId: 0, search: '' });
  const [limOffset, setLimOffset] = useState(0);
  const [edits, setEdits] = useState({});
  const [sendLim, setSendLim] = useState(false);
  const [reorder, setReorder] = useState({ open: false, params: { ...REORDER_DEFAULTS }, storeId: 0, search: '', rows: [], total: 0, summary: null, offset: 0, onlyChanged: true, calculated: false, send: false });
  const [reorderSel, setReorderSel] = useState(new Set());
  const [reorderConfirm, setReorderConfirm] = useState(false);
  const canEditLimits = useMemo(() => { const p = getPrivilegeData('02.01.013'); return Boolean(p && p.active); }, []);

  useEffect(() => {
    const opts = (r) => (r.data || []).map((x) => ({ value: Number(x.id), label: x.name, usageType: x.usageType }));
    request.GET('inventory/settings/stores/getSL?type=1', (r) => setStores(opts(r)), () => {});
    request.GET('inventory/process/providers/getSL', (r) => setProviders(opts(r)), () => {});
    request.GET('admin/paymentTypes/getForDocuments', (r) => setPaymentTypes(opts(r).filter((x) => x.usageType === 2 || x.usageType === 3)), () => {});
  }, []);

  const loadSuggestions = useCallback((off = offset) => {
    setLoading(true);
    request.GET(`inventory/process/replenishment/suggestions?${qs({ ...filters, limit: LIMIT, offset: off })}`, (r) => {
      setData({ rows: r.data || [], total: r.pagination?.totalRecords || 0, summary: r.summary || null });
      const q = {};
      (r.data || []).forEach((x) => { q[lineKey(x)] = initialQty(x); });
      setQtys((p) => ({ ...q, ...p }));
      setLoading(false);
    }, (e) => { setLoading(false); notifyError(e); });
  }, [filters, offset]);

  const loadLimits = useCallback((off = limOffset) => {
    setLoading(true);
    request.GET(`inventory/process/replenishment/limits?${qs({ ...limFilters, limit: LIMIT, offset: off })}`, (r) => {
      setLim({ rows: r.data || [], total: r.pagination?.totalRecords || 0 });
      setLoading(false);
    }, (e) => { setLoading(false); notifyError(e); });
  }, [limFilters, limOffset]);

  useEffect(() => { loadSuggestions(0); setOffset(0); }, [filters]);
  useEffect(() => { if (tab === 'limits') { loadLimits(0); setLimOffset(0); setEdits({}); } }, [tab, limFilters]);

  const toggle = (row) => {
    if (!canSelect(row)) return;
    const k = lineKey(row);
    setSelected((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  };
  const toggleAll = () => {
    const sel = data.rows.filter(canSelect).map(lineKey);
    const all = sel.length > 0 && sel.every((k) => selected.has(k));
    setSelected((s) => { const n = new Set(s); sel.forEach((k) => (all ? n.delete(k) : n.add(k))); return n; });
  };

  const orderErrors = useMemo(() => validateOrder({ selected, qtys, paymentTypeId }), [selected, qtys, paymentTypeId]);
  const askCreate = () => { setSendForm(true); if (Object.keys(orderErrors).length === 0) setConfirm(true); };
  const createOrders = () => {
    setConfirm(false);
    setLoading(true);
    request.POST('inventory/process/replenishment/orders', buildOrderBody({ rows: data.rows, selected, qtys, paymentTypeId }), (r) => {
      setResult(r.data);
      setSelected(new Set()); setSendForm(false); setLoading(false);
      loadSuggestions(offset);
    }, (e) => { setLoading(false); notifyError(e); }, false);
  };

  const editLimit = (row, name, value) => {
    const k = lineKey(row);
    setEdits((p) => ({ ...p, [k]: { min: row.min, max: row.max, ...p[k], [name]: value } }));
  };
  const limErrors = useMemo(() => validateLimits(lim.rows, edits), [lim.rows, edits]);
  const saveLimits = () => {
    setSendLim(true);
    if (Object.keys(limErrors).length > 0) return;
    setLoading(true);
    request.PUT('inventory/process/replenishment/limits', { rows: changedLimits(lim.rows, edits) }, () => {
      setEdits({}); setSendLim(false); setLoading(false); loadLimits(limOffset);
    }, (e) => { setLoading(false); notifyError(e); }, true);
  };

  const patchReorder = (patch) => setReorder((r) => ({ ...r, ...patch }));
  const openReorder = () => { setReorderSel(new Set()); patchReorder({ open: true, rows: [], total: 0, summary: null, offset: 0, calculated: false, send: false }); };
  const reorderErrors = useMemo(() => validateReorderParams(reorder.params), [reorder.params]);
  const calculateReorder = (off = 0) => {
    patchReorder({ send: true });
    if (Object.keys(reorderErrors).length > 0) return;
    setLoading(true);
    const query = qs({ ...reorder.params, storeId: reorder.storeId, search: reorder.search, onlyChanged: reorder.onlyChanged ? 'true' : '', limit: LIMIT, offset: off });
    request.GET(`inventory/process/replenishment/reorderPoints?${query}`, (r) => {
      patchReorder({ rows: r.data || [], total: r.pagination?.totalRecords || 0, summary: r.summary || null, offset: off, calculated: true });
      setLoading(false);
    }, (e) => { setLoading(false); notifyError(e); });
  };
  const toggleReorder = (row) => {
    const k = lineKey(row);
    setReorderSel((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  };
  const toggleReorderAll = () => {
    const keys = reorder.rows.filter((r) => r.changed).map(lineKey);
    const all = keys.length > 0 && keys.every((k) => reorderSel.has(k));
    setReorderSel((s) => { const n = new Set(s); keys.forEach((k) => (all ? n.delete(k) : n.add(k))); return n; });
  };
  const applyReorder = async () => {
    setReorderConfirm(false);
    const chunks = reorderChunks(reorder.rows, reorderSel);
    if (chunks.length === 0) return;
    setLoading(true);
    let ok = true;
    for (const rows of chunks) {
      ok = await new Promise((resolve) => {
        request.PUT('inventory/process/replenishment/limits', { rows }, () => resolve(true), (e) => { notifyError(e); resolve(false); }, true);
      });
      if (!ok) break;
    }
    setLoading(false);
    if (ok) { setReorderSel(new Set()); calculateReorder(reorder.offset); if (tab === 'limits') loadLimits(limOffset); }
  };

  return {
    reorder, patchReorder, openReorder, reorderErrors, calculateReorder, reorderSel, toggleReorder, toggleReorderAll, reorderConfirm, setReorderConfirm, applyReorder,
    tab, setTab, stores, providers, paymentTypes, filters, setFilters, offset, setOffset, data, selected, qtys, setQtys,
    paymentTypeId, setPaymentTypeId, sendForm, orderErrors, confirm, setConfirm, result, setResult, toggle, toggleAll, askCreate, createOrders,
    loadSuggestions, lim, limFilters, setLimFilters, limOffset, setLimOffset, loadLimits, edits, editLimit, limErrors, sendLim, saveLimits, canEditLimits, LIMIT,
  };
};

export default useReplenishment;
