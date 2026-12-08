// Estimaciones (avances facturables) de un proyecto externo (SPEC v2-177-sr parte E1). Mismas validaciones que el back (EstimateService); el cálculo del anticipo, la retención y el ISV
// lo hace SOLO el back (aquí no se duplica): la pantalla muestra lo que éste devuelve. Cada mensaje es la CLAVE de traducción.
import { PROJECTS_PATH, isCalendarDate, localToday } from '../projects/projectRules';

export const ESTIMATE_PHASES = Object.freeze({ DRAFT: 'BORRADOR', APPROVED: 'APROBADA', INVOICED: 'FACTURADA', VOIDED: 'ANULADA' });
export const MAX_DESCRIPTION = 200;
export const estimatesPath = (projectId) => `${PROJECTS_PATH}/${projectId}/estimates`;

export const PHASE_TEXT = Object.freeze({
  BORRADOR: 'page.accProjects.estimate.phase.draft', APROBADA: 'page.accProjects.estimate.phase.approved',
  FACTURADA: 'page.accProjects.estimate.phase.invoiced', ANULADA: 'page.accProjects.estimate.phase.voided'
});
export const PHASE_COLOR = Object.freeze({ BORRADOR: 'warning', APROBADA: 'info', FACTURADA: 'success', ANULADA: 'danger' });

export const INITIAL_ESTIMATE_FORM = Object.freeze({ id: 0, date: '', description: '', grossAmount: '' });

const text = (value) => String(value ?? '').trim();

export const validateEstimate = (form = {}, { startDate = '', today = localToday() } = {}) => {
  const errors = {};
  const day = text(form.date).slice(0, 10);
  if (!isCalendarDate(day)) errors.date = 'page.accProjects.estimate.error.date';
  else if (day > today) errors.date = 'page.accProjects.estimate.error.dateFuture';
  else if (text(startDate) && day < text(startDate).slice(0, 10)) errors.date = 'page.accProjects.estimate.error.dateBeforeStart';
  const gross = text(form.grossAmount);
  if (gross === '' || !Number.isFinite(Number(gross)) || Number(gross) <= 0 || Math.abs(Number(gross) * 100 - Math.round(Number(gross) * 100)) > 1e-6) errors.grossAmount = 'page.accProjects.estimate.error.amount';
  if (text(form.description).length > MAX_DESCRIPTION) errors.description = 'page.accProjects.estimate.error.description';
  return errors;
};

export const buildEstimatePayload = (form = {}) => ({ date: text(form.date).slice(0, 10), description: text(form.description).replace(/\s+/g, ' '), grossAmount: Number(form.grossAmount) });

export const mapEstimateToForm = (row = {}) => ({ id: Number(row.id) || 0, date: text(row.date).slice(0, 10), description: text(row.description), grossAmount: String(Number(row.grossAmount) || '') });

// Facturar una estimación aprobada (parte E2): documento fiscal, producto de tipo servicio, área de facturación y fecha. El back valida igual.
export const INITIAL_INVOICE_FORM = Object.freeze({ documentCode: '', productCode: '', areaId: 0, date: '' });

export const validateInvoiceForm = (form = {}, { estimateDate = '', today = localToday() } = {}) => {
  const errors = {};
  if (!text(form.documentCode)) errors.documentCode = 'page.accProjects.estimate.invoice.error.document';
  if (!text(form.productCode)) errors.productCode = 'page.accProjects.estimate.invoice.error.product';
  if (!(Number(form.areaId) > 0)) errors.areaId = 'page.accProjects.estimate.invoice.error.area';
  const day = text(form.date).slice(0, 10);
  if (!isCalendarDate(day)) errors.date = 'page.accProjects.estimate.invoice.error.date';
  else if (day > today) errors.date = 'page.accProjects.estimate.invoice.error.dateFuture';
  else if (text(estimateDate) && day < text(estimateDate).slice(0, 10)) errors.date = 'page.accProjects.estimate.invoice.error.dateBefore';
  return errors;
};

export const buildInvoicePayload = (form = {}) => ({ documentCode: text(form.documentCode), productCode: text(form.productCode), areaId: Number(form.areaId), date: text(form.date).slice(0, 10) });

export const invoiceOptionsPath = (projectId) => `${estimatesPath(projectId)}/invoiceOptions`;
export const invoicePath = (projectId, estimateId) => `${estimatesPath(projectId)}/${estimateId}/invoice`;

export const normalizeInvoiceOptions = (data) => ({
  documents: (Array.isArray(data?.documents) ? data.documents : []).map((d) => ({ value: text(d.code), label: `${d.code} - ${d.name}` })),
  areas: (Array.isArray(data?.areas) ? data.areas : []).map((a) => ({ value: Number(a.id), label: a.name })),
  services: (Array.isArray(data?.services) ? data.services : []).map((p) => ({ value: text(p.code), label: `${p.code} - ${p.name}` }))
});

// Solo una estimación aprobada y sin factura se factura; una facturada muestra su factura.
export const canInvoiceEstimate = (phase, invoiceId = 0) => phase === ESTIMATE_PHASES.APPROVED && !(Number(invoiceId) > 0);

export const canEditEstimate = (phase) => phase === ESTIMATE_PHASES.DRAFT;
export const canApproveEstimate = (phase) => phase === ESTIMATE_PHASES.DRAFT;
export const canVoidEstimate = (phase) => phase === ESTIMATE_PHASES.DRAFT || phase === ESTIMATE_PHASES.APPROVED;

// Solo un proyecto externo y vivo (Abierto o En ejecución) recibe estimaciones nuevas.
export const canAddEstimate = (kind, phase, saved) => saved && Number(kind) === 2 && (phase === 'ABIERTO' || phase === 'EJECUCION');

export const normalizeEstimates = (data) => ({
  hasItems: Boolean(data?.project?.hasItems),
  summary: data?.summary && typeof data.summary === 'object' ? data.summary : {},
  rows: Array.isArray(data?.rows) ? data.rows : []
});

// Impresión de la estimación (parte E3b): el back arma el PDF de lo GUARDADO y la pantalla lo muestra en el visor antes de descargar; la estimación debe estar guardada (id > 0).
export const estimatePrintOptions = (projectId, row) => ({ path: `${estimatesPath(projectId)}`, id: Number(row?.id) || 0, suffix: 'print', valueTitle: row?.number ?? '' });

// ---- Renglones del contrato y avance por renglón (SPEC v2-177-sr, estimaciones por renglón). Mismas reglas del back; los importes los define el back, aquí solo se muestran. ----
export const itemsPath = (projectId) => `${PROJECTS_PATH}/${projectId}/items`;
export const estimateLinesPath = (projectId, estimateId) => `${estimatesPath(projectId)}/${estimateId}/lines`;
export const MAX_ITEMS = 500;

export const isQuantity = (value) => text(value) !== '' && Number.isFinite(Number(value)) && Number(value) > 0 && Number(value) <= 999999999999 && Math.abs(Number(value) * 10000 - Math.round(Number(value) * 10000)) < 1e-6;
const isPrice = (value) => text(value) !== '' && Number.isFinite(Number(value)) && Number(value) > 0 && Math.abs(Number(value) * 100 - Math.round(Number(value) * 100)) < 1e-6;

// Importe de una línea en centavos enteros (cantidad en diezmilésimas x precio en centavos / 10000, mitades hacia arriba), igual que el back.
export const lineAmount = (quantity, unitPrice) => {
  const units = Math.round(Number(quantity) * 10000);
  const cents = Math.round(Number(unitPrice) * 100);
  const total = units * cents;
  return Math.floor((total * 2 + 10000) / 20000) / 100;
};

export const EMPTY_ITEM = Object.freeze({ description: '', unit: '', quantity: '', unitPrice: '' });

export const normalizeItems = (data) => (Array.isArray(data) ? data : []).map((item) => ({
  id: Number(item.id) || 0, number: Number(item.number) || 0, description: text(item.description), unit: text(item.unit), quantity: Number(item.quantity) || 0, unitPrice: Number(item.unitPrice) || 0,
  amount: Number(item.amount) || 0, executedQuantity: Number(item.executedQuantity) || 0, remainingQuantity: Number(item.remainingQuantity) || 0, progressPercent: Number(item.progressPercent) || 0
}));

export const itemsToForm = (items = []) => items.map((item) => ({ description: item.description, unit: item.unit, quantity: String(item.quantity), unitPrice: String(item.unitPrice) }));

// Valida el conjunto de renglones; devuelve { [índice]: { campo: claveDeTraducción }, _list?: clave }.
export const validateItems = (rows = []) => {
  const errors = {};
  if (!Array.isArray(rows) || rows.length === 0) return { _list: 'page.accProjects.items.error.required' };
  if (rows.length > MAX_ITEMS) return { _list: 'page.accProjects.items.error.tooMany' };
  rows.forEach((row, index) => {
    const rowErrors = {};
    if (!text(row.description) || text(row.description).length > 200) rowErrors.description = 'page.accProjects.items.error.description';
    if (!text(row.unit) || text(row.unit).length > 20) rowErrors.unit = 'page.accProjects.items.error.unit';
    if (!isQuantity(row.quantity)) rowErrors.quantity = 'page.accProjects.items.error.quantity';
    if (!isPrice(row.unitPrice)) rowErrors.unitPrice = 'page.accProjects.items.error.price';
    if (Object.keys(rowErrors).length > 0) errors[index] = rowErrors;
  });
  return errors;
};

export const buildItemsPayload = (rows = []) => ({ items: rows.map((row) => ({ description: text(row.description).replace(/\s+/g, ' '), unit: text(row.unit), quantity: Number(row.quantity), unitPrice: Number(row.unitPrice) })) });
export const itemsTotal = (rows = []) => Math.round(rows.reduce((sum, row) => (isQuantity(row.quantity) && isPrice(row.unitPrice) ? sum + Math.round(lineAmount(row.quantity, row.unitPrice) * 100) : sum), 0)) / 100;

// Los renglones se cambian mientras no haya estimaciones vigentes y el proyecto sea un externo vivo.
export const canEditItems = (rows = [], kind, phase) => Number(kind) === 2 && (phase === 'ABIERTO' || phase === 'EJECUCION') && !rows.some((row) => row.phase !== ESTIMATE_PHASES.VOIDED);

// Cantidad disponible de un renglón para una estimación: lo contratado menos lo avanzado por las demás (al editar, lo propio se devuelve).
export const availableQuantity = (item, ownQuantity = 0) => Math.round((Number(item.quantity) - Number(item.executedQuantity) + Number(ownQuantity || 0)) * 10000) / 10000;

// Cantidades digitadas por renglón: { [itemId]: texto }. Vacío = sin avance en ese renglón.
export const validateLineQuantities = (items = [], quantities = {}) => {
  const errors = {};
  let any = false;
  items.forEach((item) => {
    const raw = text(quantities[item.id]);
    if (raw === '') return;
    any = true;
    if (!isQuantity(raw)) errors[item.id] = 'page.accProjects.estimate.error.lineQuantity';
    else if (toUnitsLocal(raw) > toUnitsLocal(item.available)) errors[item.id] = 'page.accProjects.estimate.error.lineExceeded';
  });
  if (!any) errors._list = 'page.accProjects.estimate.error.linesRequired';
  return errors;
};
const toUnitsLocal = (value) => Math.round(Number(value) * 10000);

export const buildLinesPayload = (items = [], quantities = {}) => items.filter((item) => text(quantities[item.id]) !== '').map((item) => ({ itemId: item.id, quantity: Number(quantities[item.id]) }));
export const linesTotal = (items = [], quantities = {}) => Math.round(items.reduce((sum, item) => (isQuantity(quantities[item.id]) ? sum + Math.round(lineAmount(quantities[item.id], item.unitPrice) * 100) : sum), 0)) / 100;
export const quantitiesFromLines = (lines = []) => Object.fromEntries(lines.map((line) => [line.itemId, String(line.quantity)]));
