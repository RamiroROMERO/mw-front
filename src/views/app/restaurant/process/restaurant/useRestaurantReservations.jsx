import { useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { RESERVATIONS_PATH, actionsFor, buildBody, emptyForm, localDate, mapToForm, seatPath, statePath, tableChoices, validateForm } from './restaurantReservationRules';

// Reservaciones de mesa del restaurante: lista por fecha, alta y edición validadas, cancelar o marcar que no llegó (con confirmación en la fila) y sentar al cliente, que abre su pedido.
export const useRestaurantReservations = ({ zones, waiterId, onSeated, onChanged }) => {
  const [open, setOpen] = useState(false);
  const [date, setDateState] = useState(localDate());
  const [list, setList] = useState([]);
  const [form, setForm] = useState(null);
  const [confirming, setConfirming] = useState(null); // { id, state }
  const [busy, setBusy] = useState(false);

  const load = (day = date) => request.GET(buildUrl(RESERVATIONS_PATH, { date: day }), (res) => setList(Array.isArray(res?.data) ? res.data : []), () => setList([]));
  const fail = (err) => { setBusy(false); notifyError(err, 'page.restaurant.msg.error'); };

  const openReservations = () => { setOpen(true); setForm(null); setConfirming(null); setDateState(localDate()); load(localDate()); };
  const close = () => { setOpen(false); setForm(null); setConfirming(null); if (onChanged) onChanged(); };
  const setDate = (day) => { setDateState(day); setConfirming(null); if (/^\d{4}-\d{2}-\d{2}$/.test(day)) load(day); };

  const newReservation = () => setForm(emptyForm(date < localDate() ? localDate() : date));
  const editReservation = (row) => setForm(mapToForm(row));
  const cancelForm = () => setForm(null);
  const setField = (field, value) => setForm((current) => (current ? { ...current, [field]: value } : current));
  const errors = form ? validateForm(form) : {};

  const save = () => {
    if (!form || busy) return;
    if (Object.keys(errors).length > 0) { setForm((current) => ({ ...current, sendForm: true })); return; }
    setBusy(true);
    const done = () => { setBusy(false); setForm(null); load(date); if (onChanged) onChanged(); };
    const body = buildBody(form);
    if (form.id) request.PUT(`${RESERVATIONS_PATH}/${form.id}`, body, done, fail, true);
    else request.POST(RESERVATIONS_PATH, body, done, fail, true);
  };

  // Cancelar o "no llegó": la primera pulsación pide confirmar en la misma fila, la segunda lo hace.
  const askState = (row, state) => setConfirming({ id: row.id, state });
  const dismissConfirm = () => setConfirming(null);
  const confirmState = () => {
    if (!confirming || busy) return;
    setBusy(true);
    request.PUT(statePath(confirming.id), { state: confirming.state }, () => { setBusy(false); setConfirming(null); load(date); if (onChanged) onChanged(); }, fail, true);
  };

  const seat = (row) => {
    if (busy) return;
    setBusy(true);
    request.POST(seatPath(row.id), { waiterId }, (res) => {
      setBusy(false);
      if (!res?.data) { createNotification('warning', 'page.restaurant.msg.error', 'alert.warning.title'); return; }
      setOpen(false);
      onSeated(res);
    }, fail, false);
  };

  return { open, openReservations, close, date, setDate, list, form, newReservation, editReservation, cancelForm, setField, errors, save, confirming, askState, dismissConfirm, confirmState, seat, busy, tables: tableChoices(zones), actionsFor };
};

export default useRestaurantReservations;
