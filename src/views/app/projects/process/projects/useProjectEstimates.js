import { useEffect, useMemo, useState } from 'react';
import { request } from '@Helpers/core';
import { useForm } from '@Hooks';
import {
  INITIAL_ESTIMATE_FORM, buildEstimatePayload, canAddEstimate, estimatesPath, mapEstimateToForm, normalizeEstimates, validateEstimate
} from './estimateRules';
import { localToday } from './projectRules';

// Estimaciones de un proyecto externo (SPEC v2-177-sr parte E1). Validación local con las reglas del back (un formulario inválido se marca y NO llama al back); aprobar y anular piden
// confirmación y recargan la lista (el back recalcula y es quien manda). Un rechazo muestra su mensaje real (`request` ya lo notifica).
export const useProjectEstimates = ({ projectId, kind, phase, startDate, onChanged }) => {
  const [data, setData] = useState(normalizeEstimates());
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(null); // { action: 'approve' | 'void', id }
  const { formState, onInputChange, onResetForm, setBulkForm } = useForm({ ...INITIAL_ESTIMATE_FORM });
  const errors = useMemo(() => validateEstimate(formState, { startDate, today: localToday() }), [formState, startDate]);
  const canAdd = canAddEstimate(kind, phase, true);

  const load = () => {
    setBusy(true);
    request.GET(estimatesPath(projectId), (resp) => { setData(normalizeEstimates(resp.data)); setBusy(false); }, () => setBusy(false));
  };

  useEffect(() => { load(); }, [projectId]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = () => { setSent(false); onResetForm(); load(); if (onChanged) onChanged(); };

  const save = () => {
    setSent(true);
    if (Object.keys(errors).length > 0) return;
    setBusy(true);
    const body = buildEstimatePayload(formState);
    if (Number(formState.id) > 0) request.PUT(`${estimatesPath(projectId)}/${formState.id}`, body, done, () => setBusy(false));
    else request.POST(estimatesPath(projectId), body, done, () => setBusy(false));
  };

  const edit = (row) => { setSent(false); setBulkForm(mapEstimateToForm(row)); };
  const cancelEdit = () => { setSent(false); onResetForm(); };

  const runPending = () => {
    const action = pending;
    setPending(null);
    if (!action) return;
    setBusy(true);
    if (action.action === 'approve') request.POST(`${estimatesPath(projectId)}/${action.id}/approve`, {}, done, () => setBusy(false));
    else request.DELETE(`${estimatesPath(projectId)}/${action.id}`, done, () => setBusy(false));
  };

  return { data, busy, sent, formState, onInputChange, errors: sent ? errors : {}, canAdd, save, edit, cancelEdit, pending, setPending, runPending };
};
