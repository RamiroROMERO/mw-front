// Fecha de una tabla con el formato de la empresa (mw_setting.form_date: DMY, AMERICAN, YMD o GERMAN; vacío = DMY). Trabaja sobre el texto YYYY-MM-DD (sin crear fechas, así no cambia de día por la zona
// horaria). Un valor vacío, 1900-01-01 o con otro formato se devuelve como llegó (vacío si no hay nada).
const COMPANY_DATE_PATTERNS = { DMY: (y, m, d) => `${d}/${m}/${y}`, AMERICAN: (y, m, d) => `${m}/${d}/${y}`, YMD: (y, m, d) => `${y}/${m}/${d}`, GERMAN: (y, m, d) => `${d}.${m}.${y}` };
export const formatCompanyDate = (value, code) => {
  const text = String(value ?? '').trim().slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match || text === '1900-01-01' || text === '0000-00-00') return match ? '' : String(value ?? '').trim();
  const pattern = COMPANY_DATE_PATTERNS[String(code || '').trim().toUpperCase()] || COMPANY_DATE_PATTERNS.DMY;
  return pattern(match[1], match[2], match[3]);
};

// Código de formato de fecha de la empresa de la sesión (mw_current_company.form_date); si no se puede leer, DMY.
export const companyDateCode = () => {
  try { const company = JSON.parse(localStorage.getItem('mw_current_company')); return company?.formatDate || company?.form_date || 'DMY'; } catch { return 'DMY'; }
};

// Fecha de una tabla o texto con el formato de la empresa de la sesión (DD/MM/YYYY si la empresa no tiene uno).
export const showDate = (value) => formatCompanyDate(value, companyDateCode());

// Formato del selector de fecha (tokens de date-fns) según el código de la empresa.
const PICKER_FORMATS = { DMY: 'dd/MM/yyyy', AMERICAN: 'MM/dd/yyyy', YMD: 'yyyy/MM/dd', GERMAN: 'dd.MM.yyyy' };
export const datePickerFormat = (code = companyDateCode()) => PICKER_FORMATS[String(code || '').trim().toUpperCase()] || PICKER_FORMATS.DMY;
