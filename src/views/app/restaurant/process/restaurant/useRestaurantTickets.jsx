import { useCallback, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { BASE_PATH } from './restaurantPayRules';

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// Tickets (pre-facturas) del día: lista, facturar uno ya cobrado y anularlo con motivo (SPEC ERP-CRM-22, entrega 2). Facturar y anular usan la sesión de caja abierta.
export const useRestaurantTickets = () => {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState([]);
  const [session, setSession] = useState(null);
  const [invoiceFor, setInvoiceFor] = useState(null);
  const [voidFor, setVoidFor] = useState(null);
  const [customer, setCustomer] = useState({ name: '', dni: '' });
  const [reason, setReason] = useState('');
  const [sendForm, setSendForm] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    request.GET(buildUrl(`${BASE_PATH}/tickets`, { date: today() }), (res) => setList(Array.isArray(res?.data) ? res.data : []), () => setList([]));
  }, []);

  const openList = () => {
    setOpen(true);
    load();
    request.GET(`${BASE_PATH}/session`, (res) => setSession(res?.data || null), () => setSession(null));
  };

  const fail = (err) => { setBusy(false); notifyError(err, 'page.restaurant.msg.error'); };
  const done = () => { setBusy(false); setInvoiceFor(null); setVoidFor(null); setReason(''); setSendForm(false); load(); };

  const askInvoice = (ticket) => { setCustomer({ name: ticket.customerName === 'Consumidor final' ? '' : ticket.customerName, dni: '' }); setSendForm(false); setInvoiceFor(ticket); };
  const askVoid = (ticket) => { setReason(''); setSendForm(false); setVoidFor(ticket); };

  const confirmInvoice = () => {
    setSendForm(true);
    if (!session || !customer.name.trim()) return;
    setBusy(true);
    const body = { sessionId: session.session.id, customerName: customer.name.trim(), ...(customer.dni.trim() ? { customerDNI: customer.dni.trim() } : {}) };
    request.POST(`${BASE_PATH}/tickets/${invoiceFor.id}/invoice`, body, done, fail, false);
  };

  const confirmVoid = () => {
    setSendForm(true);
    const text = reason.trim();
    if (!session || text.length < 3) return;
    setBusy(true);
    request.DELETE(buildUrl(`${BASE_PATH}/tickets/${voidFor.id}`, { reason: text, sessionId: session.session.id }), done, fail, false);
  };

  return {
    open, setOpen, openList, list, session, invoiceFor, setInvoiceFor, voidFor, setVoidFor, customer, setCustomer, reason, setReason, sendForm, busy,
    askInvoice, askVoid, confirmInvoice, confirmVoid
  };
};

export default useRestaurantTickets;
