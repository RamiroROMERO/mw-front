import { useCallback, useState } from 'react';
import { request } from '@Helpers/core';
import { useCostCenterSettings } from './useCostCenterSettings';
import { centersPayload } from './costCenterRules';

// Centro de costo POR DEFECTO de un registro de configuración (área de facturación, asignación de un activo; SPEC ERP-CRM-14, entrega D). `basePath`: 'admin/areas'.
// El back lo guarda aparte (`PUT <basePath>/:id/costCenters`) y lo usan las facturas y la depreciación cuando el documento no trae su propio centro. Es opcional:
// quien no lo configura elige el centro en cada documento.
export const useDefaultCenters = (basePath) => {
  const settings = useCostCenterSettings();
  const [centers, setCenters] = useState([]);
  const enabled = settings.control && settings.dimensions.length > 0;

  const reset = useCallback(() => setCenters([]), []);
  const load = useCallback((id) => {
    setCenters([]);
    if (!enabled || !(Number(id) > 0)) return;
    request.GET(`${basePath}/${id}/costCenters`, (resp) => setCenters(Array.isArray(resp.data?.costCenters) ? resp.data.costCenters : []), () => {});
  }, [basePath, enabled]);
  // Guarda lo elegido para `id` (también vacía: quitar el centro). Sin el control activo no hace nada.
  const save = useCallback((id, onDone = () => {}) => {
    if (!enabled || !(Number(id) > 0)) { onDone(); return; }
    request.PUT(`${basePath}/${id}/costCenters`, { costCenters: centersPayload(centers) }, () => onDone(), () => onDone(), false);
  }, [basePath, enabled, centers]);

  return { ...settings, enabled, centers, setCenters, reset, load, save };
};
