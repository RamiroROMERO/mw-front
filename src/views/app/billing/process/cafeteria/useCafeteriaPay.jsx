import { useCallback, useEffect, useRef, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { autoReceiptEnabled, printTicketReceipt } from './printTicketReceipt';
import {
  BASE_PATH, PAYMENT_METHODS_PATH, allLineIds, buildPayBody, buildRows, defaultMode, lineIdsParam, normalizeSettings, refillCash, toggleLine, validateCheckout
} from './cafeteriaPayRules';

const EMPTY_TIP = { amount: '', methodId: 0 };

// Cobro de la cafetería (SPEC ERP-CRM-22, entrega 2): sesión de caja del POS, configuración, formas de pago, líneas a cobrar (toda la cuenta o una parte), vista previa con el total exacto
// que calcula el back y el cobro como ticket o factura. Una vista previa vieja nunca pisa a una más nueva.
export const useCafeteriaPay = ({ order, onPaid }) => {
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
  const latest = useRef(0);
  const lines = order ? order.lines : [];
  const total = preview ? preview.total : 0;

  const loadPreview = useCallback((ids, currentLines) => {
    if (!order || ids.length === 0) { setPreview(null); return; }
    latest.current += 1;
    const id = latest.current;
    const params = { sessionId: session?.session?.id, lineIds: lineIdsParam(currentLines, ids).join(',') };
    request.GET(buildUrl(`${BASE_PATH}/orders/${order.id}/payPreview`, params), (res) => {
      if (id !== latest.current) return;
      setPreview(res?.data || null);
      setRows((current) => refillCash(current, res?.data?.total ?? 0));
    }, () => { if (id === latest.current) setPreview(null); });
  }, [order, session]);

  const openPay = () => {
    if (!order || lines.length === 0) return;
    setResult(null);
    setSendForm(false);
    setSelected(allLineIds(lines));
    setReceivedValue('');
    setTip(EMPTY_TIP);
    setCustomer({ name: order.customerName || '', dni: '' });
    setNotes('');
    setPreview(null);
    setOpen(true);
    request.GET(`${BASE_PATH}/session`, (res) => setSession(res?.data || null), () => setSession(null));
    request.GET(`${BASE_PATH}/settings`, (res) => { const next = normalizeSettings(res?.data); setSettings(next); setMode(defaultMode(next)); }, () => {});
    request.GET(PAYMENT_METHODS_PATH, (res) => { const list = Array.isArray(res?.data) ? res.data : []; setMethods(list); setRows(buildRows(list, 0)); }, () => setMethods([]));
  };

  // La vista previa se pide al elegir la sesión y cada vez que cambia la selección de líneas.
  useEffect(() => {
    if (open && session) loadPreview(selected, lines);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, session, selected]);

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
    const body = buildPayBody({ sessionId: session.session.id, mode, lines, selected, rows, receivedValue, tip, customerName: customer.name, customerDNI: customer.dni, notes });
    setBusy(true);
    request.POST(`${BASE_PATH}/orders/${order.id}/pay`, body, (res) => { setBusy(false); setResult(res?.data || null); if (res?.data?.kind === 'TICKET' && res.data.ticketId && autoReceiptEnabled()) printTicketReceipt(res.data.ticketId); }, (err) => { setBusy(false); notifyError(err, 'page.cafeteria.msg.error'); }, false);
  };

  const finish = () => { const data = result; setOpen(false); setResult(null); if (data) onPaid(data); };

  return {
    open, openPay, closePay, session, settings, methods, mode, setMode, selected, toggle, selectAll, rows, setRowValue, setRowReference, receivedValue, setReceivedValue, tip, setTip,
    customer, setCustomer, notes, setNotes, preview, total, sendForm, busy, canPay, error, submit, result, finish
  };
};

export default useCafeteriaPay;
