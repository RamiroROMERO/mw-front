import { validateAlertPercent } from './budgetControlRules';
// Reglas de campos de Proyectos (SPEC v2-177-sr, parte A). Son las mismas que valida el back (ProjectDTO y projectRules): el back es quien decide, y esto solo evita una
// llamada que ya se sabe rechazada. Cada mensaje es la CLAVE de traducción (el campo la traduce).

export const MIN_NAME = 5;
export const MAX_NAME = 100;
export const MAX_DESCRIPTION = 4000;
export const MAX_BUDGET = 99999999999.99;
export const NO_DATE = '1900-01-01';
export const PROJECTS_PATH = 'accounting/process/projects';
export const REOPEN_PRIVILEGE = '99.03.004';
export const PROJECTS_PRIVILEGE = '09.02.001';

export const PHASES = Object.freeze({ OPEN: 'ABIERTO', IN_PROGRESS: 'EJECUCION', SUSPENDED: 'SUSPENDIDO', CLOSED: 'CERRADO', VOIDED: 'ANULADO' });
export const KINDS = Object.freeze({ INTERNAL: 1, EXTERNAL: 2 });

// Clave de traducción del texto de cada estado y color de su insignia.
export const PHASE_TEXT = Object.freeze({
  [PHASES.OPEN]: 'page.accProjects.phase.open',
  [PHASES.IN_PROGRESS]: 'page.accProjects.phase.inProgress',
  [PHASES.SUSPENDED]: 'page.accProjects.phase.suspended',
  [PHASES.CLOSED]: 'page.accProjects.phase.closed',
  [PHASES.VOIDED]: 'page.accProjects.phase.voided'
});
export const PHASE_COLOR = Object.freeze({
  [PHASES.OPEN]: 'info', [PHASES.IN_PROGRESS]: 'success', [PHASES.SUSPENDED]: 'warning', [PHASES.CLOSED]: 'secondary', [PHASES.VOIDED]: 'danger'
});

export const INITIAL_PROJECT_FORM = Object.freeze({
  id: 0,
  name: '',
  description: '',
  kind: KINDS.INTERNAL,
  costCtaCode: '',
  responsibleId: 0,
  startDate: '',
  budgetAmount: '',
  warrantyMonths: '0',
  budgetAlertPercent: '80',
  budgetControl: false,
  customerId: 0,
  contractAmount: '',
  advanceAmount: '',
  retentionPercent: '',
  taxPercent: '',
  incomeCtaCode: '',
  advanceCtaCode: '',
  retentionCtaCode: '',
  wipAssetCtaCode: '',
  wipLiabilityCtaCode: '',
  hasEstimates: false,
  phase: '',
  closeDate: '',
  total: 0
});

const text = (value) => String(value ?? '').trim();

// Contrato del proyecto externo (parte E): mismas reglas que valida el back (externalRules.validateContract).
const moneyText = (value) => (value === undefined || value === null || Number(value) === 0 ? '' : String(Number(value)));
const isMoney = (value) => Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= MAX_BUDGET && Math.abs(Number(value) * 100 - Math.round(Number(value) * 100)) < 1e-6;
const isPercent = (value) => Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 100 && Math.abs(Number(value) * 100 - Math.round(Number(value) * 100)) < 1e-6;
const orZero = (value) => (text(value) === '' ? 0 : value);

export const validateContractFields = (form = {}) => {
  const errors = {};
  if (!(Number(form.customerId) > 0)) errors.customerId = 'page.accProjects.error.contract.customer';
  if (text(form.contractAmount) === '' || !isMoney(form.contractAmount) || Number(form.contractAmount) <= 0) errors.contractAmount = 'page.accProjects.error.contract.amount';
  if (!isMoney(orZero(form.advanceAmount)) || Number(orZero(form.advanceAmount)) > Number(form.contractAmount || 0)) errors.advanceAmount = 'page.accProjects.error.contract.advance';
  if (!isPercent(orZero(form.retentionPercent))) errors.retentionPercent = 'page.accProjects.error.contract.percent';
  if (!isPercent(orZero(form.taxPercent))) errors.taxPercent = 'page.accProjects.error.contract.percent';
  if (!text(form.incomeCtaCode)) errors.incomeCtaCode = 'page.accProjects.error.contract.account';
  if (Number(orZero(form.advanceAmount)) > 0 && !text(form.advanceCtaCode)) errors.advanceCtaCode = 'page.accProjects.error.contract.account';
  if (Number(orZero(form.retentionPercent)) > 0 && !text(form.retentionCtaCode)) errors.retentionCtaCode = 'page.accProjects.error.contract.account';
  return errors;
};

// Sin anticipo o sin retención sus cuentas no se envían (el back las deja en blanco).
export const buildContractPayload = (form = {}) => ({
  customerId: Number(form.customerId),
  contractAmount: Number(form.contractAmount),
  advanceAmount: Number(orZero(form.advanceAmount)),
  retentionPercent: Number(orZero(form.retentionPercent)),
  taxPercent: Number(orZero(form.taxPercent)),
  incomeCtaCode: text(form.incomeCtaCode),
  advanceCtaCode: Number(orZero(form.advanceAmount)) > 0 ? text(form.advanceCtaCode) : '',
  retentionCtaCode: Number(orZero(form.retentionPercent)) > 0 ? text(form.retentionCtaCode) : '',
  // Cuentas del ajuste de WIP (SPEC v2-182-sr): opcionales aquí; la corrida las exige.
  wipAssetCtaCode: text(form.wipAssetCtaCode),
  wipLiabilityCtaCode: text(form.wipLiabilityCtaCode)
});

// Fecha de calendario YYYY-MM-DD válida (sin depender de la zona horaria).
export const isCalendarDate = (value) => {
  const t = text(value).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
  const [y, m, d] = t.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
};

// El formato de fecha de la empresa vive en el helper compartido; se vuelve a exportar aquí para las pantallas de Proyectos.
export { formatCompanyDate, companyDateCode } from '@Helpers/companyDate';

export const localToday = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

// Devuelve { campo: claveDeTraducción } con lo que falta o está mal; vacío = válido.
export const validateProject = (form = {}) => {
  const errors = {};
  const name = text(form.name);
  if (name.length === 0) errors.name = 'page.accProjects.error.name.required';
  else if (name.length < MIN_NAME) errors.name = 'page.accProjects.error.name.min';
  else if (name.length > MAX_NAME) errors.name = 'page.accProjects.error.name.max';
  if (text(form.description).length > MAX_DESCRIPTION) errors.description = 'page.accProjects.error.description.max';
  if (!text(form.costCtaCode)) errors.costCtaCode = 'page.accProjects.error.costCtaCode.required';
  if (!(Number(form.responsibleId) > 0)) errors.responsibleId = 'page.accProjects.error.responsibleId.required';
  if (![KINDS.INTERNAL, KINDS.EXTERNAL].includes(Number(form.kind))) errors.kind = 'page.accProjects.error.kind.invalid';
  if (!text(form.startDate)) errors.startDate = 'page.accProjects.error.startDate.required';
  else if (!isCalendarDate(form.startDate)) errors.startDate = 'page.accProjects.error.startDate.invalid';
  const budget = text(form.budgetAmount);
  if (budget !== '' && !(Number.isFinite(Number(budget)) && Number(budget) >= 0 && Number(budget) <= MAX_BUDGET)) errors.budgetAmount = 'page.accProjects.error.budgetAmount.invalid';
  const warranty = text(form.warrantyMonths);
  if (warranty !== '' && !(/^\d+$/.test(warranty) && Number(warranty) >= 0 && Number(warranty) <= 120)) errors.warrantyMonths = 'page.accProjects.error.warrantyMonths.invalid';
  const alertError = validateAlertPercent(form.budgetAlertPercent);
  if (alertError) errors.budgetAlertPercent = alertError;
  if (Number(form.kind) === KINDS.EXTERNAL) Object.assign(errors, validateContractFields(form));
  return errors;
};

// Cuerpo para el back: solo lo editable (el estado, el cierre y el total cambian con sus acciones).
export const buildProjectPayload = (form) => ({
  ...(Number(form.kind) === KINDS.EXTERNAL ? buildContractPayload(form) : {}),
  name: text(form.name).replace(/\s+/g, ' '),
  description: text(form.description),
  kind: Number(form.kind) || KINDS.INTERNAL,
  costCtaCode: text(form.costCtaCode),
  responsibleId: Number(form.responsibleId),
  startDate: text(form.startDate).slice(0, 10),
  budgetAmount: text(form.budgetAmount) === '' ? 0 : Number(form.budgetAmount),
  warrantyMonths: text(form.warrantyMonths) === '' ? 0 : Number(form.warrantyMonths),
  budgetAlertPercent: text(form.budgetAlertPercent) === '' ? 80 : Number(form.budgetAlertPercent),
  budgetControl: Boolean(form.budgetControl)
});

export const mapProjectToForm = (item = {}) => ({
  id: Number(item.id) || 0,
  name: item.name || '',
  description: item.description || '',
  kind: Number(item.kind) || KINDS.INTERNAL,
  costCtaCode: item.costCtaCode || '',
  responsibleId: Number(item.responsibleId) || 0,
  startDate: text(item.startDate).slice(0, 10),
  budgetAmount: item.budgetAmount === undefined || item.budgetAmount === null ? '' : String(Number(item.budgetAmount)),
  warrantyMonths: item.warrantyMonths === undefined || item.warrantyMonths === null ? '0' : String(Number(item.warrantyMonths)),
  budgetAlertPercent: item.budgetAlertPercent === undefined || item.budgetAlertPercent === null ? '80' : String(Number(item.budgetAlertPercent)),
  budgetControl: Boolean(item.budgetControl),
  customerId: Number(item.customerId) || 0,
  contractAmount: moneyText(item.contractAmount),
  advanceAmount: moneyText(item.advanceAmount),
  retentionPercent: moneyText(item.retentionPercent),
  taxPercent: moneyText(item.taxPercent),
  incomeCtaCode: item.incomeCtaCode || '',
  advanceCtaCode: item.advanceCtaCode || '',
  retentionCtaCode: item.retentionCtaCode || '',
  wipAssetCtaCode: item.wipAssetCtaCode || '',
  wipLiabilityCtaCode: item.wipLiabilityCtaCode || '',
  hasEstimates: Boolean(item.hasEstimates),
  phase: item.phase || PHASES.OPEN,
  closeDate: text(item.closeDate).slice(0, 10) === NO_DATE ? '' : text(item.closeDate).slice(0, 10),
  total: Number(item.total) || 0
});

// Un proyecto Cerrado o Anulado no se edita (el back igual lo rechaza).
export const isProjectEditable = (phase) => [PHASES.OPEN, PHASES.IN_PROGRESS, PHASES.SUSPENDED, ''].includes(phase || '');

// Acciones de estado que ofrece la pantalla según el estado actual (mismas transiciones del back). `reopen` solo con el privilegio 99.03.004.
export const phaseActions = (phase, { canReopen = false, saved = true } = {}) => {
  if (!saved) return [];
  switch (phase) {
    case PHASES.OPEN: return ['start', 'suspend', 'close'];
    case PHASES.IN_PROGRESS: return ['suspend', 'close'];
    case PHASES.SUSPENDED: return ['resume', 'close'];
    case PHASES.CLOSED: return canReopen ? ['reopen'] : [];
    default: return [];
  }
};

// Estado destino de cada acción (`reopen` tiene su propia ruta).
export const ACTION_PHASE = Object.freeze({ start: PHASES.IN_PROGRESS, suspend: PHASES.SUSPENDED, resume: PHASES.IN_PROGRESS, close: PHASES.CLOSED });

// Cierre: la fecha debe ser real, no futura y no anterior al inicio del proyecto.
export const validateCloseDate = ({ closeDate, startDate }, today = localToday()) => {
  const date = text(closeDate).slice(0, 10);
  if (!isCalendarDate(date)) return 'page.accProjects.error.closeDate.invalid';
  if (date > today) return 'page.accProjects.error.closeDate.future';
  if (text(startDate) && date < text(startDate).slice(0, 10)) return 'page.accProjects.error.closeDate.beforeStart';
  return null;
};

// Opciones de los combos.
export const userOptions = (rows) => (Array.isArray(rows) ? rows : []).map((r) => ({ value: Number(r.id), label: r.name }));
// Solo cuentas de movimiento y no bloqueadas para quien no tiene la excepción (el back valida igual).
export const accountOptions = (rows) => (Array.isArray(rows) ? rows : [])
  .filter((r) => Number(r.opera) === 1)
  .map((r) => ({ value: r.cta, label: `${r.cta} - ${r.nombre}` }));
// ISV de la factura de un proyecto externo: los tres porcentajes vigentes en Honduras (0, 15 y 18), para no equivocarse al digitar. Un proyecto que ya trae otro porcentaje (dato anterior) lo conserva
// como una opción más, así no se pierde ni se cambia sin querer al abrirlo.
export const TAX_PERCENTS = [0, 15, 18];
export const taxOptions = (current) => {
  const value = Number(current);
  const extra = current !== '' && current !== null && current !== undefined && Number.isFinite(value) && !TAX_PERCENTS.includes(value) ? [value] : [];
  return [...TAX_PERCENTS, ...extra].map((percent) => ({ id: percent, name: `${percent} %` }));
};

export const kindOptions = (t) => [{ id: KINDS.INTERNAL, name: t('page.accProjects.kind.internal') }, { id: KINDS.EXTERNAL, name: t('page.accProjects.kind.external') }];
