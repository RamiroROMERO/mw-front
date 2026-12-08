// Órdenes de cambio de un proyecto externo (SPEC v2-177-sr): mismas validaciones que el back (un formulario inválido se marca y NO llama al back). El back decide (permiso especial, estado de los
// renglones y del contrato al aprobar); aquí solo se presenta lo que cambia y cuánto suma al contrato.
import { PROJECTS_PATH, localToday, isCalendarDate } from '../projects/projectRules';
import { isQuantity, lineAmount, MAX_DESCRIPTION } from './estimateRules';

export const PRIVILEGE_APPROVE = '99.03.007';
export const changesPath = (projectId) => `${PROJECTS_PATH}/${projectId}/changes`;
export const CHANGE_PHASES = Object.freeze({ DRAFT: 'BORRADOR', APPROVED: 'APROBADA', VOIDED: 'ANULADA' });
export const CHANGE_PHASE_TEXT = Object.freeze({ BORRADOR: 'page.accProjects.change.phase.draft', APROBADA: 'page.accProjects.change.phase.approved', ANULADA: 'page.accProjects.change.phase.voided' });
export const CHANGE_PHASE_COLOR = Object.freeze({ BORRADOR: 'warning', APROBADA: 'success', ANULADA: 'secondary' });

export const INITIAL_CHANGE_FORM = Object.freeze({ id: 0, date: '', description: '', amountDelta: '' });
export const EMPTY_NEW_ITEM = Object.freeze({ description: '', unit: '', quantity: '', unitPrice: '' });
// Ajuste al presupuesto de costos por rubro (SPEC v2-189-sr): una fila { rubroId, delta (+/-) }.
export const EMPTY_BUDGET_ROW = Object.freeze({ rubroId: 0, delta: '' });
export const MAX_BUDGET_ROWS = 200;

const text = (value) => String(value ?? '').trim();
const isPrice = (value) => text(value) !== '' && Number.isFinite(Number(value)) && Number(value) > 0 && Number(value) <= 99999999999.99 && Math.abs(Number(value) * 100 - Math.round(Number(value) * 100)) < 1e-6;
const units = (value) => Math.round(Number(value) * 10000);
const cents = (value) => Math.round(Number(value) * 100);

// Un renglón cambia si su cantidad o su precio capturados difieren de los actuales.
export const isChanged = (item, edit) => !!edit && text(edit.quantity) !== '' && text(edit.unitPrice) !== '' && (units(edit.quantity) !== units(item.quantity) || cents(edit.unitPrice) !== cents(item.unitPrice));
export const changedItems = (items = [], edits = {}) => items.filter((item) => isChanged(item, edits[item.id]));
const filledNew = (row = {}) => ['description', 'unit', 'quantity', 'unitPrice'].some((key) => text(row[key]) !== '');

// Valores iniciales de la edición: lo que tiene hoy el contrato (o lo de la orden en borrador que se edita).
export const editsFromItems = (items = [], lines = []) => {
  const byItem = new Map(lines.filter((l) => !l.isNew).map((l) => [Number(l.itemId), l]));
  return Object.fromEntries(items.map((item) => {
    const line = byItem.get(Number(item.id));
    return [item.id, { quantity: String(line ? line.quantity : item.quantity), unitPrice: String(line ? line.unitPrice : item.unitPrice) }];
  }));
};
export const newRowsFromLines = (lines = []) => lines.filter((l) => l.isNew).map((l) => ({ description: l.description, unit: l.unit, quantity: String(l.quantity), unitPrice: String(l.unitPrice) }));

// Cuánto suma (o resta) la orden al contrato, en pesos (centavos exactos). Sin renglones es el monto capturado.
export const changeDelta = ({ form = {}, items = [], edits = {}, newRows = [] }) => {
  if (items.length === 0) return Number.isFinite(Number(form.amountDelta)) && text(form.amountDelta) !== '' ? Math.round(Number(form.amountDelta) * 100) / 100 : 0;
  let total = 0;
  changedItems(items, edits).forEach((item) => {
    const edit = edits[item.id];
    if (isQuantity(edit.quantity) && isPrice(edit.unitPrice)) total += Math.round(lineAmount(edit.quantity, edit.unitPrice) * 100) - Math.round(Number(item.amount) * 100);
  });
  newRows.filter(filledNew).forEach((row) => { if (isQuantity(row.quantity) && isPrice(row.unitPrice)) total += Math.round(lineAmount(row.quantity, row.unitPrice) * 100); });
  return total / 100;
};

// ---- Presupuesto de costos (SPEC v2-189-sr): mismas reglas que el back (rubro elegido y sin repetir, ajuste distinto de 0 con 2 decimales, el rubro no queda en negativo) ----
const filledBudget = (row = {}) => Number(row.rubroId) > 0 || text(row.delta) !== '';
export const filledBudgetRows = (rows = []) => rows.filter(filledBudget);
const isDelta = (value) => text(value) !== '' && Number.isFinite(Number(value)) && Number(value) !== 0 && Math.abs(Number(value)) <= 99999999999.99 && Math.abs(Number(value) * 100 - Math.round(Number(value) * 100)) < 1e-6;
export const budgetRowsFromLines = (lines = []) => lines.map((l) => ({ rubroId: Number(l.rubroId), delta: String(l.deltaAmount) }));

// Presupuesto del rubro hoy (0 si no está presupuestado) y como queda con el ajuste de la fila.
export const budgetCurrentOf = (current = [], rubroId) => Number((current.find((l) => Number(l.rubroId) === Number(rubroId)) || {}).amount) || 0;
export const budgetResultOf = (current, row) => (Number(row.rubroId) > 0 && isDelta(row.delta) ? (cents(budgetCurrentOf(current, row.rubroId)) + cents(row.delta)) / 100 : null);

// Cuánto sube (o baja) el costo presupuestado en total, en pesos (centavos exactos); solo cuentan las filas con ajuste válido.
export const budgetDeltaTotal = (rows = []) => filledBudgetRows(rows).reduce((sum, r) => (isDelta(r.delta) ? sum + cents(r.delta) : sum), 0) / 100;

// Errores por fila ({ índice: { rubro, delta } }); `current`: presupuesto de hoy [{ rubroId, amount }].
export const validateBudgetRows = (rows = [], current = []) => {
  const errors = {};
  const seen = new Set();
  rows.forEach((row, index) => {
    if (!filledBudget(row)) return;
    const e = {};
    if (!(Number(row.rubroId) > 0)) e.rubro = 'page.accProjects.change.error.budgetRubro';
    else if (seen.has(Number(row.rubroId))) e.rubro = 'page.accProjects.change.error.budgetDuplicated';
    else seen.add(Number(row.rubroId));
    if (!isDelta(row.delta)) e.delta = 'page.accProjects.change.error.budgetDelta';
    else if (Number(row.rubroId) > 0 && (cents(budgetCurrentOf(current, row.rubroId)) + cents(row.delta)) < 0) e.delta = 'page.accProjects.change.error.budgetNegative';
    if (Object.keys(e).length > 0) errors[index] = e;
  });
  return errors;
};

// { campo: claveDeTraducción }; vacío = válido. `rows` y `newRows` llevan los errores por renglón. Con ajuste al presupuesto, el cambio del contrato es opcional.
export const validateChange = ({ form = {}, items = [], edits = {}, newRows = [], budgetRows = [], budget = [] }, { startDate = '', today = localToday() } = {}) => {
  const errors = {};
  const day = text(form.date).slice(0, 10);
  if (!isCalendarDate(day) || day > today) errors.date = 'page.accProjects.change.error.date';
  else if (startDate && day < text(startDate).slice(0, 10)) errors.date = 'page.accProjects.change.error.date';
  if (text(form.description) === '' || text(form.description).length > MAX_DESCRIPTION) errors.description = 'page.accProjects.change.error.description';
  const budgetErrors = validateBudgetRows(budgetRows, budget);
  if (Object.keys(budgetErrors).length > 0) errors.budgetRows = budgetErrors;
  const hasBudget = filledBudgetRows(budgetRows).length > 0;
  if (items.length === 0) {
    const delta = Number(form.amountDelta);
    const noAmount = text(form.amountDelta) === '' || delta === 0;
    const badAmount = !Number.isFinite(delta) || Math.abs(delta * 100 - Math.round(delta * 100)) > 1e-6;
    // Sin cambio de contrato solo vale si la orden ajusta el presupuesto; con monto, debe ser válido.
    if (noAmount ? !hasBudget : badAmount) errors.amountDelta = 'page.accProjects.change.error.amount';
    return errors;
  }
  const rows = {};
  items.forEach((item) => {
    const edit = edits[item.id];
    if (!edit) return;
    const e = {};
    if (!isQuantity(edit.quantity)) e.quantity = 'page.accProjects.change.error.quantity';
    if (!isPrice(edit.unitPrice)) e.price = 'page.accProjects.change.error.price';
    if (Object.keys(e).length > 0) rows[item.id] = e;
  });
  const fresh = {};
  newRows.forEach((row, index) => {
    if (!filledNew(row)) return;
    const e = {};
    if (text(row.description) === '' || text(row.description).length > MAX_DESCRIPTION) e.description = 'page.accProjects.change.error.itemDescription';
    if (text(row.unit) === '' || text(row.unit).length > 20) e.unit = 'page.accProjects.change.error.itemUnit';
    if (!isQuantity(row.quantity)) e.quantity = 'page.accProjects.change.error.quantity';
    if (!isPrice(row.unitPrice)) e.price = 'page.accProjects.change.error.price';
    if (Object.keys(e).length > 0) fresh[index] = e;
  });
  if (Object.keys(rows).length > 0) errors.rows = rows;
  if (Object.keys(fresh).length > 0) errors.newRows = fresh;
  if (!errors.rows && !errors.newRows && !hasBudget && changedItems(items, edits).length === 0 && !newRows.some(filledNew)) errors.lines = 'page.accProjects.change.error.noChanges';
  return errors;
};

// Cuerpo para el back: solo los renglones que cambian y los nuevos (sin renglones, el monto) y, si hay, los ajustes al presupuesto por rubro.
export const buildChangePayload = ({ form = {}, items = [], edits = {}, newRows = [], budgetRows = [] }) => {
  const budgetLines = filledBudgetRows(budgetRows).map((r) => ({ rubroId: Number(r.rubroId), delta: Number(r.delta) }));
  const base = { date: text(form.date).slice(0, 10), description: text(form.description).replace(/\s+/g, ' '), ...(budgetLines.length > 0 ? { budgetLines } : {}) };
  if (items.length === 0) return { ...base, amountDelta: text(form.amountDelta) === '' ? 0 : Number(form.amountDelta) };
  return {
    ...base,
    lines: [
      ...changedItems(items, edits).map((item) => ({ itemId: item.id, quantity: Number(edits[item.id].quantity), unitPrice: Number(edits[item.id].unitPrice) })),
      ...newRows.filter(filledNew).map((row) => ({ itemId: 0, description: text(row.description).replace(/\s+/g, ' '), unit: text(row.unit), quantity: Number(row.quantity), unitPrice: Number(row.unitPrice) }))
    ]
  };
};

export const normalizeChanges = (data) => (Array.isArray(data) ? data : []).map((c) => ({
  id: Number(c.id) || 0, number: Number(c.number) || 0, date: text(c.date).slice(0, 10), description: text(c.description), phase: c.phase, amountDelta: Number(c.amountDelta) || 0,
  contractBefore: Number(c.contractBefore) || 0, contractAfter: Number(c.contractAfter) || 0, costDelta: Number(c.costDelta) || 0
}));

// Impresión de la orden de cambio (SPEC v2-190-sr): el back arma el PDF de lo GUARDADO y la pantalla lo muestra en el visor antes de descargar; la orden debe estar guardada (id > 0).
export const changePrintOptions = (projectId, row) => ({ path: changesPath(projectId), id: Number(row?.id) || 0, suffix: 'print', valueTitle: row?.number ?? '' });

export const canAddChange = (kind, phase) => Number(kind) === 2 && (phase === 'ABIERTO' || phase === 'EJECUCION');
export const canEditChange = (change) => change.phase === CHANGE_PHASES.DRAFT;
export const canApproveChange = (change, canApprove) => change.phase === CHANGE_PHASES.DRAFT && !!canApprove;
// Un borrador se elimina; una aprobada solo se anula si es la última aprobada y el usuario tiene el permiso especial.
export const canRemoveChange = (change, changes = [], canApprove = false) => {
  if (change.phase === CHANGE_PHASES.DRAFT) return true;
  if (change.phase !== CHANGE_PHASES.APPROVED || !canApprove) return false;
  const lastApproved = changes.filter((c) => c.phase === CHANGE_PHASES.APPROVED).reduce((max, c) => Math.max(max, c.number), 0);
  return change.number === lastApproved;
};
