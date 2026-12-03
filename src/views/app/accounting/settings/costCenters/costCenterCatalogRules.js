// Reglas de la pantalla Centros de Costo (SPEC ERP-CRM-14), las mismas del back (`modules/accounting/costCenters/costCenterRules.js`): el back decide; aquí se evita el viaje.
export const BASE_PATH = 'accounting/settings/costCenters';
export const PRIVILEGE_SCREEN = '03.01.004';
const DIMENSION_CODE_RE = /^[A-Z0-9]{1,3}$/;
const CENTER_CODE_RE = /^[A-Z0-9._-]{1,10}$/;
const MIN_NAME = 3;
const MAX_NAME = 120;

const text = (value) => String(value ?? '').trim();
export const normalizeCode = (value) => text(value).toUpperCase();

const validate = ({ code, name }, codeRe, ids) => {
  const errors = {};
  const normalized = normalizeCode(code);
  if (!normalized) errors.code = ids.codeRequired;
  else if (!codeRe.test(normalized)) errors.code = ids.codeInvalid;
  const trimmed = text(name);
  if (trimmed.length < MIN_NAME || trimmed.length > MAX_NAME) errors.name = ids.nameInvalid;
  return errors;
};

export const validateDimension = (form) => validate(form, DIMENSION_CODE_RE, { codeRequired: 'page.costCenters.error.code.required', codeInvalid: 'page.costCenters.error.dimensionCode.invalid', nameInvalid: 'page.costCenters.error.name.invalid' });
export const validateCenter = (form) => validate(form, CENTER_CODE_RE, { codeRequired: 'page.costCenters.error.code.required', codeInvalid: 'page.costCenters.error.centerCode.invalid', nameInvalid: 'page.costCenters.error.name.invalid' });

export const dimensionBody = ({ code, name, status }) => ({ code: normalizeCode(code), name: text(name), status: status ? 1 : 0 });
export const centerBody = dimensionBody;

export const normalizeDimensions = (body) => (Array.isArray(body?.data) ? body.data : []).map((d) => ({ id: Number(d.id), code: d.code || '', name: d.name || '', status: Number(d.status) === 1, centers: Number(d.centers) || 0, activeCenters: Number(d.activeCenters) || 0 }));
export const normalizeDetail = (body) => {
  const d = body?.data;
  if (!d) return null;
  return { id: Number(d.id), code: d.code || '', name: d.name || '', status: Number(d.status) === 1, centers: (d.centers || []).map((c) => ({ id: Number(c.id), code: c.code || '', name: c.name || '', status: Number(c.status) === 1 })) };
};

export const EMPTY_FORM = { id: 0, code: '', name: '', status: true };
