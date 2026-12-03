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
  // Variante por bandera, para documentos cuya cuenta no se elige en pantalla (Requisiciones y Ajustes a Costo o Gasto, Boleta...): `required` dice si el documento
  // lleva cuentas de resultados. Se exige un centro de cada dimensión activa (con centros).
  const enabled = settings.control && settings.dimensions.length > 0;
  const warnMissingIf = useCallback((required) => {
    if (!required || !enabled) return false;
    const issue = centerProblem({ control: settings.control, structure: settings.dimensions, accountType: 'Gastos', centers });
    if (!issue) return false;
    createNotification('warning', { text: intl.formatMessage({ id: 'costCenter.msg.selectDoc' }, issue.values) }, 'alert.warning.title');
    return true;
  }, [enabled, settings.control, settings.dimensions, centers, intl]);
  const payloadIf = useCallback((required) => (required && enabled ? centersPayload(centers) : []), [enabled, centers]);

  const payloadFor = useCallback((accountCode) => (requiredFor(accountCode) ? centersPayload(centers) : []), [requiredFor, centers]);
  const reset = useCallback(() => setCenters([]), []);
  const load = useCallback((loaded) => setCenters(Array.isArray(loaded) ? loaded : []), []);

  return { ...settings, centers, setCenters, requiredFor, warnMissing, warnMissingIf, payloadIf, enabled, payloadFor, reset, load };
};
