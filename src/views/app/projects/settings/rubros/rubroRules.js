// Rubros de proyectos (SPEC v2-177-sr parte D): mismas reglas que valida el back (RubroDTO). Cada mensaje es la CLAVE de traducción (el campo la traduce).
export const RUBROS_PATH = 'accounting/process/projectRubros';
export const MAX_CODE = 10;
export const MIN_NAME = 3;
export const MAX_NAME = 80;

export const INITIAL_RUBRO_FORM = Object.freeze({ id: 0, code: '', name: '', status: true });

const text = (value) => String(value ?? '').trim();

export const validateRubro = (form = {}, { isNew = true } = {}) => {
  const errors = {};
  const code = text(form.code);
  if (isNew) {
    if (code.length === 0) errors.code = 'page.projectRubros.error.code.required';
    else if (code.length > MAX_CODE || /\s/.test(code)) errors.code = 'page.projectRubros.error.code.invalid';
  }
  const name = text(form.name).replace(/\s+/g, ' ');
  if (name.length === 0) errors.name = 'page.projectRubros.error.name.required';
  else if (name.length < MIN_NAME || name.length > MAX_NAME) errors.name = 'page.projectRubros.error.name.length';
  return errors;
};

// El código es inmutable una vez que el rubro tiene uso: en edición no se envía.
export const buildRubroPayload = (form = {}, { isNew = true } = {}) => {
  const payload = { name: text(form.name).replace(/\s+/g, ' '), status: form.status === false || form.status === 0 || form.status === '0' ? 0 : 1 };
  if (isNew) payload.code = text(form.code).toUpperCase();
  return payload;
};

export const mapRubroToForm = (item = {}) => ({ id: Number(item.id) || 0, code: text(item.code), name: text(item.name), status: Number(item.status) !== 0 && item.status !== false });
