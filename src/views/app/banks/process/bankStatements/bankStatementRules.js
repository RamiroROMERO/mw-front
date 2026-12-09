// Reglas puras de la pantalla de estados de cuenta bancarios (SPEC ERP-CRM-20). Sin React ni DOM: las comprueba el test.
// Mismas reglas que el back (el back decide: aquí solo se evita llamarlo con datos que sabemos que rechazará).
export const BASE = 'banks/process/bankStatements';
export const PAGE_SIZE = 50;
export const PRIVILEGE = '05.02.012';

export const STATUSES = ['NONE', 'SUGGESTED', 'MATCHED'];
export const STATUS_COLOR = { NONE: 'danger', SUGGESTED: 'warning', MATCHED: 'success' };

export const DOCUMENT_TYPES = ['DEBIT_NOTE', 'WITHDRAWAL', 'CREDIT_NOTE', 'DEPOSIT'];
export const TYPES_BY_DIRECTION = { debit: ['DEBIT_NOTE', 'WITHDRAWAL'], credit: ['CREDIT_NOTE', 'DEPOSIT'] };

// Mínimos de los DTO de cada documento (CashWithdrawalDTO, DepositDTO): descripción y referencia.
export const MIN_LENGTHS = {
  DEBIT_NOTE: { description: 0, referenceCode: 0 },
  CREDIT_NOTE: { description: 0, referenceCode: 0 },
  WITHDRAWAL: { description: 5, referenceCode: 5 },
  DEPOSIT: { description: 5, referenceCode: 3 }
};

const money = (value) => Number(value) || 0;

export const lineDirection = (line) => (money(line.debit) > 0 ? 'debit' : 'credit');
export const lineAmount = (line) => (money(line.debit) > 0 ? money(line.debit) : money(line.credit));

export const typesForLine = (line) => TYPES_BY_DIRECTION[lineDirection(line)];

// Una fila se puede crear si no está cruzada ni tiene documento creado; se puede confirmar si hay una sugerencia.
export const canCreateFromLine = (line) => line.matchStatus !== 'MATCHED' && !line.createdDocument;
export const canConfirmSuggestion = (line) => line.matchStatus === 'SUGGESTED' && Number(line.bookId) > 0;

export const documentLabel = (line) => {
  if (line.createdDocument) return line.createdDocument;
  if (line.bookDocumentCode) return `${line.bookDocumentCode}-${line.bookDocumentId}`;
  return '';
};

export const emptyForm = (line = {}) => ({
  type: '',
  documentCode: '',
  accountCode: '',
  description: String(line.description ?? '').trim(),
  referenceCode: String(line.reference || line.checkNumber || '').trim(),
  customerName: ''
});

// Errores por campo del formulario de creación (claves de traducción). Un objeto vacío = se puede continuar.
export const validateCreateForm = (form, line) => {
  const errors = {};
  if (!DOCUMENT_TYPES.includes(form.type) || !typesForLine(line).includes(form.type)) errors.type = 'page.bankStatements.error.type';
  if (!String(form.documentCode ?? '').trim()) errors.documentCode = 'page.bankStatements.error.documentCode';
  if (!String(form.accountCode ?? '').trim()) errors.accountCode = 'page.bankStatements.error.accountCode';
  const min = MIN_LENGTHS[form.type] || MIN_LENGTHS.DEBIT_NOTE;
  if (String(form.description ?? '').trim().length < min.description) errors.description = 'page.bankStatements.error.description';
  if (String(form.referenceCode ?? '').trim().length < min.referenceCode) errors.referenceCode = 'page.bankStatements.error.referenceCode';
  if (form.type === 'DEPOSIT' && !String(form.customerName || form.description || '').trim()) errors.customerName = 'page.bankStatements.error.customerName';
  return errors;
};

// Cuerpo de `createDocument`. Fecha, monto y banco NO viajan: el back los toma de la fila guardada.
export const buildCreateBody = (form, costCenters = []) => {
  const body = {
    type: form.type,
    documentCode: String(form.documentCode).trim(),
    accountCode: String(form.accountCode).trim(),
    description: String(form.description ?? '').trim(),
    referenceCode: String(form.referenceCode ?? '').trim()
  };
  if (form.type === 'DEPOSIT') body.customerName = String(form.customerName || form.description || '').trim();
  if (Array.isArray(costCenters) && costCenters.length > 0) body.costCenters = costCenters;
  return body;
};

export const linesParams = ({ status = '', search = '', page = 1, pageSize = PAGE_SIZE } = {}) => ({
  ...(STATUSES.includes(status) ? { status } : {}),
  ...(String(search).trim() ? { search: String(search).trim() } : {}),
  limit: pageSize,
  offset: (Math.max(1, page) - 1) * pageSize
});

export const statementOption = (row) => ({
  value: row.id,
  label: [row.bankName || row.bankCode, `${row.dateStart} / ${row.dateEnd}`, row.fileName].filter(Boolean).join(' · ')
});

// Texto del resumen de confirmación: qué se va a crear y con qué datos de la fila.
export const confirmationValues = (form, line, accountLabel = '') => ({
  type: form.type,
  documentCode: form.documentCode,
  date: line.date,
  amount: lineAmount(line),
  reference: form.referenceCode,
  account: accountLabel || form.accountCode
});