import { useCallback, useEffect, useRef, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { autoReceiptEnabled, printTicketReceipt } from './printTicketReceipt';
import {
  BASE_PATH, PAYMENT_METHODS_PATH, allLineIds, buildPayBody, buildRows, defaultMode, lineIdsParam, normalizeSettings, refillCash, parseTipSuggested, splitLinePath, splitQtyParts, tipFor, toggleLine, validateCheckout
} from './restaurantPayRules';

import { maxRedeemPoints, normalizeLoyalty, validateRedeem } from './restaurantLoyaltyRules';

const EMPTY_TIP = { amount: '', methodId: 0 };

// Cobro del restaurante (SPEC ERP-CRM-22, entrega 2): sesión de caja del POS, configuración, formas de pago, líneas a cobrar (toda la cuenta o una parte), vista previa con el total exacto
// que calcula el back y el cobro como ticket o factura. Una vista previa vieja nunca pisa a una más nueva.
export const useRestaurantPay = ({ order, onPaid, onOrderChanged }) => {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [settings, setSettings] = useState(normalizeSettings(undefined));
  const [methods, setMethods] = useState([]);
  const [selected, setSelected] = useState([]);
  const [mode, setMode] = useState('');
  const [rows, setRows] = useState([]);
  const [receivedValue, setReceivedValue] = useState('');
  const [tip, setTip] = useState(EMPTY_TIP);
  const [customer, setCustomer] = useState({ name: '', dni: '' });
  const [notes, setNotes] = useState('');
  const [preview, setPreview] = useState(null);
  const [sendForm, setSendForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [split, setSplit] = useState(null);
  const [redeemInput, setRedeemInput] = useState('');
  const [redeemApplied, setRedeemApplied] = useState(0); // puntos que ya se aplicaron a la vista previa
  const latest = useRef(0);
  const lines = order ? order.lines : [];
  const total = preview ? preview.total : 0;

  const loadPreview = useCallback((ids, currentLines) => {
    if (!order || ids.length === 0) { setPreview(null); return; }
    latest.current += 1;
    const id = latest.current;
    const params = { sessionId: session?.session?.id, lineIds: lineIdsParam(currentLines, ids).join(','), ...(redeemApplied > 0 ? { redeemPoints: redeemApplied } : {}) };
    request.GET(buildUrl(`${BASE_PATH}/orders/${order.id}/payPreview`, params), (res) => {
      if (id !== latest.current) return;
      setPreview(res?.data || null);
      setRows((current) => refillCash(current, res?.data?.total ?? 0));
    }, (err) => {
      if (id !== latest.current) return;
      setPreview(null);
      if (redeemApplied > 0) { setRedeemApplied(0); notifyError(err, 'page.restaurant.msg.error'); }
    });
  }, [order, session, redeemApplied]);

  const openPay = () => {
    if (!order || lines.length === 0) return;
    setResult(null);
    setSendForm(false);
    setSelected(allLineIds(lines));
    setReceivedValue('');
    setTip(EMPTY_TIP);
    setCustomer({ name: order.customerName || '', dni: '', identified: Number(order.customerId) > 0 });
    setNotes('');
    setPreview(null);
    setSplit(null);
    setRedeemInput('');
    setRedeemApplied(0);
    setOpen(true);
    request.GET(`${BASE_PATH}/session`, (res) => setSession(res?.data || null), () => setSession(null));
    request.GET(`${BASE_PATH}/settings`, (res) => { const next = normalizeSettings(res?.data); setSettings(next); setMode(defaultMode(next)); }, () => {});
    request.GET(PAYMENT_METHODS_PATH, (res) => { const list = Array.isArray(res?.data) ? res.data : []; setMethods(list); setRows(buildRows(list, 0)); }, () => setMethods([]));
  };

  // La vista previa se pide al elegir la sesión y cada vez que cambia la selección de líneas.
  useEffect(() => {
    if (open && session) loadPreview(selected, lines);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, session, selected, redeemApplied]);

  // Propina sugerida: porcentajes de la configuración; elegir uno llena el monto con el total que se cobra (con la forma de pago en efectivo si aún no hay una).
  const tipPercents = parseTipSuggested(settings.tipSuggested) || [];
  const suggestTip = (percent) => setTip((current) => ({ amount: String(tipFor(total, percent)), methodId: current.methodId || methods.find((m) => m.isDefault)?.id || 0 }));
  const clearTip = () => setTip(EMPTY_TIP);

  // Puntos: el saldo y lo que se ganaría vienen en la vista previa; canjear se valida aquí (entero, mínimo, saldo, no cubrir todo el cobro) y recién entonces se pide la vista previa con el canje.
  const loyalty = normalizeLoyalty(preview?.loyalty);
  const redeemBase = { balance: loyalty.balance, pointValue: loyalty.pointValue, minRedeem: loyalty.minRedeem, total: preview ? preview.total + (preview.loyalty?.redeemValue || 0) : 0 };
  const redeemCheck = redeemInput === '' ? null : validateRedeem(redeemInput, redeemBase);
  const redeemMax = maxRedeemPoints(redeemBase);
  const applyRedeem = () => { if (redeemCheck && redeemCheck.ok) setRedeemApplied(redeemCheck.points); };
  const useMaxRedeem = () => { if (redeemMax > 0) setRedeemInput(String(redeemMax)); };
  const clearRedeem = () => { setRedeemInput(''); setRedeemApplied(0); };

  const closePay = () => setOpen(false);
  const toggle = (id) => setSelected((current) => toggleLine(current, id));
  const selectAll = () => setSelected(allLineIds(lines));
  const setRowValue = (id, value) => setRows((current) => current.map((row) => (row.id === id ? { ...row, value } : row)));
  const setRowReference = (id, reference) => setRows((current) => current.map((row) => (row.id === id ? { ...row, reference } : row)));

  const error = validateCheckout({ hasSession: Boolean(session), selectedCount: selected.length, mode, settings, rows, total, receivedValue, tip, customerName: customer.name, methods });
  const canPay = Boolean(preview) && !busy;

  const submit = () => {
    setSendForm(true);
    if (error) { createNotification('warning', error, 'alert.warning.title'); return; }
    const body = buildPayBody({ sessionId: session.session.id, mode, lines, selected, rows, receivedValue, tip, customerName: customer.name, customerDNI: customer.dni, notes, redeemPoints: redeemApplied });
    setBusy(true);
    request.POST(`${BASE_PATH}/orders/${order.id}/pay`, body, (res) => { setBusy(false); setResult(res?.data || null); if (res?.data?.kind === 'TICKET' && res.data.ticketId && autoReceiptEnabled()) printTicketReceipt(res.data.ticketId); }, (err) => { setBusy(false); notifyError(err, 'page.restaurant.msg.error'); }, false);
  };

  // Dividir una línea en partes iguales: el back parte la línea (mismo precio y opciones) y devuelve el pedido; se vuelven a elegir todas las líneas.
  const startSplit = (line) => setSplit({ lineId: line.id, qty: line.qty, count: 2 });
  const setSplitCount = (count) => setSplit((current) => (current ? { ...current, count } : current));
  const cancelSplit = () => setSplit(null);
  const splitParts = split ? splitQtyParts(split.qty, split.count) : [];
  const confirmSplit = () => {
    if (!split || splitParts.length === 0 || busy) return;
    setBusy(true);
    request.POST(splitLinePath(order.id, split.lineId), { parts: splitParts }, (res) => {
      setBusy(false);
      setSplit(null);
      if (res?.data) { onOrderChanged(res); setSelected(allLineIds(res.data.lines)); }
    }, (err) => { setBusy(false); notifyError(err, 'page.restaurant.msg.error'); }, false);
  };

  const finish = () => { const data = result; setOpen(false); setResult(null); if (data) onPaid(data); };

  return {
    open, openPay, closePay, session, settings, methods, mode, setMode, selected, toggle, selectAll, rows, setRowValue, setRowReference, receivedValue, setReceivedValue, tip, setTip,
    loyalty, redeemInput, setRedeemInput, redeemCheck, redeemMax, redeemApplied, applyRedeem, useMaxRedeem, clearRedeem,
    tipPercents, suggestTip, clearTip, customer, setCustomer, notes, setNotes, preview, total, sendForm, busy, canPay, error, submit, result, finish,
    split, splitParts, startSplit, setSplitCount, cancelSplit, confirmSplit
  };
};

export default useRestaurantPay;
