import { useState } from 'react';
import { request } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { buildOpenRequest, buildStoredSession, localToday, needsDateConfirm, validateOpening } from '../../../billing/process/pointSales/posSessionRules';

const SESSION_URL = 'billing/process/pointSales/session';

const userEmail = () => { try { return JSON.parse(localStorage.getItem('mw_current_user'))?.email || ''; } catch { return ''; } };
const initialForm = () => ({ cashBox: 0, email: userEmail(), dateCashOpen: localToday(), cashierPass: '', initialValue: '', typePrint: 1 });

// Apertura de caja desde el restaurante (SPEC ERP-CRM-22): usa las mismas reglas y los mismos endpoints del Punto de Ventas (la caja es una sola: la sesión que se abre aquí
// es la misma que ve el POS). El cajero se identifica con su correo y clave; el servidor valida y persiste, aquí solo se digita caja, día y monto inicial.
export const useRestaurantOpening = ({ onOpened } = {}) => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [registers, setRegisters] = useState([]);
  const [sendForm, setSendForm] = useState(false);
  const [confirmDate, setConfirmDate] = useState(false);
  const [busy, setBusy] = useState(false);

  const errors = validateOpening(form);
  const dateNotToday = needsDateConfirm(form);

  const openOpening = () => {
    setForm(initialForm()); setSendForm(false); setConfirmDate(false); setOpen(true);
    request.GET(`${SESSION_URL}/registers`, (resp) => {
      const list = Array.isArray(resp?.data) ? resp.data : [];
      setRegisters(list);
      const first = list.find((item) => item.complete);
      if (first) setForm((prev) => ({ ...prev, cashBox: first.id }));
    }, () => setRegisters([]));
  };

  const setField = (name, value) => {
    if (name === 'dateCashOpen') setConfirmDate(false);
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submit = () => {
    setSendForm(true);
    if (Object.keys(errors).length > 0) return;
    if (dateNotToday && !confirmDate) return;
    setBusy(true);
    request.POST(`${SESSION_URL}/open`, buildOpenRequest(form, confirmDate), (resp) => {
      // El POS lee esta sesión de su localStorage: se guarda igual que lo hace su propia apertura.
      localStorage.setItem('dataCashBox_current', JSON.stringify(buildStoredSession(resp.data)));
      if (resp.data?.warnings?.find((item) => item.code === 'pos.open.staleSessions')) createNotification('warning', 'msg.warning.pos.staleSessions', 'alert.warning.title');
      setBusy(false); setOpen(false); setForm(initialForm());
      if (onOpened) onOpened();
    }, () => setBusy(false));
  };

  return { open, setOpen, openOpening, form, setField, registers, sendForm, errors, dateNotToday, confirmDate, setConfirmDate, busy, submit };
};
