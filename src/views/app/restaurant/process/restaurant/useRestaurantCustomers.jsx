import { useEffect, useRef, useState } from 'react';
import { request, buildUrl } from '@Helpers/core';
import { CUSTOMERS_PATH, CUSTOMER_TYPES_PATH, SEARCH_DELAY_MS, buildNewCustomerBody, canSearch, emptyNewCustomer, normalizeCustomers, normalizeTypes, validateNewCustomer } from './restaurantCustomerRules';

// Selector de cliente del restaurante: búsqueda en el servidor (nombre, RTN/DNI o teléfono, con retraso y sin que una respuesta vieja pise a una nueva) y alta rápida.
// `openPicker(onPick)`: quien lo abre decide qué hace con el cliente elegido (el pedido, un domicilio o una reservación).
export const useRestaurantCustomers = () => {
  const [open, setOpen] = useState(false);
  const [search, setSearchState] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [types, setTypes] = useState([]);
  const [form, setForm] = useState(null); // alta rápida
  const [busy, setBusy] = useState(false);
  const pick = useRef(null);
  const latest = useRef(0);
  const timer = useRef(null);

  useEffect(() => () => { clearTimeout(timer.current); latest.current += 1; }, []);

  const runSearch = (text) => {
    latest.current += 1;
    const id = latest.current;
    if (!canSearch(text)) { setResults([]); setSearching(false); return; }
    setSearching(true);
    request.GET(buildUrl(CUSTOMERS_PATH, { search: text.trim(), limit: 20 }), (res) => { if (id === latest.current) { setResults(normalizeCustomers(res?.data)); setSearching(false); } }, () => { if (id === latest.current) setSearching(false); });
  };

  const setSearch = (text) => {
    setSearchState(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => runSearch(text), SEARCH_DELAY_MS);
  };

  const openPicker = (onPick, initial = '') => {
    pick.current = onPick;
    setOpen(true); setForm(null); setSearchState(initial); setResults([]);
    if (types.length === 0) request.GET(CUSTOMER_TYPES_PATH, (res) => setTypes(normalizeTypes(res?.data)), () => {});
    if (canSearch(initial)) runSearch(initial);
  };
  const close = () => { setOpen(false); setForm(null); clearTimeout(timer.current); latest.current += 1; };
  const choose = (customer) => { const handler = pick.current; close(); if (handler) handler(customer); };

  const newCustomer = () => setForm(emptyNewCustomer(types.length === 1 ? types[0].id : 0, canSearch(search) && !/\d{4}/.test(search) ? search.trim() : ''));
  const cancelNew = () => setForm(null);
  const setField = (field, value) => setForm((current) => (current ? { ...current, [field]: value } : current));
  const errors = form ? validateNewCustomer(form) : {};
  const saveNew = () => {
    if (!form || busy) return;
    if (Object.keys(errors).length > 0) { setForm((current) => ({ ...current, sendForm: true })); return; }
    setBusy(true);
    request.POST(CUSTOMERS_PATH, buildNewCustomerBody(form), (res) => { setBusy(false); const [created] = normalizeCustomers([res?.data]); if (created) choose(created); }, () => setBusy(false), true);
  };

  return { open, openPicker, close, search, setSearch, results, searching, types, form, newCustomer, cancelNew, setField, errors, saveNew, busy, choose };
};

export default useRestaurantCustomers;
