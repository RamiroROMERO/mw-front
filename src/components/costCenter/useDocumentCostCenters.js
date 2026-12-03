import { useCallback, useState } from 'react';
import { useIntl } from 'react-intl';
import createNotification from '@Containers/ui/Notifications';
import { useCostCenterSettings } from './useCostCenterSettings';
import { centerProblem, centersPayload, needsCenters } from './costCenterRules';

// Centros de costo de UN documento con una sola cuenta de destino (Retiro, Depósitos Varios, Notas D/C, Traslados...) — SPEC ERP-CRM-14, entrega B.
// Regla de la familia: se valida ANTES de guardar y se dice qué falta; los selectores aparecen en cuanto la cuenta elegida es de resultados.
// `accountTypeOf(code)`: tipo de la cuenta (los selectores de cuentas traen `accountType`, ver buildAccountOption).
export const useDocumentCostCenters = (accountTypeOf = () => undefined) => {
  const intl = useIntl();
  const settings = useCostCenterSettings();
  const [centers, setCenters] = useState([]);

  const requiredFor = useCallback((accountCode) => needsCenters({ control: settings.control, structure: settings.dimensions, accountType: accountTypeOf(accountCode) }), [settings.control, settings.dimensions, accountTypeOf]);

  // Avisa (y devuelve true) si falta algún centro para la cuenta; así el guardado se detiene antes de llamar al back.
  const warnMissing = useCallback((accountCode) => {
    const issue = centerProblem({ control: settings.control, structure: settings.dimensions, accountType: accountTypeOf(accountCode), centers });
    if (!issue) return false;
    createNotification('warning', { text: intl.formatMessage({ id: 'costCenter.msg.selectDoc' }, issue.values) }, 'alert.warning.title');
    return true;
  }, [settings.control, settings.dimensions, accountTypeOf, centers, intl]);

  // Lo que se envía al back: los centros elegidos solo si la cuenta actual los necesita (si cambió a una de balance se descartan).
  const payloadFor = useCallback((accountCode) => (requiredFor(accountCode) ? centersPayload(centers) : []), [requiredFor, centers]);
  const reset = useCallback(() => setCenters([]), []);
  const load = useCallback((loaded) => setCenters(Array.isArray(loaded) ? loaded : []), []);

  return { ...settings, centers, setCenters, requiredFor, warnMissing, payloadFor, reset, load };
};
