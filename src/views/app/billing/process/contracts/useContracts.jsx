import { useCallback, useEffect, useState } from 'react';
import { formatNumber } from '@Helpers/Utils';
import { request } from '@Helpers/core';
import { BASE_PATH, buildPayload, emptyContract, formFromContract, lineFromProduct, linesFromContract, validateAdjustment, validateHeader, validateLines } from './contractRules';

const list = (res) => (Array.isArray(res?.data) ? res.data : []);

export const useContracts = ({ setLoading }) => {
  const [contracts, setContracts] = useState([]);
  const [filterState, setFilterState] = useState('');
  const [form, setForm] = useState(null);
  const [lines, setLines] = useState([]);
  const [sendForm, setSendForm] = useState(false);
  const [detail, setDetail] = useState(null);
  const [adj, setAdj] = useState({ effectiveDate: '', percent: '' });
  const [adjSend, setAdjSend] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [areas, setAreas] = useState([]);
  const [stores, setStores] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [productSearch, setProductSearch] = useState(null);
  const done = () => setLoading(false);

  const load = useCallback(() => {
    const q = filterState ? `?state=${filterState}` : '';
    request.GET(`${BASE_PATH}${q}`, (res) => setContracts(list(res)));
  }, [filterState]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    request.GET('billing/settings/customers/getSL', (res) => setCustomers(list(res).map((c) => ({ value: c.id, label: `${c.dni || ''} ${c.name}`.trim() }))));
    request.GET('admin/documents/getSL?status=1&useBill=1', (res) => setDocuments(list(res).map((d) => ({ value: d.code, label: `${d.code} - ${d.name}` }))));
    request.GET('admin/areas?status=1', (res) => setAreas(list(res).map((a) => ({ value: a.id, label: a.name }))));
    request.GET('inventory/settings/stores/getSL?type=1', (res) => setStores(list(res).map((s) => ({ value: s.id, label: s.name }))));
    request.GET('admin/users/getSL', (res) => setSellers(list(res).map((u) => ({ value: u.code ?? u.id, label: u.name }))));
  }, []);

  const errors = sendForm && form ? validateHeader(form) : {};
  const linesError = sendForm ? validateLines(lines) : '';
  const openNew = () => { setForm(emptyContract()); setLines([]); setSendForm(false); };
  const openEdit = (id) => {
    setLoading(true);
    request.GET(`${BASE_PATH}/${id}`, (res) => { setForm(formFromContract(res.data)); setLines(linesFromContract(res.data.lines)); setSendForm(false); done(); }, done);
  };
  const closeForm = () => setForm(null);
  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const setLine = (i, name, value) => setLines((ls) => ls.map((l, k) => (k === i ? { ...l, [name]: value } : l)));
  const removeLine = (i) => setLines((ls) => ls.filter((_, k) => k !== i));

  const save = () => {
    setSendForm(true);
    if (Object.keys(validateHeader(form)).length || validateLines(lines)) return;
    setLoading(true);
    const ok = () => { setForm(null); load(); done(); };
    if (form.id) request.PUT(`${BASE_PATH}/${form.id}`, buildPayload(form, lines), ok, done);
    else request.POST(BASE_PATH, buildPayload(form, lines), ok, done);
  };

  const openDetail = (id) => { setLoading(true); request.GET(`${BASE_PATH}/${id}`, (res) => { setDetail(res.data); setAdj({ effectiveDate: '', percent: '' }); setAdjSend(false); done(); }, done); };
  const refresh = (id) => { load(); openDetail(id); };
  const act = (method, path, id, body = {}) => {
    setLoading(true);
    const cb = () => refresh(id);
    if (method === 'DELETE') request.DELETE(`${BASE_PATH}${path}`, cb, done);
    else if (method === 'PUT') request.PUT(`${BASE_PATH}${path}`, body, cb, done);
    else request.POST(`${BASE_PATH}${path}`, body, cb, done);
  };
  const adjErrors = adjSend ? validateAdjustment(adj) : {};
  const addAdjustment = () => {
    setAdjSend(true);
    if (Object.keys(validateAdjustment(adj)).length) return;
    act('POST', `/${detail.id}/adjustments`, detail.id, { effectiveDate: adj.effectiveDate, percent: Number(adj.percent) });
  };

  const askConfirm = (messageId, fn) => setConfirm({ messageId, fn });
  const closeConfirm = () => setConfirm(null);
  const runConfirmed = () => { const fn = confirm?.fn; setConfirm(null); if (fn) fn(); };

  const openProducts = () => { setProductSearch({ text: '', rows: [] }); };
  const searchProducts = (text) => {
    setProductSearch((p) => ({ ...p, text }));
    if (String(text).trim().length < 2) return;
    request.GET(`billing/process/invoicing/products?search=${encodeURIComponent(text)}&limit=20&offset=0&storeId=${Number(form?.storeId) || 0}`, (res) => setProductSearch((p) => ({ ...p, rows: list(res) })));
  };
  const pickProduct = (row) => { setLines((ls) => [...ls, lineFromProduct(row, { areaId: form?.areaId, storeId: form?.storeId })]); setProductSearch(null); };

  return {
    contracts, filterState, setFilterState, form, lines, errors, linesError, detail, setDetail, adj, setAdj, adjErrors, confirm, customers, documents, areas, stores, sellers, productSearch, setProductSearch, formatNumber,
    openNew, openEdit, closeForm, setField, setLine, removeLine, save, openDetail, act, addAdjustment, askConfirm, closeConfirm, runConfirmed, openProducts, searchProducts, pickProduct
  };
};
