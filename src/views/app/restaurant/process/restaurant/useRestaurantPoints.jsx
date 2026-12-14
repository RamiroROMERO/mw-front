import { useRef, useState } from 'react';
import { request, notifyError } from '@Helpers/core';
import { adjustPath, buildAdjustBody, emptyAdjust, normalizeSummary, pointsPath, validateAdjust } from './restaurantLoyaltyRules';

// Puntos de un cliente: saldo, lo que vence pronto, sus movimientos y (con el privilegio) el ajuste manual. Una respuesta vieja nunca pisa a una más nueva.
export const useRestaurantPoints = ({ onChanged } = {}) => {
  const [open, setOpen] = useState(false);
  const [customer, setCustomer] = useState({ id: 0, name: '' });
  const [summary, setSummary] = useState(null);
  const [adjust, setAdjust] = useState(null);
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);

  const load = (id) => {
    latest.current += 1;
    const token = latest.current;
    request.GET(pointsPath(id), (res) => { if (token === latest.current) setSummary(normalizeSummary(res?.data)); }, () => { if (token === latest.current) setSummary(null); });
  };

  const openPoints = (target) => { setCustomer(target); setSummary(null); setAdjust(null); setOpen(true); load(target.id); };
  const close = () => { setOpen(false); setAdjust(null); latest.current += 1; };

  const startAdjust = () => setAdjust(emptyAdjust());
  const cancelAdjust = () => setAdjust(null);
  const setField = (field, value) => setAdjust((current) => (current ? { ...current, [field]: value } : current));
  const errors = adjust ? validateAdjust(adjust) : {};
  const saveAdjust = () => {
    if (!adjust || busy) return;
    if (Object.keys(errors).length > 0) { setAdjust((current) => ({ ...current, sendForm: true })); return; }
    setBusy(true);
    request.POST(adjustPath(customer.id), buildAdjustBody(adjust), (res) => {
      setBusy(false); setAdjust(null); setSummary(normalizeSummary(res?.data));
      if (onChanged) onChanged();
    }, (err) => { setBusy(false); notifyError(err, 'page.restaurant.msg.error'); }, true);
  };

  return { open, openPoints, close, customer, summary, adjust, startAdjust, cancelAdjust, setField, errors, saveAdjust, busy };
};

export default useRestaurantPoints;
