import { useRef, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { WASTE_PATH, addLine, buildBody, emptyForm, lineTotal, removeLine, setQty, validateForm } from './restaurantWasteRules';
import { localDate } from './restaurantReservationRules';

// Mermas del restaurante: lista del día, registro (almacén, motivo, productos con su cantidad) y anulación con motivo. El back contabiliza la salida de inventario como una requisición al gasto.
export const useRestaurantWaste = () => {
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState({ configured: true, wasteStoreName: '', stores: [], reasons: [] });
  const [date, setDateState] = useState(localDate());
  const [list, setList] = useState([]);
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState(null);
  const [search, setSearchState] = useState('');
  const [results, setResults] = useState([]);
  const [voiding, setVoiding] = useState(null); // { id, reason }
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);

  const load = (day = date) => request.GET(buildUrl(WASTE_PATH, { date: day }), (res) => setList(Array.isArray(res?.data) ? res.data : []), () => setList([]));
  const fail = (err) => { setBusy(false); notifyError(err, 'page.restaurant.msg.error'); };

  const openWaste = () => {
    setOpen(true); setForm(null); setDetail(null); setVoiding(null); setDateState(localDate()); load(localDate());
    request.GET(`${WASTE_PATH}/config`, (res) => setConfig(res?.data || { configured: false, stores: [], reasons: [] }), () => {});
  };
  const close = () => { setOpen(false); setForm(null); setDetail(null); setVoiding(null); };
  const setDate = (day) => { setDateState(day); if (/^\d{4}-\d{2}-\d{2}$/.test(day)) load(day); };

  const newWaste = () => { setForm(emptyForm()); setSearchState(''); setResults([]); };
  const cancelForm = () => setForm(null);
  const setField = (field, value) => setForm((current) => (current ? { ...current, [field]: value, ...(field === 'storeId' ? { lines: [] } : {}) } : current));
  const errors = form ? validateForm(form) : {};

  // Búsqueda de productos del almacén elegido (en el servidor); una respuesta vieja nunca pisa a una más nueva.
  const setSearch = (text) => {
    setSearchState(text);
    if (!form || !(Number(form.storeId) > 0)) return;
    latest.current += 1;
    const id = latest.current;
    request.GET(buildUrl(`${WASTE_PATH}/products`, { storeId: form.storeId, search: text, limit: 20 }), (res) => { if (id === latest.current) setResults(Array.isArray(res?.data) ? res.data : []); }, () => {});
  };
  const pickProduct = (product) => setForm((current) => ({ ...current, lines: addLine(current.lines, product) }));
  const changeQty = (productCode, qty) => setForm((current) => ({ ...current, lines: setQty(current.lines, productCode, qty) }));
  const dropLine = (productCode) => setForm((current) => ({ ...current, lines: removeLine(current.lines, productCode) }));

  const save = () => {
    if (!form || busy) return;
    if (Object.keys(errors).length > 0) { setForm((current) => ({ ...current, sendForm: true })); return; }
    setBusy(true);
    request.POST(WASTE_PATH, buildBody(form), () => { setBusy(false); setForm(null); load(date); }, fail, true);
  };

  const showDetail = (row) => request.GET(`${WASTE_PATH}/${row.id}`, (res) => setDetail(res?.data || null), fail);
  const closeDetail = () => setDetail(null);
  const askVoid = (row) => setVoiding({ id: row.id, reason: '' });
  const setVoidReason = (reason) => setVoiding((current) => (current ? { ...current, reason } : current));
  const cancelVoid = () => setVoiding(null);
  const voidReasonOk = Boolean(voiding) && voiding.reason.trim().length >= 3 && voiding.reason.trim().length <= 120;
  const confirmVoid = () => {
    if (!voiding || !voidReasonOk || busy) return;
    setBusy(true);
    request.DELETE(buildUrl(`${WASTE_PATH}/${voiding.id}`, { reason: voiding.reason.trim() }), () => { setBusy(false); setVoiding(null); setDetail(null); load(date); }, fail, true);
  };

  return {
    open, openWaste, close, config, date, setDate, list, form, newWaste, cancelForm, setField, errors, search, setSearch, results, pickProduct, changeQty, dropLine, estimated: form ? lineTotal(form.lines) : 0,
    save, busy, detail, showDetail, closeDetail, voiding, askVoid, setVoidReason, cancelVoid, voidReasonOk, confirmVoid
  };
};

export default useRestaurantWaste;
