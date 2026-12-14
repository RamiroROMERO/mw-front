import { useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { CLOSE_PATH, buildCloseBody, validateClose } from './restaurantCloseRules';
import { BASE_PATH } from './restaurantPayRules';
import { printCloseReport } from './printCloseReport';

const EMPTY = { cashValue: '', initialValue: '', depositNumber: '', depositValue: '', force: false, reason: '' };

// Cierre diario propio del restaurante (SPEC ERP-CRM-22, entrega 2B): las cifras las calcula el back (vista previa), el usuario digita el efectivo contado, el depósito y, si hay pedidos
// abiertos, fuerza el cierre con motivo. También lista los cierres recientes para anular el último. Una vista previa vieja nunca pisa a una más nueva.
export const useRestaurantClose = () => {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [preview, setPreview] = useState(null);
  const [closes, setCloses] = useState([]);
  const [sendForm, setSendForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [voidFor, setVoidFor] = useState(null);
  const [reason, setReason] = useState('');
  const [printing, setPrinting] = useState(false);

  const loadList = () => request.GET(CLOSE_PATH, (res) => setCloses(Array.isArray(res?.data) ? res.data : []), () => setCloses([]));

  const loadPreview = (sessionObj, values) => {
    if (!sessionObj) return;
    request.GET(buildUrl(`${CLOSE_PATH}/preview`, { sessionId: sessionObj.session.id, initialValue: values.initialValue, cashValue: values.cashValue }), (res) => setPreview(res?.data || null), () => setPreview(null));
  };

  const openClose = () => {
    setOpen(true); setForm(EMPTY); setSendForm(false); setPreview(null);
    loadList();
    request.GET(`${BASE_PATH}/session`, (res) => { const s = res?.data || null; setSession(s); loadPreview(s, EMPTY); }, () => setSession(null));
  };

  const setField = (key, value) => {
    const next = { ...form, [key]: value };
    setForm(next);
    if (key === 'initialValue' || key === 'cashValue') loadPreview(session, next);
  };

  const error = validateClose({ hasSession: Boolean(session), ...form, openOrders: preview?.figures?.openOrders ?? 0 });

  const submit = () => {
    setSendForm(true);
    if (error) { createNotification('warning', error, 'alert.warning.title'); return; }
    setBusy(true);
    request.POST(CLOSE_PATH, buildCloseBody({ sessionId: session.session.id, date: preview?.date, ...form }), () => {
      // El cierre es el "normal" del POS: la caja queda cerrada, así que ya no hay sesión con la que cobrar hasta abrirla de nuevo.
      setBusy(false); setForm(EMPTY); setSendForm(false); loadList(); setSession(null); setPreview(null);
      createNotification('info', 'page.restaurant.close.sessionClosed', 'alert.info.title');
    }, (err) => { setBusy(false); notifyError(err, 'page.restaurant.msg.error'); }, true);
  };

  const confirmVoid = () => {
    if (reason.trim().length < 3) { setSendForm(true); return; }
    setBusy(true);
    request.DELETE(buildUrl(`${CLOSE_PATH}/${voidFor.id}`, { reason: reason.trim() }), () => {
      setBusy(false); setVoidFor(null); setReason(''); setSendForm(false); loadList();
      // Anular el cierre reabre la caja: se vuelve a leer la sesión.
      request.GET(`${BASE_PATH}/session`, (res) => { const s = res?.data || null; setSession(s); loadPreview(s, form); }, () => setSession(null));
    }, (err) => { setBusy(false); notifyError(err, 'page.restaurant.msg.error'); }, true);
  };

  // Reporte para la impresora de tickets (resumido, detallado, por forma de pago o de propinas) del día abierto o de un cierre guardado.
  const printReport = async (kind, target) => { setPrinting(true); await printCloseReport({ kind, ...target }); setPrinting(false); };

  return { open, setOpen, openClose, session, form, setField, preview, closes, sendForm, busy, error, submit, voidFor, setVoidFor, reason, setReason, confirmVoid, printing, printReport };
};

export default useRestaurantClose;
