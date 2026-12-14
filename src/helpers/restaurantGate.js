// Bandera del restaurante (mw_setting.cafeteria_menu, expuesta como `enableRestaurantMenu` en los datos de la empresa): el menú Restaurante (ajustes, proceso y reportes) solo existe si la
// empresa la activó en Ajustes > Información de la Empresa > Opciones internas. El back también la exige (400 `restaurant.disabled`).
const RESTAURANT_PATH = /\/restaurant\/(settings|process|reports)\/restaurant/;

export const isRestaurantEnabled = (company) => Boolean(company && company.enableRestaurantMenu);

export const readCompany = () => { try { return JSON.parse(localStorage.getItem('mw_current_company')); } catch { return null; } };

export const isRestaurantPath = (path) => RESTAURANT_PATH.test(String(path || ''));

// Quita del menú (en cualquier nivel) las entradas del restaurante cuando la bandera está apagada. No modifica el arreglo recibido.
export const stripRestaurant = (items, enabled) => {
  if (enabled) return items;
  return (items || [])
    .filter((item) => !isRestaurantPath(item.to))
    .map((item) => (item.subs ? { ...item, subs: stripRestaurant(item.subs, enabled) } : item));
};
