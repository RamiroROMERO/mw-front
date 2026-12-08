import { useEffect, useMemo, useState } from 'react';
import { request } from '@Helpers/core';
import { RUBROS_SL_PATH, rubroOptions } from '@Components/projectRubro/projectRubroRules';
import { PROJECTS_PATH } from './projectRules';
import { BUDGET_ALERTS_PATH, BUDGET_STATUS_PATH, normalizeBudgetAlerts, normalizeBudgetStatus } from './budgetControlRules';
import { availableRubros, buildBudgetPayload, canEditBudget, emptyLine, hasErrors, linesFromBudget, totalOfLines, validateBudgetLines } from './budgetRules';

// Presupuesto por rubro de un proyecto (SPEC v2-177-sr parte D). Validación local con las reglas del back (no llama si hay error); "Congelar" fija el presupuesto como línea base (el back
// rechaza uno vacío y cualquier cambio posterior).
export const useProjectBudget = ({ projectId, phase, canWrite, onChanged }) => {
  const [lines, setLines] = useState([]);
  const [rubros, setRubros] = useState([]);
  const [frozen, setFrozen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [askFreeze, setAskFreeze] = useState(false);
  const [statusData, setStatusData] = useState(null);
  const [alerts, setAlerts] = useState([]);

  // Estado del presupuesto (comprometido + ejecutado contra lo presupuestado, con su nivel) y bitácora de alertas: los calcula el back (SPEC v2-183-sr).
  const loadStatus = () => {
    request.GET(BUDGET_STATUS_PATH(projectId), (resp) => setStatusData(resp.data), () => { });
    request.GET(BUDGET_ALERTS_PATH(projectId), (resp) => setAlerts(normalizeBudgetAlerts(resp.data)), () => { });
  };

  const load = () => {
    loadStatus();
    setBusy(true);
    request.GET(`${PROJECTS_PATH}/${projectId}/budget`, (resp) => {
      setLines(linesFromBudget(resp.data));
      setFrozen(Boolean(resp.data?.frozen));
      setSent(false);
      setBusy(false);
    }, () => setBusy(false));
  };

  useEffect(() => {
    load();
    request.GET(RUBROS_SL_PATH, (resp) => setRubros(rubroOptions(resp.data)), () => { });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const rubroNames = useMemo(() => Object.fromEntries(rubros.map((r) => [r.value, r.label])), [rubros]);
  const status = useMemo(() => normalizeBudgetStatus(statusData, rubroNames), [statusData, rubroNames]);
  const result = useMemo(() => validateBudgetLines(lines), [lines]);
  const total = useMemo(() => totalOfLines(lines), [lines]);
  const editable = canEditBudget(phase, frozen, canWrite);

  const setLine = (index, patch) => setLines((current) => current.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  const addLine = () => setLines((current) => [...current, emptyLine()]);
  const removeLine = (index) => setLines((current) => current.filter((_, i) => i !== index));

  const save = () => {
    setSent(true);
    if (hasErrors(result)) return;
    setBusy(true);
    request.PUT(`${PROJECTS_PATH}/${projectId}/budget`, buildBudgetPayload(lines), () => { load(); if (onChanged) onChanged(); }, () => setBusy(false));
  };

  const freeze = () => {
    setAskFreeze(false);
    setBusy(true);
    request.POST(`${PROJECTS_PATH}/${projectId}/budget/freeze`, {}, () => { load(); if (onChanged) onChanged(); }, () => setBusy(false));
  };

  return { status, alerts, lines, rubros, frozen, busy, sent, total, editable, result, setLine, addLine, removeLine, save, askFreeze, setAskFreeze, freeze, optionsFor: (index) => availableRubros(rubros, lines, index) };
};
