const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

// URL de la API para un build: debe ser https (http solo contra el propio equipo, para `vite preview`).
export const apiUrlError = (value) => {
  let url;
  try { url = new URL(value); } catch { return 'VITE_URL_API falta o no es una URL válida.'; }
  if (url.protocol === 'https:') return null;
  if (url.protocol === 'http:' && LOCAL_HOSTS.includes(url.hostname)) return null;
  return `VITE_URL_API debe empezar con https:// (valor actual: ${value}).`;
};
