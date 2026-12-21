// Solicitudes entre áreas (SPEC v2-222-sr, B-23): reglas puras de pantalla. El back valida y decide todo; aquí solo se espeja para avisar antes de enviar.
export const BASE_PATH = 'accounting/process/infoRequests';
export const PRIVILEGE = '03.02.017';
export const BOXES = ['assigned', 'sent'];
export const STATES = ['OPEN', 'ANSWERED', 'CLOSED', 'CANCELLED'];

const pad = (n) => String(n).padStart(2, '0');
export const todayText = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime())
  && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

export const situationColor = (situation) => ({ OVERDUE: 'danger', TODAY: 'warning', SOON: 'info', OK: 'success', ANSWERED: 'primary', CLOSED: 'secondary', CANCELLED: 'dark' }[String(situation || '')] || 'secondary');

export const EMPTY_FORM = { id: 0, subject: '', detail: '', assigneeId: 0, dueDate: '', reference: '', accountNumber: '', periodKey: '' };

export const toForm = (row) => ({
  id: Number(row.id), subject: row.subject || '', detail: row.detail || '', assigneeId: Number(row.assigneeId) || 0, dueDate: row.dueDate || '',
  reference: row.reference || '', accountNumber: row.accountNumber || '', periodKey: row.periodKey || ''
});

export const validateForm = (form, today = todayText()) => {
  const errors = {};
  if (!String(form.subject || '').trim()) errors.subject = 'page.infoRequests.error.subject';
  if (!Number(form.assigneeId)) errors.assigneeId = 'page.infoRequests.error.assignee';
  if (!isDate(form.dueDate)) errors.dueDate = 'page.infoRequests.error.dueDate';
  else if (!form.id && form.dueDate < today) errors.dueDate = 'page.infoRequests.error.dueDatePast';
  if (form.periodKey && !/^\d{4}-(0[1-9]|1[0-2])$/.test(form.periodKey)) errors.periodKey = 'page.infoRequests.error.period';
  return errors;
};

export const buildPayload = (form) => ({
  subject: String(form.subject).trim(), detail: String(form.detail || '').trim(), assigneeId: Number(form.assigneeId), dueDate: form.dueDate,
  reference: String(form.reference || '').trim(), accountNumber: String(form.accountNumber || ''), periodKey: String(form.periodKey || '')
});
