// Reglas del front de los recordatorios de cobro por correo (SPEC v2-205-sr). Mismos casos que reminderRules.js del back.
export const REMINDERS_PATH = 'billing/process/collections';
export const SKIP_REASONS = ['disabled', 'optOut', 'openPromise', 'noEmail', 'recent', 'sentToday', 'noLevel'];

const intIn = (v, min, max) => /^\d+$/.test(String(v ?? '').trim()) && Number(v) >= min && Number(v) <= max;

// Errores por campo (id de traducción); vacío = válido.
export const validateLevel = (form) => {
  const errors = {};
  const name = String(form.name ?? '').trim();
  const subject = String(form.subject ?? '').trim();
  if (name.length < 3 || name.length > 60) errors.name = 'page.collections.reminders.error.name';
  if (!intIn(form.minDays, 1, 365)) errors.minDays = 'page.collections.reminders.error.minDays';
  if (!intIn(form.repeatDays, 1, 365)) errors.repeatDays = 'page.collections.reminders.error.repeatDays';
  const bal = Number(form.minBalance === '' ? 0 : form.minBalance);
  if (!Number.isFinite(bal) || bal < 0) errors.minBalance = 'page.collections.reminders.error.minBalance';
  if (subject.length < 3 || subject.length > 120) errors.subject = 'page.collections.reminders.error.subject';
  if (String(form.introText ?? '').trim().length > 500) errors.introText = 'page.collections.reminders.error.introText';
  return errors;
};

export const buildLevelPayload = (form) => ({
  name: String(form.name).trim(), subject: String(form.subject).trim(), introText: String(form.introText ?? '').trim(),
  minDays: Number(form.minDays), repeatDays: Number(form.repeatDays), minBalance: Number(form.minBalance === '' ? 0 : form.minBalance), active: Boolean(form.active)
});

export const reasonId = (reason) => `page.collections.reminders.reason.${SKIP_REASONS.includes(reason) ? reason : 'other'}`;

export const normalizePreview = (data) => ({
  date: data?.date || '', enabled: Boolean(data?.enabled), willSend: Number(data?.willSend) || 0, rows: Array.isArray(data?.rows) ? data.rows : []
});
export const normalizeDso = (data) => ({
  dso: Number(data?.dso) || 0, overdueDso: Number(data?.overdueDso) || 0, balance: Number(data?.balance) || 0, trend: Array.isArray(data?.trend) ? data.trend : []
});
