// Bandera de la cafetería (mw_setting.cafeteria_menu, expuesta como `enableCafeteriaMenu` en los datos de la empresa): las pantallas de la cafetería solo existen si la
// empresa la activó en Ajustes > Información de la Empresa > Opciones internas. El back también la exige (400 `cafeteria.disabled`).
const CAFETERIA_PATH = /\/billing\/(settings\/cafeteriaSettings|process\/cafeteria|reports\/cafeteriaReports)/;

export const isCafeteriaEnabled = (company) => Boolean(company && company.enableCafeteriaMenu);

export const readCompany = () => { try { return JSON.parse(localStorage.getItem('mw_current_company')); } catch { return null; } };

export const isCafeteriaPath = (path) => CAFETERIA_PATH.test(String(path || ''));

// Quita del menú (en cualquier nivel) las entradas de la cafetería cuando la bandera está apagada. No modifica el arreglo recibido.
export const stripCafeteria = (items, enabled) => {
  if (enabled) return items;
  return (items || [])
    .filter((item) => !isCafeteriaPath(item.to))
    .map((item) => (item.subs ? { ...item, subs: stripCafeteria(item.subs, enabled) } : item));
};
