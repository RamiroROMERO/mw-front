import { useCallback, useEffect, useRef, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { buildJobs, printJobs } from './cafeteriaPrinting';
import {
  BASE_PATH, buildLinePayload, defaultSelection, freeTables, isValidQty, isValidReason, needsSheet, normalizeMenu, normalizeZones, selectionProblems, toggleOption, validateHeader
} from './cafeteriaRules';

const WAITER_KEY = 'mw_cafeteria_waiter';
const FAVORITES = 'favorites';
const REFRESH_MS = 20000;

// Pantalla táctil de la cafetería (SPEC ERP-CRM-22, entrega 1). El back decide precios, totales y reglas; aquí solo se valida lo básico para no llamar de más.
// Cada operación devuelve el pedido completo y se reemplaza el que está en pantalla (una respuesta vieja nunca pisa a otra más nueva: se numeran).
export const useCafeteria = ({ setLoading }) => {
  const [menu, setMenu] = useState(normalizeMenu(undefined));
  const [zones, setZones] = useState([]);
  const [waiters, setWaiters] = useState([]);
  const [counterOrders, setCounterOrders] = useState([]);
  const [waiterId, setWaiterIdState] = useState(() => Number(localStorage.getItem(WAITER_KEY)) || 0);
  const [order, setOrder] = useState(null);
  const [category, setCategory] = useState(FAVORITES);
  const [sheet, setSheet] = useState(null); // { item, line, selected, qty, note, sent }
  const [moveOpen, setMoveOpen] = useState(false);
  const [reasonDialog, setReasonDialog] = useState(null); // { kind: 'void' | 'line', line }
  const [reason, setReason] = useState('');
  const [sendReason, setSendReason] = useState(false);
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);

  const fail = (fallbackKey) => (err) => { setBusy(false); notifyError(err, fallbackKey); };

  const loadHome = useCallback(() => {
    request.GET(`${BASE_PATH}/tables`, (res) => setZones(normalizeZones(res?.data)), () => {});
    request.GET(buildUrl(`${BASE_PATH}/orders`, { state: 'OPEN' }), (res) => setCounterOrders((Array.isArray(res?.data) ? res.data : []).filter((o) => o.tableId === 0)), () => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    request.GET(`${BASE_PATH}/menu`, (res) => {
      const next = normalizeMenu(res?.data);
      setMenu(next);
      setCategory(next.favorites.length > 0 ? FAVORITES : (next.categories[0]?.id ?? FAVORITES));
      setLoading(false);
    }, () => setLoading(false));
    request.GET(`${BASE_PATH}/waiters`, (res) => setWaiters(Array.isArray(res?.data) ? res.data : []), () => {});
    loadHome();
    const timer = setInterval(loadHome, REFRESH_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setWaiterId = (value) => {
    const id = Number(value) || 0;
    setWaiterIdState(id);
    localStorage.setItem(WAITER_KEY, String(id));
  };

  const applyOrder = (res) => {
    latest.current += 1;
    setOrder(res?.data || null);
    setBusy(false);
  };

  // ---- pedido
  const openOrder = (data) => {
    setBusy(true);
    request.POST(`${BASE_PATH}/orders`, data, applyOrder, fail('page.cafeteria.msg.error'), false);
  };

  const loadOrder = (id) => {
    setBusy(true);
    request.GET(`${BASE_PATH}/orders/${id}`, applyOrder, fail('page.cafeteria.msg.error'));
  };

  const openTable = (table) => (table.order ? loadOrder(table.order.id) : openOrder({ tableId: table.id, waiterId }));
  const openCounter = () => openOrder({ tableId: 0, waiterId });

  const leaveOrder = () => {
    const current = order;
    setOrder(null);
    setSheet(null);
    // Un pedido vacío no se deja ocupando la mesa: se libera solo (sin motivo, porque no tiene líneas).
    if (current && current.lines.length === 0) {
      request.DELETE(`${BASE_PATH}/orders/${current.id}`, loadHome, loadHome, false);
    } else {
      loadHome();
    }
  };

  const updateHeader = (changes) => {
    if (!order) return;
    const next = { customerName: order.customerName, waiterId: order.waiterId, notes: order.notes, ...changes };
    if (Object.keys(validateHeader(next)).length > 0) return;
    setBusy(true);
    request.PUT(`${BASE_PATH}/orders/${order.id}`, next, applyOrder, fail('page.cafeteria.msg.error'), false);
  };

  const changeWaiter = (value) => {
    setWaiterId(value);
    if (order) updateHeader({ waiterId: Number(value) || 0 });
  };

  // ---- líneas
  const postLine = (payload) => {
    setBusy(true);
    request.POST(`${BASE_PATH}/orders/${order.id}/lines`, payload, applyOrder, fail('page.cafeteria.msg.error'), false);
  };

  const addItem = (item) => {
    if (!order || busy) return;
    if (needsSheet(item)) {
      setSheet({ item, line: null, selected: defaultSelection(item.groups), qty: 1, note: '' });
    } else {
      postLine(buildLinePayload({ itemId: item.id, qty: 1, note: '', selected: [] }));
    }
  };

  const editLine = (line) => {
    const item = [...menu.categories.flatMap((c) => c.items)].find((i) => i.id === line.itemId);
    if (!item) return;
    setSheet({ item, line, selected: line.options.map((o) => o.optionId), qty: line.qty, note: line.note });
  };

  const sheetToggle = (groupId, optionId) => setSheet((s) => ({ ...s, selected: toggleOption(s.item.groups, s.selected, groupId, optionId) }));
  const sheetQty = (delta) => setSheet((s) => ({ ...s, qty: Math.max(1, Math.min(999, Number(s.qty) + delta)) }));
  const sheetNote = (note) => setSheet((s) => ({ ...s, note }));
  const closeSheet = () => setSheet(null);

  const sheetProblems = sheet ? selectionProblems(sheet.item.groups, sheet.selected) : [];
  const sheetValid = Boolean(sheet) && sheetProblems.length === 0 && isValidQty(sheet.qty) && String(sheet.note || '').length <= 120;

  const confirmSheet = () => {
    if (!sheet || !sheetValid) return;
    const payload = buildLinePayload({ itemId: sheet.item.id, qty: sheet.qty, note: sheet.note, selected: sheet.selected });
    setBusy(true);
    const done = (res) => { setSheet(null); applyOrder(res); };
    if (sheet.line) request.PUT(`${BASE_PATH}/orders/${order.id}/lines/${sheet.line.id}`, { qty: payload.qty, note: payload.note, options: payload.options }, done, fail('page.cafeteria.msg.error'), false);
    else request.POST(`${BASE_PATH}/orders/${order.id}/lines`, payload, done, fail('page.cafeteria.msg.error'), false);
  };

  const removeLine = (line, reasonText) => {
    setBusy(true);
    const url = buildUrl(`${BASE_PATH}/orders/${order.id}/lines/${line.id}`, reasonText ? { reason: reasonText } : {});
    request.DELETE(url, applyOrder, fail('page.cafeteria.msg.error'), false);
  };

  const changeQty = (line, delta) => {
    if (busy) return;
    const qty = Number(line.qty) + delta;
    if (qty <= 0) {
      if (line.sent) setReasonDialog({ kind: 'line', line });
      else removeLine(line);
      return;
    }
    setBusy(true);
    request.PUT(`${BASE_PATH}/orders/${order.id}/lines/${line.id}`, { qty }, applyOrder, fail('page.cafeteria.msg.error'), false);
  };

  const requestRemove = (line) => (line.sent ? setReasonDialog({ kind: 'line', line }) : removeLine(line));

  // ---- mover y anular
  const moveTo = (tableId) => {
    setMoveOpen(false);
    setBusy(true);
    request.PUT(`${BASE_PATH}/orders/${order.id}/move`, { tableId }, applyOrder, fail('page.cafeteria.msg.error'), false);
  };

  const requestVoid = () => {
    if (!order) return;
    if (order.lines.length === 0) { leaveOrder(); return; }
    setReason('');
    setSendReason(false);
    setReasonDialog({ kind: 'void' });
  };

  const confirmReason = () => {
    setSendReason(true);
    if (!isValidReason(reason)) return;
    const dialog = reasonDialog;
    setReasonDialog(null);
    if (dialog.kind === 'line') { removeLine(dialog.line, reason.trim()); } else {
      setBusy(true);
      request.DELETE(buildUrl(`${BASE_PATH}/orders/${order.id}`, { reason: reason.trim() }), () => { setBusy(false); setOrder(null); loadHome(); }, fail('page.cafeteria.msg.error'), false);
    }
    setReason('');
    setSendReason(false);
  };

  // Después de cobrar: si el pedido quedó sin líneas se vuelve al inicio; si no (se cobró una parte), se recarga para ver lo que falta.
  const finishPaid = (paid) => {
    if (paid && paid.orderClosed) { setOrder(null); loadHome(); } else if (order) loadOrder(order.id);
  };

  // Comanda (entrega 3): enviar lo nuevo a las estaciones e imprimirla; reimprimir lo ya enviado. Si la impresión falla el pedido igual queda enviado y se avisa.
  const printComanda = async (comanda) => {
    const result = await printJobs(buildJobs(comanda, { withLabels: localStorage.getItem('cft_print_labels') === '1' }));
    if (result.errors.length > 0) createNotification('warning', 'page.cafeteria.comanda.printError', 'alert.warning.title');
  };

  const sendComanda = () => {
    setBusy(true);
    request.POST(`${BASE_PATH}/orders/${order.id}/send`, {}, async (res) => {
      await printComanda(res.data);
      setBusy(false);
      loadOrder(order.id);
    }, fail('page.cafeteria.msg.error'), false);
  };

  const reprintComanda = () => {
    setBusy(true);
    request.GET(`${BASE_PATH}/orders/${order.id}/reprint`, async (res) => { await printComanda(res.data); setBusy(false); }, fail('page.cafeteria.msg.error'));
  };

  const cancelReason = () => { setReasonDialog(null); setReason(''); setSendReason(false); };

  // Icono de la categoría del botón: se muestra cuando el producto no tiene imagen propia.
  const iconOf = (item) => (menu.categories.find((cat) => cat.id === item.categoryId) || {}).icon || '';

  const visibleItems = category === FAVORITES
    ? menu.favorites
    : (menu.categories.find((c) => c.id === category)?.items || []);

  return {
    iconOf, menu, zones, waiters, counterOrders, waiterId, order, category, setCategory, visibleItems, FAVORITES, busy,
    sheet, sheetProblems, sheetValid, sheetToggle, sheetQty, sheetNote, closeSheet, confirmSheet,
    moveOpen, setMoveOpen, moveTo, freeTables: freeTables(zones),
    reasonDialog, reason, setReason, sendReason, confirmReason, cancelReason,
    openTable, openCounter, loadOrder, leaveOrder, updateHeader, changeWaiter, finishPaid, sendComanda, reprintComanda,
    addItem, editLine, changeQty, requestRemove, requestVoid
  };
};

export default useCafeteria;
