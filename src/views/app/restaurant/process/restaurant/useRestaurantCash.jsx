import { useCallback, useEffect, useState } from 'react';
import { request } from '@Helpers/core';
import { BASE_PATH } from './restaurantPayRules';

const REFRESH_MS = 30000;

// Estado de la caja del usuario (sesión abierta en el Punto de Ventas): sin caja abierta no se toman pedidos. `loaded` evita avisar de caja cerrada mientras aún se consulta.
export const useRestaurantCash = () => {
  const [session, setSession] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(() => {
    request.GET(`${BASE_PATH}/session`, (res) => { setSession(res?.data || null); setLoaded(true); }, () => { setSession(null); setLoaded(true); });
  }, []);

  useEffect(() => {
    reload();
    const timer = setInterval(reload, REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  return { session, loaded, isOpen: Boolean(session?.session?.id), reload };
};
