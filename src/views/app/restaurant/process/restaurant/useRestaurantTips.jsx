import { useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { PAYMENT_METHODS_PATH, BASE_PATH } from './restaurantPayRules';
import { TIPS_PATH, selectSeller, selectedTotal, toggleTip, validatePayout } from './restaurantCloseRules';

// Pago y reporte de propinas del restaurante (SPEC ERP-CRM-22, entrega 2B): se paga de un mesero a la vez con la forma de pago elegida.
export const useRestaurantTips = () => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('pay');
  const [session, setSession] = useState(null);
  const [tips, setTips] = useState([]);
  const [methods, setMethods] = useState([]);
  const [selected, setSelected] = useState([]);
  const [methodId, setMethodId] = useState(0);
  const [notes, setNotes] = useState('');
  const [report, setReport] = useState({ rows: [], total: 0 });
  const [range, setRange] = useState({ dateStart: '', dateEnd: '' });
  const [busy, setBusy] = useState(false);

  const loadPending = () => request.GET(`${TIPS_PATH}/pending`, (res) => setTips(Array.isArray(res?.data) ? res.data : []), () => setTips([]));
  const loadReport = (values = range) => request.GET(buildUrl(`${TIPS_PATH}/report`, values), (res) => setReport(res?.data || { rows: [], total: 0 }), () => setReport({ rows: [], total: 0 }));

  const openTips = () => {
    setOpen(true); setTab('pay'); setSelected([]); setMethodId(0); setNotes('');
    loadPending(); loadReport();
    request.GET(`${BASE_PATH}/session`, (res) => setSession(res?.data || null), () => setSession(null));
    request.GET(PAYMENT_METHODS_PATH, (res) => setMethods(Array.isArray(res?.data) ? res.data : []), () => setMethods([]));
  };

  const toggle = (id) => setSelected((current) => toggleTip(current, tips, id));
  const pickSeller = (sellerId) => setSelected(selectSeller(tips, sellerId));
  const total = selectedTotal(selected, tips);
  const error = !session ? 'page.restaurant.pay.noSession' : validatePayout({ selected, methodId, methods, tips });

  const pay = () => {
    if (error) { createNotification('warning', error, 'alert.warning.title'); return; }
    setBusy(true);
    request.POST(`${TIPS_PATH}/pay`, { sessionId: session.session.id, tipIds: selected, paymentTypeDetailId: Number(methodId), ...(notes.trim() ? { notes: notes.trim() } : {}) }, () => {
      setBusy(false); setSelected([]); setNotes(''); loadPending(); loadReport();
    }, (err) => { setBusy(false); notifyError(err, 'page.restaurant.msg.error'); }, true);
  };

  const setRangeField = (key, value) => { const next = { ...range, [key]: value }; setRange(next); loadReport(next); };

  return { open, setOpen, openTips, tab, setTab, tips, methods, selected, toggle, pickSeller, methodId, setMethodId, notes, setNotes, total, error, busy, pay, report, range, setRangeField, session };
};

export default useRestaurantTips;
