// Estimaciones (avances facturables) de un proyecto externo (SPEC v2-177-sr parte E1). Mismas validaciones que el back (EstimateService); el cálculo del anticipo, la retención y el ISV
// lo hace SOLO el back (aquí no se duplica): la pantalla muestra lo que éste devuelve. Cada mensaje es la CLAVE de traducción.
import { PROJECTS_PATH, isCalendarDate, localToday } from './projectRules';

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

export const canEditEstimate = (phase) => phase === ESTIMATE_PHASES.DRAFT;
export const canApproveEstimate = (phase) => phase === ESTIMATE_PHASES.DRAFT;
export const canVoidEstimate = (phase) => phase === ESTIMATE_PHASES.DRAFT || phase === ESTIMATE_PHASES.APPROVED;

// Solo un proyecto externo y vivo (Abierto o En ejecución) recibe estimaciones nuevas.
export const canAddEstimate = (kind, phase, saved) => saved && Number(kind) === 2 && (phase === 'ABIERTO' || phase === 'EJECUCION');

export const normalizeEstimates = (data) => ({
  summary: data?.summary && typeof data.summary === 'object' ? data.summary : {},
  rows: Array.isArray(data?.rows) ? data.rows : []
});
