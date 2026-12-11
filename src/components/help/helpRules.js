// Reglas puras de la ayuda por pantalla. Cada pantalla con ayuda tiene un archivo en src/help/<ruta>.js (la ruta es la misma del navegador,
// sin el `#`): agregar ayuda a una pantalla = crear su archivo, sin registrar nada más.

const FILE_PREFIX = '/src/help/';

/** '/src/help/billing/settings/discounts.js' -> '/billing/settings/discounts' */
export const routeFromFile = (file) => '/' + String(file).replace(FILE_PREFIX, '').replace(/\.js$/, '');

/** Ruta del navegador normalizada: sin barra final ni query. */
export const normalizePath = (pathname) => {
  const clean = String(pathname ?? '').split('?')[0].replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
};

/** Arma el mapa ruta -> cargador a partir de lo que devuelve import.meta.glob. */
export const buildRegistry = (modules = {}) =>
  Object.fromEntries(Object.entries(modules).map(([file, loader]) => [routeFromFile(file), loader]));

/** Contenido en el idioma pedido; si falta, español. */
export const pickLanguage = (help, language) => (help ? help[language] ?? help.es ?? null : null);

export const REQUIRED = Object.freeze({ yes: 'yes', no: 'no', conditional: 'conditional' });

/** Campos obligatorios (los condicionales se listan aparte). */
export const splitFields = (fields = []) => ({
  required: fields.filter((f) => f.required === REQUIRED.yes),
  conditional: fields.filter((f) => f.required === REQUIRED.conditional),
  optional: fields.filter((f) => !f.required || f.required === REQUIRED.no),
});

/** Estructura mínima que debe tener el contenido de una pantalla (la usa la prueba que recorre todos los archivos). */
export const validateHelp = (content) => {
  const problems = [];
  if (!content || typeof content !== 'object') return ['sin contenido'];
  if (!content.title) problems.push('falta title');
  if (!content.purpose) problems.push('falta purpose');
  if (!Array.isArray(content.steps) || content.steps.length === 0) problems.push('faltan steps');
  if (!Array.isArray(content.fields) || content.fields.length === 0) problems.push('faltan fields');
  (content.fields || []).forEach((f, i) => {
    if (!f.label) problems.push(`campo ${i} sin label`);
    if (!f.description) problems.push(`campo ${i} sin description`);
    if (!Object.values(REQUIRED).includes(f.required)) problems.push(`campo ${i} con required inválido`);
  });
  return problems;
};
