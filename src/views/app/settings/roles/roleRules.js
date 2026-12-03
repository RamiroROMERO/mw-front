// Reglas de la pantalla Roles (SPEC ERP-CRM-13), las mismas del back (`modules/admin/roles/roleRules.js`). El back es quien decide y valida; aquí se valida lo básico antes de llamar,
// y se arma la matriz de pantallas (módulo > sección > pantalla) y la selección (acceso + crear/editar/eliminar por pantalla).
export const PRIVILEGE_SCREEN = '20.01.013';
export const BASE_PATH = 'admin/roles';
export const MAX_NAME = 50;
export const MAX_DESCRIPTION = 200;
const FLAGS = ['fnCreate', 'fnUpdate', 'fnDelete'];

const text = (value) => (value === undefined || value === null ? '' : String(value).trim());

// Errores por campo (id de traducción); vacío si está bien.
export const validateRole = ({ name, description }) => {
  const errors = {};
  if (!text(name)) errors.name = 'page.roles.error.name.required';
  else if (text(name).length > MAX_NAME) errors.name = 'page.roles.error.name.tooLong';
  if (text(description).length > MAX_DESCRIPTION) errors.description = 'page.roles.error.description.tooLong';
  return errors;
};

// Selección = objeto { [code]: { fnCreate, fnUpdate, fnDelete } }: estar en el objeto es tener el acceso.
export const toggleAccess = (selection, code, on) => {
  const next = { ...selection };
  if (on === false || (on === undefined && next[code])) delete next[code];
  else next[code] = next[code] || { fnCreate: 0, fnUpdate: 0, fnDelete: 0 };
  return next;
};

export const setFlag = (selection, code, flag, value) => {
  if (!selection[code] || !FLAGS.includes(flag)) return selection;
  return { ...selection, [code]: { ...selection[code], [flag]: value ? 1 : 0 } };
};

// Marca o quita todas las pantallas de una lista (un módulo). Al marcar conserva las banderas que ya tenían; las nuevas empiezan en `defaults` (por defecto crear, editar y eliminar apagados).
export const setMany = (selection, codes, on, defaults = { fnCreate: 0, fnUpdate: 0, fnDelete: 0 }) => {
  const next = { ...selection };
  codes.forEach((code) => {
    if (on) next[code] = next[code] || { ...defaults };
    else delete next[code];
  });
  return next;
};

// Acceso completo (con crear, editar y eliminar) a todas las pantallas indicadas.
export const FULL = { fnCreate: 1, fnUpdate: 1, fnDelete: 1 };

export const selectionFromRole = (role) => Object.fromEntries((role?.accesses || []).map((a) => [a.code, { fnCreate: a.fnCreate ? 1 : 0, fnUpdate: a.fnUpdate ? 1 : 0, fnDelete: a.fnDelete ? 1 : 0 }]));

export const buildPayload = ({ name, description, status }, selection) => ({
  name: text(name),
  description: text(description),
  status: status ? 1 : 0,
  accesses: Object.keys(selection).sort().map((code) => ({ code, ...selection[code] }))
});

// Matriz: [{ module: { id, code, name }, screens: [{ code, name, section }] }] ordenada por módulo y pantalla; las pantallas sin módulo conocido van al final en "otros".
export const groupScreens = (catalog) => {
  const modules = Array.isArray(catalog?.modules) ? catalog.modules : [];
  const screens = Array.isArray(catalog?.screens) ? catalog.screens : [];
  const byModule = new Map();
  screens.forEach((screen) => {
    const key = Number(screen.moduleId) || 0;
    if (!byModule.has(key)) byModule.set(key, []);
    byModule.get(key).push({ code: screen.code, name: screen.name, section: String(screen.code).split('.')[1] || '' });
  });
  const groups = [];
  modules.forEach((module) => {
    const list = byModule.get(Number(module.id));
    if (list) { groups.push({ module, screens: list.sort((a, b) => a.code.localeCompare(b.code)) }); byModule.delete(Number(module.id)); }
  });
  byModule.forEach((list, key) => groups.push({ module: { id: key, code: '', name: '' }, screens: list.sort((a, b) => a.code.localeCompare(b.code)) }));
  // Los módulos sin código conocido van al final.
  const key = (g) => g.module.code || '~';
  return groups.sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0)); // por código de carácter: `localeCompare` ordenaría la "~" antes de los dígitos
};

export const countSelected = (selection, screens) => screens.filter((s) => selection[s.code]).length;

// Texto corto de lo que hace un rol, para la lista (cantidad de accesos y usuarios).
export const normalizeRoles = (body) => (Array.isArray(body?.data) ? body.data : []).map((r) => ({
  id: Number(r.id), name: r.name || '', description: r.description || '', status: Number(r.status) === 1, users: Number(r.users) || 0, accessCount: Number(r.accessCount) || 0
}));

export const normalizeCatalog = (body) => ({ modules: Array.isArray(body?.data?.modules) ? body.data.modules : [], screens: Array.isArray(body?.data?.screens) ? body.data.screens : [] });
