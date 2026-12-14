import { useEffect, useRef, useState } from 'react';
import { request } from '@Helpers/core';
import { REFRESH_MS, STOCK_ALERTS_PATH, filterRows, normalizeAlerts } from './restaurantStockAlertRules';

// Alertas de existencias bajas: se piden al entrar y cada 5 minutos para el contador del botón; una respuesta vieja nunca pisa a una más nueva
// y un error no avisa (es informativo): el contador queda como estaba.
export const useRestaurantStockAlerts = () => {
  const [alerts, setAlerts] = useState(() => normalizeAlerts(null));
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState(null);
  const latest = useRef(0);

  const load = () => {
    latest.current += 1;
    const id = latest.current;
    request.GET(STOCK_ALERTS_PATH, (res) => { if (id === latest.current) setAlerts(normalizeAlerts(res?.data)); }, () => {});
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => { clearInterval(timer); latest.current += 1; };
  }, []);

  const openAlerts = () => { setLevel(null); setOpen(true); load(); };
  return { alerts, open, openAlerts, close: () => setOpen(false), level, setLevel, rows: filterRows(alerts.rows, level), reload: load };
};

export default useRestaurantStockAlerts;
