import { OPEN_SCREENS, SCREEN_PRIVILEGES } from '@Router/screenPrivileges';

const KNOWN = [...OPEN_SCREENS, ...Object.keys(SCREEN_PRIVILEGES)].sort((a, b) => b.length - a.length);

export const getStoredPrivileges = () => {
  try { return JSON.parse(localStorage.getItem('mw_current_userModules')) || {}; } catch { return {}; }
};

// La pantalla conocida más específica que contiene la ruta manda; las rutas que no son pantallas (inicio, índices) pasan.
export const canOpenScreen = (path, privileges = getStoredPrivileges()) => {
  const clean = String(path || '').replace(/^\/+|\/+$/g, '').toLowerCase();
  const screen = KNOWN.find((key) => clean === key.toLowerCase() || clean.startsWith(`${key.toLowerCase()}/`));
  const codes = SCREEN_PRIVILEGES[screen];
  return !codes || codes.some((code) => Boolean(privileges[code]?.active));
};

// Quita del menú lo que no se puede abrir, y los grupos que quedan vacíos.
export const pruneMenu = (items, privileges = getStoredPrivileges()) => items.flatMap((item) => {
  if (!item.subs) return canOpenScreen(item.to, privileges) ? [item] : [];
  const subs = pruneMenu(item.subs, privileges);
  return subs.length ? [{ ...item, subs }] : [];
});
