import { useEffect, useMemo, useState } from 'react';
import { request } from '@Helpers/core';
import { useForm, usePdfPreview } from '@Hooks';
import { getPrivilegeData } from '@Helpers/Utils';
import { RUBROS_SL_PATH, rubroOptions } from '@Components/projectRubro/projectRubroRules';
import { PROJECTS_PATH, PROJECTS_PRIVILEGE, localToday } from '../projects/projectRules';
import { itemsPath, normalizeItems } from './estimateRules';
import {
  EMPTY_BUDGET_ROW, EMPTY_NEW_ITEM, changePrintOptions, INITIAL_CHANGE_FORM, MAX_BUDGET_ROWS, PRIVILEGE_APPROVE, budgetDeltaTotal, budgetRowsFromLines, buildChangePayload, canAddChange, changeDelta, changesPath, editsFromItems,
  newRowsFromLines, normalizeChanges, validateChange
} from './changeOrderRules';

const readPrivilege = (code) => {
  try {
    return Boolean(getPrivilegeData(code).active);
  } catch {
    return false;
  }
};

// Presupuesto de hoy del proyecto: [{ rubroId, amount }].
const normalizeBudget = (data) => (Array.isArray(data?.lines) ? data.lines : []).map((l) => ({ rubroId: Number(l.rubroId), amount: Number(l.amount) || 0 }));

// Órdenes de cambio de un proyecto externo (SPEC v2-177-sr). Validación local con las reglas del back (un formulario inválido se marca y NO llama al back); aprobar y anular piden confirmación.
// Un rechazo muestra su mensaje real (`request` ya lo notifica). SPEC v2-189-sr: la orden puede ajustar el presupuesto de costos por rubro (solo si el proyecto ya tiene presupuesto por rubro).
export const useProjectChanges = ({ projectId, kind, phase, startDate, onChanged }) => {
  const [changes, setChanges] = useState([]);
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(null); // { action: 'approve' | 'remove', change }
  const [edits, setEdits] = useState({});
  const [newRows, setNewRows] = useState([]);
  const [budgetRows, setBudgetRows] = useState([]);
  const [budget, setBudget] = useState([]);
  const [rubros, setRubros] = useState([]);
  const { formState, onInputChange, onResetForm, setBulkForm } = useForm({ ...INITIAL_CHANGE_FORM });

  // Adjuntos (Drive) de la orden elegida: se muestran bajo la tabla; subir con fn_update y eliminar con fn_delete de la pantalla (el back valida igual).
  const [attachFor, setAttachFor] = useState(0);
  const toggleAttachments = (row) => setAttachFor((current) => (current === row.id ? 0 : row.id));
  const attachAccess = useMemo(() => {
    try {
      const screen = getPrivilegeData(PROJECTS_PRIVILEGE);
      return { canUpload: Boolean(screen.fnUpdate), canDelete: Boolean(screen.fnDelete) };
    } catch {
      return { canUpload: false, canDelete: false };
    }
  }, []);

  // Vista previa del PDF antes de descargar (regla de impresiones del proyecto).
  const { previewPdf, propsToModalViewPdf } = usePdfPreview({ setLoading: setBusy, title: 'modal.viewDocument.projectChange' });
  const printChange = (row) => previewPdf(changePrintOptions(projectId, row));

  const canApprove = useMemo(() => readPrivilege(PRIVILEGE_APPROVE), []);
  const canAdd = canAddChange(kind, phase);
  const hasItems = items.length > 0;
  const hasBudget = budget.length > 0;
  const errors = useMemo(() => validateChange({ form: formState, items, edits, newRows, budgetRows, budget }, { startDate, today: localToday() }), [formState, items, edits, newRows, budgetRows, budget, startDate]);
  const delta = useMemo(() => changeDelta({ form: formState, items, edits, newRows }), [formState, items, edits, newRows]);
  const costDelta = useMemo(() => budgetDeltaTotal(budgetRows), [budgetRows]);

  const load = () => {
    setBusy(true);
    request.GET(changesPath(projectId), (resp) => { setChanges(normalizeChanges(resp.data)); setBusy(false); }, () => setBusy(false));
    request.GET(itemsPath(projectId), (resp) => setItems(normalizeItems(resp.data)), () => {});
  };

  // El presupuesto de hoy se lee al abrir el formulario (el ajuste es relativo a él) y los rubros activos una sola vez.
  const loadBudget = () => request.GET(`${PROJECTS_PATH}/${projectId}/budget`, (resp) => setBudget(normalizeBudget(resp.data)), () => setBudget([]));

  useEffect(() => { load(); }, [projectId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { request.GET(RUBROS_SL_PATH, (resp) => setRubros(rubroOptions(resp.data)), () => {}); }, []);

  const close = () => { setOpen(false); setSent(false); onResetForm(); setEdits({}); setNewRows([]); setBudgetRows([]); };
  const done = () => { close(); load(); if (onChanged) onChanged(); };

  const startNew = () => {
    setSent(false);
    setBulkForm({ ...INITIAL_CHANGE_FORM, date: localToday() });
    setEdits(editsFromItems(items));
    setNewRows([]);
    setBudgetRows([]);
    loadBudget();
    setOpen(true);
  };

  const edit = (change) => {
    setSent(false);
    request.GET(`${changesPath(projectId)}/${change.id}`, (resp) => {
      const lines = (resp.data && resp.data.lines) || [];
      setBulkForm({ id: change.id, date: change.date, description: change.description, amountDelta: change.amountDelta ? String(change.amountDelta) : '' });
      setEdits(editsFromItems(items, lines));
      setNewRows(newRowsFromLines(lines));
      setBudgetRows(budgetRowsFromLines((resp.data && resp.data.budgetLines) || []));
      loadBudget();
      setOpen(true);
    }, () => {});
  };

  const onEditChange = (itemId, field, value) => setEdits((current) => ({ ...current, [itemId]: { ...current[itemId], [field]: value } }));
  const addNewRow = () => setNewRows((current) => [...current, { ...EMPTY_NEW_ITEM }]);
  const removeNewRow = (index) => setNewRows((current) => current.filter((_, i) => i !== index));
  const onNewRowChange = (index, field, value) => setNewRows((current) => current.map((row, i) => (i === index ? { ...row, [field]: value } : row)));

  const addBudgetRow = () => setBudgetRows((current) => (current.length >= MAX_BUDGET_ROWS ? current : [...current, { ...EMPTY_BUDGET_ROW }]));
  const removeBudgetRow = (index) => setBudgetRows((current) => current.filter((_, i) => i !== index));
  const onBudgetRowChange = (index, patch) => setBudgetRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  // Un rubro ya elegido en otra fila no se ofrece de nuevo.
  const rubroOptionsFor = (index) => {
    const taken = new Set(budgetRows.filter((_, i) => i !== index).map((r) => Number(r.rubroId)));
    return rubros.filter((r) => !taken.has(Number(r.value)));
  };

  const save = () => {
    setSent(true);
    if (Object.keys(errors).length > 0) return;
    setBusy(true);
    const body = buildChangePayload({ form: formState, items, edits, newRows, budgetRows });
    if (Number(formState.id) > 0) request.PUT(`${changesPath(projectId)}/${formState.id}`, body, done, () => setBusy(false));
    else request.POST(changesPath(projectId), body, done, () => setBusy(false));
  };

  const runPending = () => {
    const action = pending;
    setPending(null);
    if (!action) return;
    setBusy(true);
    const url = `${changesPath(projectId)}/${action.change.id}`;
    if (action.action === 'approve') request.POST(`${url}/approve`, {}, done, () => setBusy(false));
    else request.DELETE(url, done, () => setBusy(false));
  };

  return {
    changes, items, hasItems, open, busy, sent: sent, errors: sent ? errors : {}, delta, canAdd, canApprove, formState, onInputChange, edits, onEditChange, newRows, addNewRow, removeNewRow, onNewRowChange,
    hasBudget, budget, budgetRows, costDelta, addBudgetRow, removeBudgetRow, onBudgetRowChange, rubroOptionsFor,
    attachFor, toggleAttachments, attachAccess, printChange, propsToModalViewPdf,
    startNew, edit, close, save, pending, setPending, runPending
  };
};
