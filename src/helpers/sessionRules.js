// Reglas de sesión y contraseña (seguridad, fase 2). El back repite y amplía las de contraseña (utils/PasswordPolicy.js).
export const MIN_PASSWORD_LENGTH = 12;
export const IDLE_LIMIT_MS = 30 * 60 * 1000;
export const ACTIVITY_KEY = 'mw_last_activity';

// Pantallas que se dejan abiertas sin tocarlas a propósito.
const IDLE_EXEMPT = ['restaurantKitchen'];

export const isStrongLength = (value) => String(value ?? '').length >= MIN_PASSWORD_LENGTH;

export const mustChangePassword = (user) => Number(user?.changePass) === 1 || user?.changePass === true;

// Administrador que aún no activa la verificación en dos pasos.
export const mustEnrollTwoFactor = (user) => !!user?.mustEnrollTwoFactor;

export const isIdleExpired = (lastActivity, now, pathname = '') => {
  if (IDLE_EXEMPT.some((part) => pathname.includes(part))) return false;
  return Number(lastActivity) > 0 && now - Number(lastActivity) >= IDLE_LIMIT_MS;
};
