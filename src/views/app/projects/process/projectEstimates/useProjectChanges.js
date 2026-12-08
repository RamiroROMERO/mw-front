import { useEffect, useMemo, useState } from 'react';
import { request } from '@Helpers/core';
import { useForm } from '@Hooks';
import { getPrivilegeData } from '@Helpers/Utils';
import { localToday } from '../projects/projectRules';
import { itemsPath, normalizeItems } from './estimateRules';
import {
  EMPTY_NEW_ITEM, INITIAL_CHANGE_FORM, PRIVILEGE_APPROVE, buildChangePayload, canAddChange, changeDelta, changesPath, editsFromItems, newRowsFromLines, normalizeChanges, validateChange
} from './changeOrderRules';

const readPrivilege = (code) => {
  try {
    return Boolean(getPrivilegeData(code).active);
  } catch {
    return false;
  }
};

// Órdenes de cambio de un proyecto externo (SPEC v2-177-sr). Validación local con las reglas del back (un formulario inválido se marca y NO llama al back); aprobar y anular piden confirmación.
// Un rechazo muestra su mensaje real (`request` ya lo notifica).
export const useProjectChanges = ({ projectId, kind, phase, startDate, onChanged }) => {
  const [changes, setChanges] = useState([]);
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(null); // { action: 'approve' | 'remove', change }
  const [edits, setEdits] = useState({});
  const [newRows, setNewRows] = useState([]);
  const { formState, onInputChange, onResetForm, setBulkForm } = useForm({ ...INITIAL_CHANGE_FORM });

  const canApprove = useMemo(() => readPrivilege(PRIVILEGE_APPROVE), []);
  const canAdd = canAddChange(kind, phase);
  const hasItems = items.length > 0;
  const errors = useMemo(() => validateChange({ form: formState, items, edits, newRows }, { startDate, today: localToday() }), [formState, items, edits, newRows, startDate]);
  const delta = useMemo(() => changeDelta({ form: formState, items, edits, newRows }), [formState, items, edits, newRows]);

  const load = () => {
    setBusy(true);
    request.GET(changesPath(projectId), (resp) => { setChanges(normalizeChanges(resp.data)); setBusy(false); }, () => setBusy(false));
    request.GET(itemsPath(projectId), (resp) => setItems(normalizeItems(resp.data)), () => {});
  };

  useEffect(() => { load(); }, [projectId]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => { setOpen(false); setSent(false); onResetForm(); setEdits({}); setNewRows([]); };
  const done = () => { close(); load(); if (onChanged) onChanged(); };

  const startNew = () => {
    setSent(false);
    setBulkForm({ ...INITIAL_CHANGE_FORM, date: localToday() });
    setEdits(editsFromItems(items));
    setNewRows([]);
    setOpen(true);
  };

  const edit = (change) => {
    setSent(false);
    request.GET(`${changesPath(projectId)}/${change.id}`, (resp) => {
      const lines = (resp.data && resp.data.lines) || [];
      setBulkForm({ id: change.id, date: change.date, description: change.description, amountDelta: String(change.amountDelta) });
      setEdits(editsFromItems(items, lines));
      setNewRows(newRowsFromLines(lines));
      setOpen(true);
    }, () => {});
  };

  const onEditChange = (itemId, field, value) => setEdits((current) => ({ ...current, [itemId]: { ...current[itemId], [field]: value } }));
  const addNewRow = () => setNewRows((current) => [...current, { ...EMPTY_NEW_ITEM }]);
  const removeNewRow = (index) => setNewRows((current) => current.filter((_, i) => i !== index));
  const onNewRowChange = (index, field, value) => setNewRows((current) => current.map((row, i) => (i === index ? { ...row, [field]: value } : row)));

  const save = () => {
    setSent(true);
    if (Object.keys(errors).length > 0) return;
    setBusy(true);
    const body = buildChangePayload({ form: formState, items, edits, newRows });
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
    startNew, edit, close, save, pending, setPending, runPending
  };
};
