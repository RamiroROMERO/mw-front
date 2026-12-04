import { useCallback, useEffect, useState } from 'react';
import { request, buildUrl } from '@Helpers/core';
import { getCurrentUser } from '@Helpers/Utils';
import { buildDecision, normalizeState, validateReason } from './approvalRules';

export const APPROVALS_PATH = 'inventory/process/approvals';

// Estado de aprobación de UN documento (orden de compra, combustible o boleta) y las acciones del usuario: pedir, cancelar, aprobar o rechazar (SPEC ERP-CRM-18). El servidor decide todo;
// aquí solo se pide y se refresca. `documentId` en 0 = documento sin guardar (no consulta). `refreshKey` cambia cuando la pantalla guardó el
// documento: guardar uno aprobado cancela su aprobación en el back y el panel debe volver a pedir el estado.
export const useApproval = ({ documentType, documentId, onChanged, refreshKey = 0 }) => {
  const [state, setState] = useState(normalizeState(null));
  const [busy, setBusy] = useState(false);
  const userId = Number(getCurrentUser()?.id) || 0;

  const refresh = useCallback(() => {
    if (!(Number(documentId) > 0)) { setState(normalizeState(null)); return undefined; }
    let alive = true;
    request.GET(buildUrl(`${APPROVALS_PATH}/state`, { documentType, documentId }), (res) => { if (alive) setState(normalizeState(res?.data)); }, () => { if (alive) setState(normalizeState(null)); });
    return () => { alive = false; };
  }, [documentType, documentId, refreshKey]);

  useEffect(() => refresh(), [refresh]);

  const done = (res) => { setBusy(false); setState(normalizeState(res?.data)); if (onChanged) onChanged(); };
  const fail = () => setBusy(false);

  const fnRequest = () => { setBusy(true); request.POST(`${APPROVALS_PATH}/request`, { documentType, documentId: Number(documentId) }, done, fail, false); };
  const fnCancel = () => { if (!state.request) return; setBusy(true); request.PUT(`${APPROVALS_PATH}/${state.request.id}/cancel`, {}, done, fail, false); };
  // Devuelve el id del mensaje de error (sin llamar al servidor) o null si se envió.
  const fnDecide = (decision, reason) => {
    const invalid = validateReason(decision, reason);
    if (invalid || !state.request) return invalid;
    setBusy(true);
    request.PUT(`${APPROVALS_PATH}/${state.request.id}/decide`, buildDecision(decision, reason), done, fail, false);
    return null;
  };

  return { state, busy, userId, refresh, fnRequest, fnCancel, fnDecide };
};
