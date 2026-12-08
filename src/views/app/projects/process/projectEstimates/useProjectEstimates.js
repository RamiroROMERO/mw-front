import { useEffect, useMemo, useState } from 'react';
import { request } from '@Helpers/core';
import { useForm } from '@Hooks';
import {
  EMPTY_ITEM, INITIAL_ESTIMATE_FORM, INITIAL_INVOICE_FORM, availableQuantity, buildItemsPayload, buildLinesPayload, estimateLinesPath, itemsPath, itemsToForm, normalizeItems, quantitiesFromLines, validateItems, validateLineQuantities, estimatePrintOptions, buildEstimatePayload, buildInvoicePayload, canAddEstimate, estimatesPath, invoiceOptionsPath, invoicePath, mapEstimateToForm,
  normalizeEstimates, normalizeInvoiceOptions, validateEstimate, validateInvoiceForm
} from './estimateRules';
import { usePdfPreview } from '@Hooks';
import { getPrivilegeData } from '@Helpers/Utils';
import { PROJECTS_PRIVILEGE, localToday } from '../projects/projectRules';

// Estimaciones de un proyecto externo (SPEC v2-177-sr parte E1). Validación local con las reglas del back (un formulario inválido se marca y NO llama al back); aprobar y anular piden
// confirmación y recargan la lista (el back recalcula y es quien manda). Un rechazo muestra su mensaje real (`request` ya lo notifica).
export const useProjectEstimates = ({ projectId, kind, phase, startDate, onChanged }) => {
  const [data, setData] = useState(normalizeEstimates());
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(null); // { action: 'approve' | 'void', id }
  const { formState, onInputChange, onResetForm, setBulkForm } = useForm({ ...INITIAL_ESTIMATE_FORM });
  // Renglones del contrato (estimaciones por renglón): con renglones el avance se captura como cantidades por renglón; sin ellos, como monto.
  const [items, setItems] = useState([]);
  const [quantities, setQuantities] = useState({}); // { [itemId]: texto }
  const [ownQuantities, setOwnQuantities] = useState({}); // lo que la estimación en edición ya tenía (se devuelve al disponible)
  const hasItems = data.hasItems && items.length > 0;
  const lineItems = useMemo(() => items.map((item) => ({ ...item, available: availableQuantity(item, ownQuantities[item.id]) })), [items, ownQuantities]);
  const errors = useMemo(() => {
    const base = validateEstimate(hasItems ? { ...formState, grossAmount: '1' } : formState, { startDate, today: localToday() });
    return hasItems ? { ...base, ...(Object.keys(validateLineQuantities(lineItems, quantities)).length > 0 ? { lines: validateLineQuantities(lineItems, quantities) } : {}) } : base;
  }, [formState, startDate, hasItems, lineItems, quantities]);
  const canAdd = canAddEstimate(kind, phase, true);
  // Editor de renglones del contrato: se cambian mientras no haya estimaciones vigentes.
  const [itemRows, setItemRows] = useState([]);
  const [itemsSent, setItemsSent] = useState(false);
  const itemErrors = useMemo(() => validateItems(itemRows), [itemRows]);
  // Facturar (parte E2): panel con los datos de la factura; las opciones (documentos, áreas y servicios) se piden la primera vez que se abre.
  const [invoiceFor, setInvoiceFor] = useState(null); // fila de la estimación que se factura
  const [invoiceOptions, setInvoiceOptions] = useState(normalizeInvoiceOptions());
  const [invoiceSent, setInvoiceSent] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState({ ...INITIAL_INVOICE_FORM });
  const invoiceErrors = useMemo(() => validateInvoiceForm(invoiceForm, { estimateDate: invoiceFor?.date, today: localToday() }), [invoiceForm, invoiceFor]);

  // Adjuntos (Drive) de la estimación elegida: se muestran bajo la tabla; subir con fn_update y eliminar con fn_delete de la pantalla (el back valida igual).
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
  const { previewPdf, propsToModalViewPdf } = usePdfPreview({ setLoading: setBusy, title: 'modal.viewDocument.projectEstimate' });
  const printEstimate = (row) => previewPdf(estimatePrintOptions(projectId, row));

  const load = () => {
    setBusy(true);
    request.GET(estimatesPath(projectId), (resp) => { setData(normalizeEstimates(resp.data)); setBusy(false); }, () => setBusy(false));
    request.GET(itemsPath(projectId), (resp) => { const list = normalizeItems(resp.data); setItems(list); setItemRows(itemsToForm(list)); }, () => { });
  };

  useEffect(() => { load(); }, [projectId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Agregar y editar una estimación se hace en una ventana (ModalEstimate): se abre en blanco (nueva) o con la fila elegida (editar) y se cierra al guardar o cancelar.
  const [estimateModalOpen, setEstimateModalOpenState] = useState(false);
  const done = () => { setSent(false); onResetForm(); setQuantities({}); setOwnQuantities({}); setEstimateModalOpenState(false); load(); if (onChanged) onChanged(); };

  const save = () => {
    setSent(true);
    if (Object.keys(errors).length > 0) return;
    setBusy(true);
    const body = hasItems ? { ...buildEstimatePayload({ ...formState, grossAmount: 1 }), lines: buildLinesPayload(lineItems, quantities) } : buildEstimatePayload(formState);
    if (hasItems) delete body.grossAmount;
    if (Number(formState.id) > 0) request.PUT(`${estimatesPath(projectId)}/${formState.id}`, body, done, () => setBusy(false));
    else request.POST(estimatesPath(projectId), body, done, () => setBusy(false));
  };

  const edit = (row) => {
    setSent(false);
    setEstimateModalOpenState(true);
    setBulkForm(mapEstimateToForm(row));
    if (hasItems) request.GET(estimateLinesPath(projectId, row.id), (resp) => { const own = quantitiesFromLines(resp.data || []); setOwnQuantities(own); setQuantities(own); }, () => { });
  };
  const cancelEdit = () => { setSent(false); onResetForm(); setQuantities({}); setOwnQuantities({}); setEstimateModalOpenState(false); };
  const setEstimateModalOpen = (open) => { if (open) setEstimateModalOpenState(true); else cancelEdit(); };
  const openNewEstimate = () => { cancelEdit(); setEstimateModalOpenState(true); };
  const onQuantityChange = (itemId, value) => setQuantities((current) => ({ ...current, [itemId]: value }));

  // Agregar y editar un renglón se hace en una ventana (ModalContractItem): aquí solo se abre con el renglón elegido (-1 = nuevo) y se aplica lo aceptado a la lista; guardar los renglones lo hace saveItems.
  const [itemModal, setItemModal] = useState({ open: false, index: -1 });
  const openItemModal = (index = -1) => setItemModal({ open: true, index });
  const setItemModalOpen = (open) => setItemModal((current) => ({ ...current, open }));
  const applyItem = (index, row) => setItemRows((current) => (index >= 0 ? current.map((item, i) => (i === index ? { ...item, ...row } : item)) : [...current, { ...EMPTY_ITEM, ...row }]));
  const removeItemRow = (index) => setItemRows((current) => current.filter((_, i) => i !== index));
  const saveItems = () => {
    setItemsSent(true);
    if (Object.keys(itemErrors).length > 0) return;
    setBusy(true);
    request.PUT(itemsPath(projectId), buildItemsPayload(itemRows), () => { setItemsSent(false); done(); }, () => setBusy(false));
  };

  const openInvoice = (row) => {
    setInvoiceSent(false);
    setInvoiceForm({ ...INITIAL_INVOICE_FORM, date: localToday() });
    setInvoiceFor(row);
    request.GET(invoiceOptionsPath(projectId), (resp) => setInvoiceOptions(normalizeInvoiceOptions(resp.data)), () => { });
  };
  const closeInvoice = () => { setInvoiceFor(null); setInvoiceSent(false); };
  const onInvoiceChange = (e) => setInvoiceForm((current) => ({ ...current, [e.target.name]: e.target.value }));
  const submitInvoice = () => {
    setInvoiceSent(true);
    if (Object.keys(invoiceErrors).length > 0) return;
    setBusy(true);
    request.POST(invoicePath(projectId, invoiceFor.id), buildInvoicePayload(invoiceForm), () => { closeInvoice(); done(); }, () => setBusy(false));
  };

  const runPending = () => {
    const action = pending;
    setPending(null);
    if (!action) return;
    setBusy(true);
    if (action.action === 'approve') request.POST(`${estimatesPath(projectId)}/${action.id}/approve`, {}, done, () => setBusy(false));
    else request.DELETE(`${estimatesPath(projectId)}/${action.id}`, done, () => setBusy(false));
  };

  return {
    items: lineItems, hasItems, quantities, onQuantityChange, itemRows, itemErrors: itemsSent ? itemErrors : {}, itemModal, openItemModal, setItemModalOpen, applyItem, removeItemRow, saveItems,
    invoiceFor, invoiceOptions, invoiceForm, invoiceErrors: invoiceSent ? invoiceErrors : {}, openInvoice, closeInvoice, onInvoiceChange, submitInvoice,
    attachFor, toggleAttachments, attachAccess, printEstimate, propsToModalViewPdf, data, busy, sent, formState, onInputChange, errors: sent ? errors : {}, canAdd, save, edit, cancelEdit, estimateModalOpen, setEstimateModalOpen, openNewEstimate, pending, setPending, runPending };
};
