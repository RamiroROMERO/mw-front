import { useEffect, useMemo, useState } from 'react';
import { request } from '@Helpers/core';
import { useForm } from '@Hooks';
import {
  INITIAL_ESTIMATE_FORM, INITIAL_INVOICE_FORM, estimatePrintOptions, buildEstimatePayload, buildInvoicePayload, canAddEstimate, estimatesPath, invoiceOptionsPath, invoicePath, mapEstimateToForm,
  normalizeEstimates, normalizeInvoiceOptions, validateEstimate, validateInvoiceForm
} from './estimateRules';
import { usePdfPreview } from '@Hooks';
import { getPrivilegeData } from '@Helpers/Utils';
import { PROJECTS_PRIVILEGE, localToday } from './projectRules';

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
    invoiceFor, invoiceOptions, invoiceForm, invoiceErrors: invoiceSent ? invoiceErrors : {}, openInvoice, closeInvoice, onInvoiceChange, submitInvoice,
    attachFor, toggleAttachments, attachAccess, printEstimate, propsToModalViewPdf, data, busy, sent, formState, onInputChange, errors: sent ? errors : {}, canAdd, save, edit, cancelEdit, pending, setPending, runPending };
};
