import { useCallback, useEffect, useRef, useState } from 'react';
import { request } from '@Helpers/core';
import { presetRange, validateRange } from './salesDashboardRules';

// Dashboard de ventas: el período sale de un atajo (este mes, mes anterior, ...) o de dos fechas elegidas. Cada cambio de período consulta una sola vez; una respuesta vieja nunca pisa a una más nueva.
export const useSalesDashboard = () => {
  const [preset, setPreset] = useState('thisMonth');
  const [range, setRange] = useState(() => presetRange('thisMonth'));
  const [custom, setCustom] = useState({ startDate: '', endDate: '' });
  const [errors, setErrors] = useState({});
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const seq = useRef(0);

  const load = useCallback((nextRange, refresh = false) => {
    const mine = seq.current + 1;
    seq.current = mine;
    setLoading(true);
    const query = `startDate=${nextRange.startDate}&endDate=${nextRange.endDate}${refresh ? '&refresh=1' : ''}`;
    request.GET(`billing/dashboard/sales?${query}`, (resp) => {
      if (mine !== seq.current) return;
      setData(resp.data || null);
      setFailed(false);
      setLoading(false);
    }, () => {
      if (mine !== seq.current) return;
      setFailed(true);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    load(range);
    return () => { seq.current += 1; };
  }, [range, load]);

  const choosePreset = (next) => {
    setPreset(next);
    setErrors({});
    if (next === 'custom') return;
    setRange(presetRange(next));
  };

  const onCustomChange = ({ target }) => setCustom((prev) => ({ ...prev, [target.name]: target.value }));

  // Aplica el rango personalizado solo si es válido; si no, marca los campos y no llama al back.
  const applyCustom = () => {
    const found = validateRange(custom);
    setErrors(found);
    if (Object.keys(found).length === 0) setRange({ ...custom });
  };

  return { preset, range, custom, errors, data, loading, failed, choosePreset, onCustomChange, applyCustom, reload: () => load(range, true) };
};
