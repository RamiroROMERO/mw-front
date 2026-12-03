import { useCallback, useEffect, useState } from 'react';
import { request } from '@Helpers/core';

// Estructura activa de centros de costo y bandera de control de la empresa (SPEC ERP-CRM-14), para TODAS las pantallas que agregan líneas de partida. Una sola consulta por pantalla
// (`accounting/settings/costCenters/settings`, abierta con sesión). Si la consulta falla, el control queda apagado en pantalla (el back valida igual al guardar).
const EMPTY = { control: false, dimensions: [], loaded: false };

export const useCostCenterSettings = () => {
  const [settings, setSettings] = useState(EMPTY);

  const refresh = useCallback(() => {
    request.GET('accounting/settings/costCenters/settings', (resp) => {
      setSettings({ control: Boolean(resp?.data?.control), dimensions: Array.isArray(resp?.data?.dimensions) ? resp.data.dimensions : [], loaded: true });
    }, () => setSettings({ ...EMPTY, loaded: true }));
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { ...settings, refresh };
};
