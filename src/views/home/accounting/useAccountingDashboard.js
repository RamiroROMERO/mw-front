import { useCallback, useEffect, useRef, useState } from 'react';
import { request } from '@Helpers/core';

// Carga el dashboard de Contabilidad (`GET accounting/dashboard`). `refresh` salta la caché del back. Una respuesta vieja nunca pisa a una más nueva.
export const useAccountingDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const seq = useRef(0);

  const load = useCallback((refresh = false) => {
    const mine = seq.current + 1;
    seq.current = mine;
    setLoading(true);
    request.GET(`accounting/dashboard${refresh ? '?refresh=1' : ''}`, (resp) => {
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
    load(false);
    return () => { seq.current += 1; };
  }, [load]);

  return { data, loading, failed, reload: () => load(true) };
};
