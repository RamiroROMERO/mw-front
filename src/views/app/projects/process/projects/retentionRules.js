import { PHASES, isCalendarDate } from './projectRules';

// Retención de garantía de un proyecto externo (SPEC v2-177-sr parte E3). Mismas reglas que el back: solo se libera con el proyecto cerrado y algo retenido; la fecha es real, no futura y no anterior al cierre del proyecto.
export const retentionPath = (projectId) => `accounting/process/projects/${projectId}/retention`;
export const releasePath = (projectId) => `${retentionPath(projectId)}/release`;
export const undoPath = (projectId, releaseId) => `${retentionPath(projectId)}/${releaseId}`;

export const normalizeRetention = (data) => ({
  warrantyMonths: Number(data?.warrantyMonths) || 0,
  plannedDate: String(data?.plannedDate || '').slice(0, 10),
  daysLeft: data?.daysLeft === null || data?.daysLeft === undefined ? null : Number(data.daysLeft),
  mayRelease: Boolean(data?.mayRelease),
  held: Number(data?.held) || 0,
  released: Number(data?.released) || 0,
  estimates: Number(data?.estimates) || 0,
  releases: Array.isArray(data?.releases) ? data.releases.map((r) => ({ id: Number(r.id), date: String(r.date || '').slice(0, 10), amount: Number(r.amount) || 0, documentCode: r.documentCode || '' })) : []
});

export const canRelease = (phase, held) => phase === PHASES.CLOSED && Number(held) > 0;

export const validateRelease = (form, today, closeDate = '') => {
  const errors = {};
  const date = String(form?.date || '').trim();
  if (!isCalendarDate(date)) errors.date = 'page.accProjects.retention.error.date';
  else if (today && date > today) errors.date = 'page.accProjects.retention.error.date';
  else if (isCalendarDate(String(closeDate || '')) && date < String(closeDate)) errors.date = 'page.accProjects.retention.error.dateBeforeClose';
  const due = String(form?.dueDate || '').trim();
  if (due && (!isCalendarDate(due) || (isCalendarDate(date) && due < date))) errors.dueDate = 'page.accProjects.retention.error.dueDate';
  return errors;
};

export const buildReleasePayload = (form) => {
  const body = { date: String(form.date).trim() };
  if (String(form.dueDate || '').trim()) body.dueDate = String(form.dueDate).trim();
  return body;
};
