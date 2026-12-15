import envs from '@Helpers/envs';

// Reglas del logo de la empresa (mismas del back: PNG o JPG, máximo 2 MB; el back valida por el contenido real).
export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
export const LOGO_ACCEPT = '.png,.jpg,.jpeg,image/png,image/jpeg';

// Devuelve la clave de traducción del error, o null si el archivo sirve.
export const validateLogoFile = (file) => {
  if (!file) return 'page.companyInformation.logo.error.required';
  if (!/\.(png|jpe?g)$/i.test(String(file.name || ''))) return 'page.companyInformation.logo.error.type';
  if (Number(file.size) > LOGO_MAX_BYTES) return 'page.companyInformation.logo.error.size';
  return null;
};

// Ruta pública del logo (no necesita token). `version` evita que el navegador muestre el logo anterior.
export const logoUrl = (logoWeb, version = '') => {
  const name = String(logoWeb || '').trim();
  if (!name) return '';
  return `${envs.URL_API}assets/logos/${encodeURIComponent(name.split(/[\\/]/).pop())}${version ? `?v=${version}` : ''}`;
};

// Actualiza `logo_web` en la empresa guardada en el navegador (Breadcrumb y demás la leen de ahí).
export const patchStoredCompany = (storage, logoWeb) => {
  try {
    const current = JSON.parse(storage.getItem('mw_current_company') || 'null');
    if (!current) return;
    storage.setItem('mw_current_company', JSON.stringify({ ...current, logo_web: logoWeb }));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('mw-company-updated'));
  } catch { /* sin datos guardados */ }
};
