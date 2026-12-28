// La sesión viaja en una cookie HttpOnly que pone el back: aquí no hay token que guardar ni que leer.
// `X-Requested-With` es obligatorio con la cookie: otro sitio no puede añadirlo sin permiso de CORS (CSRF).
export const SESSION_HEADERS = { 'X-Requested-With': 'multiwork' };

export const withSession = (options = {}) => ({
  ...options,
  credentials: 'include',
  headers: { ...options.headers, ...SESSION_HEADERS },
});
