import { useCallback, useEffect, useRef, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { orderCustomerPath } from './restaurantCustomerRules';
import { buildJobs, printJobs } from './restaurantPrinting';
import {
  BASE_PATH, MENU_REFRESH_MS, canMoveLines, moveLinesPath, moveTargets, PENDING_DELIVERY_PARAMS, SOLD_OUT_RESET_PATH, buildDeliveryBody, deliveryPath, isTakeout, nextDeliveryState, validateDeliveryForm, discountPath, validateDiscount, applySoldOut, buildLinePayload, clearSoldOut, hasSoldOut, soldOutPath, defaultSelection, freeTables, isValidQty, isValidReason, needsSheet, normalizeMenu, normalizeZones, selectionProblems, toggleOption, validateHeader
} from './restaurantRules';

const WAITER_KEY = 'mw_restaurant_waiter';
const FAVORITES = 'favorites';
const REFRESH_MS = 20000;

// Pantalla táctil del restaurante (SPEC ERP-CRM-22, entrega 1). El back decide precios, totales y reglas; aquí solo se valida lo básico para no llamar de más.
// Cada operación devuelve el pedido completo y se reemplaza el que está en pantalla (una respuesta vieja nunca pisa a otra más nueva: se numeran).
export const useRestaurant = ({ setLoading }) => {
  const [menu, setMenu] = useState(normalizeMenu(undefined));
  const [zones, setZones] = useState([]);
  const [waiters, setWaiters] = useState([]);
  const [counterOrders, setCounterOrders] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [deliveryForm, setDeliveryForm] = useState(null); // { customerName, phone, address, notes, sendForm }
  const [waiterId, setWaiterIdState] = useState(() => Number(localStorage.getItem(WAITER_KEY)) || 0);
  const [order, setOrder] = useState(null);
  const [category, setCategory] = useState(FAVORITES);
  const [sheet, setSheet] = useState(null); // { item, line, selected, qty, note, sent }
  const [moveOpen, setMoveOpen] = useState(false);
  const [reasonDialog, setReasonDialog] = useState(null); // { kind: 'void' | 'line', line }
  const [reason, setReason] = useState('');
  const [sendReason, setSendReason] = useState(false);
  const [busy, setBusy] = useState(false);
  const [soldOutMode, setSoldOutMode] = useState(false);
  const [discount, setDiscount] = useState(null); // { line, percent, reason }
  const [moveLines, setMoveLines] = useState(null); // { targetId, lineIds }
  const latest = useRef(0);

  const fail = (fallbackKey) => (err) => { setBusy(false); notifyError(err, fallbackKey); };

  const loadHome = useCallback(() => {
    request.GET(`${BASE_PATH}/tables`, (res) => setZones(normalizeZones(res?.data)), () => {});
    request.GET(buildUrl(`${BASE_PATH}/orders`, { state: 'OPEN' }), (res) => setCounterOrders((Array.isArray(res?.data) ? res.data : []).filter(isTakeout)), () => {});
    request.GET(buildUrl(`${BASE_PATH}/orders`, PENDING_DELIVERY_PARAMS), (res) => setDeliveries(Array.isArray(res?.data) ? res.data : []), () => {});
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
    // Las promociones por horario empiezan y terminan solas: el menú se vuelve a pedir cada 5 minutos (sin tocar la categoría elegida).
    const menuTimer = setInterval(() => request.GET(`${BASE_PATH}/menu`, (res) => setMenu(normalizeMenu(res?.data)), () => {}), MENU_REFRESH_MS);
    return () => { clearInterval(timer); clearInterval(menuTimer); };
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
    request.POST(`${BASE_PATH}/orders`, data, applyOrder, fail('page.restaurant.msg.error'), false);
  };

  const loadOrder = (id) => {
    setBusy(true);
    request.GET(`${BASE_PATH}/orders/${id}`, applyOrder, fail('page.restaurant.msg.error'));
  };

  const openTable = (table) => (table.order ? loadOrder(table.order.id) : openOrder({ tableId: table.id, waiterId }));
  const openCounter = () => openOrder({ tableId: 0, serviceType: 'TAKEOUT', waiterId });

  // Domicilio: nombre, teléfono y dirección obligatorios; el pedido se abre ya en PREPARING y avanza con `advanceDelivery`.
  const openDeliveryForm = () => setDeliveryForm({ customerName: '', phone: '', address: '', notes: '', sendForm: false });
  const setDeliveryField = (field, value) => setDeliveryForm((current) => (current ? { ...current, [field]: value } : current));
  const closeDeliveryForm = () => setDeliveryForm(null);
  const deliveryErrors = deliveryForm ? validateDeliveryForm(deliveryForm) : {};
  const confirmDeliveryForm = () => {
    if (!deliveryForm || busy) return;
    if (Object.keys(deliveryErrors).length > 0) { setDeliveryForm((current) => ({ ...current, sendForm: true })); return; }
    const body = buildDeliveryBody(deliveryForm, waiterId);
    setDeliveryForm(null);
    openOrder(body);
  };
  const advanceDelivery = (delivery) => {
    const next = nextDeliveryState(delivery.deliveryState);
    if (!next || busy) return;
    setBusy(true);
    request.PUT(deliveryPath(delivery.id), { state: next }, (res) => { setBusy(false); if (order && order.id === delivery.id) applyOrder(res); loadHome(); }, fail('page.restaurant.msg.error'), false);
  };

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
    request.PUT(`${BASE_PATH}/orders/${order.id}`, next, applyOrder, fail('page.restaurant.msg.error'), false);
  };

  // Identificar (o quitar con 0) al cliente del pedido; el back pone su nombre y teléfono.
  const setOrderCustomer = (customerId) => {
    if (!order) return;
    setBusy(true);
    request.PUT(orderCustomerPath(order.id), { customerId }, applyOrder, fail('page.restaurant.msg.error'), false);
  };

  const changeWaiter = (value) => {
    setWaiterId(value);
    if (order) updateHeader({ waiterId: Number(value) || 0 });
  };

  // ---- líneas
  const postLine = (payload) => {
    setBusy(true);
    request.POST(`${BASE_PATH}/orders/${order.id}/lines`, payload, applyOrder, fail('page.restaurant.msg.error'), false);
  };

  // Agotados: en este modo tocar un botón lo marca o lo reactiva; fuera del modo un botón agotado no se puede agregar.
  const toggleSoldOut = (item) => {
    if (busy) return;
    setBusy(true);
    request.PUT(soldOutPath(item.id), { soldOut: !item.soldOut }, (res) => { setBusy(false); setMenu((current) => applySoldOut(current, item.id, Boolean(res?.data?.soldOut))); }, fail('page.restaurant.msg.error'), false);
  };

  const resetSoldOut = () => {
    if (busy) return;
    setBusy(true);
    request.PUT(SOLD_OUT_RESET_PATH, {}, () => { setBusy(false); setMenu((current) => clearSoldOut(current)); }, fail('page.restaurant.msg.error'), false);
  };

  // Descuentos y cortesías (privilegio 99.10.001): el back recalcula el total de la línea y devuelve el pedido.
  const openDiscount = (line) => setDiscount({ line, percent: line.discountPercent > 0 ? String(line.discountPercent) : '', reason: line.discountReason || '', sendForm: false });
  const setDiscountField = (field, value) => setDiscount((current) => (current ? { ...current, [field]: value } : current));
  const closeDiscount = () => setDiscount(null);
  const discountError = discount ? validateDiscount(discount) : null;
  const sendDiscount = (percent, reason) => {
    setBusy(true);
    request.PUT(discountPath(order.id, discount.line.id), percent > 0 ? { percent, reason: String(reason).trim() } : { percent: 0 }, (res) => { setDiscount(null); applyOrder(res); }, fail('page.restaurant.msg.error'), false);
  };
  const confirmDiscount = () => {
    if (!discount || busy) return;
    if (discountError) { setDiscount((current) => ({ ...current, sendForm: true })); return; }
    sendDiscount(Number(discount.percent), discount.reason);
  };
  const removeDiscount = () => { if (discount && !busy) sendDiscount(0, ''); };

  // Mover líneas a otro pedido abierto: todas (unir mesas) o algunas (separar la cuenta). Si el pedido de origen se queda sin líneas el back lo anula y se vuelve al inicio.
  const openMoveLines = () => { if (order && order.lines.length > 0) setMoveLines({ targetId: 0, lineIds: order.lines.map((line) => line.id) }); };
  const closeMoveLines = () => setMoveLines(null);
  const chooseMoveTarget = (targetId) => setMoveLines((current) => (current ? { ...current, targetId } : current));
  const toggleMoveLine = (id) => setMoveLines((current) => (current ? { ...current, lineIds: current.lineIds.includes(id) ? current.lineIds.filter((x) => x !== id) : [...current.lineIds, id] } : current));
  const targets = moveLines && order ? moveTargets({ zones, counterOrders, deliveries, currentId: order.id }) : [];
  const confirmMoveLines = () => {
    if (!order || !moveLines || busy || !canMoveLines(moveLines)) return;
    setBusy(true);
    request.POST(moveLinesPath(order.id), { toOrderId: moveLines.targetId, lineIds: moveLines.lineIds }, (res) => {
      setMoveLines(null);
      if (res?.data && res.data.state === 'OPEN') applyOrder(res);
      else { setBusy(false); setOrder(null); loadHome(); }
    }, fail('page.restaurant.msg.error'), false);
  };

  const addItem = (item) => {
    if (soldOutMode) { toggleSoldOut(item); return; }
    if (!order || busy || item.soldOut) return;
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
    if (sheet.line) request.PUT(`${BASE_PATH}/orders/${order.id}/lines/${sheet.line.id}`, { qty: payload.qty, note: payload.note, options: payload.options }, done, fail('page.restaurant.msg.error'), false);
    else request.POST(`${BASE_PATH}/orders/${order.id}/lines`, payload, done, fail('page.restaurant.msg.error'), false);
  };

  const removeLine = (line, reasonText) => {
    setBusy(true);
    const url = buildUrl(`${BASE_PATH}/orders/${order.id}/lines/${line.id}`, reasonText ? { reason: reasonText } : {});
    request.DELETE(url, applyOrder, fail('page.restaurant.msg.error'), false);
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
    request.PUT(`${BASE_PATH}/orders/${order.id}/lines/${line.id}`, { qty }, applyOrder, fail('page.restaurant.msg.error'), false);
  };

  const requestRemove = (line) => (line.sent ? setReasonDialog({ kind: 'line', line }) : removeLine(line));

  // ---- mover y anular
  const moveTo = (tableId) => {
    setMoveOpen(false);
    setBusy(true);
    request.PUT(`${BASE_PATH}/orders/${order.id}/move`, { tableId }, applyOrder, fail('page.restaurant.msg.error'), false);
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
      request.DELETE(buildUrl(`${BASE_PATH}/orders/${order.id}`, { reason: reason.trim() }), () => { setBusy(false); setOrder(null); loadHome(); }, fail('page.restaurant.msg.error'), false);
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
    if (result.errors.length > 0) createNotification('warning', 'page.restaurant.comanda.printError', 'alert.warning.title');
  };

  const sendComanda = () => {
    setBusy(true);
    request.POST(`${BASE_PATH}/orders/${order.id}/send`, {}, async (res) => {
      await printComanda(res.data);
      setBusy(false);
      loadOrder(order.id);
    }, fail('page.restaurant.msg.error'), false);
  };

  const reprintComanda = () => {
    setBusy(true);
    request.GET(`${BASE_PATH}/orders/${order.id}/reprint`, async (res) => { await printComanda(res.data); setBusy(false); }, fail('page.restaurant.msg.error'));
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
    moveLines, moveTargets: targets, openMoveLines, closeMoveLines, chooseMoveTarget, toggleMoveLine, confirmMoveLines, canMoveSelected: moveLines ? canMoveLines(moveLines) : false,
    deliveries, deliveryForm, deliveryErrors, openDeliveryForm, setDeliveryField, closeDeliveryForm, confirmDeliveryForm, advanceDelivery,
    reloadHome: loadHome, applyOrder, openTable, openCounter, loadOrder, leaveOrder, updateHeader, setOrderCustomer, changeWaiter, finishPaid, sendComanda, reprintComanda,
    discount, discountError, openDiscount, setDiscountField, closeDiscount, confirmDiscount, removeDiscount,
    soldOutMode, setSoldOutMode, anySoldOut: hasSoldOut(menu), resetSoldOut,
    addItem, editLine, changeQty, requestRemove, requestVoid
  };
};

export default useRestaurant;
