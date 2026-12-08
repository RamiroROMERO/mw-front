import { formatCompanyDate } from '@Helpers/companyDate';
// Reglas puras del panel de adjuntos (SPEC ERP-CRM-19). El back decide todo igual; esto solo evita enviar un archivo que se sabe que será rechazado.

export const DEFAULT_SETTINGS = { enabled: false, maxFileMb: 20, maxFiles: 20, extensions: [] };

export const normalizeSettings = (data) => {
  if (!data || typeof data !== 'object') return DEFAULT_SETTINGS;
  return {
    enabled: data.enabled === true,
    maxFileMb: Number(data.maxFileMb) > 0 ? Number(data.maxFileMb) : DEFAULT_SETTINGS.maxFileMb,
    maxFiles: Number(data.maxFiles) > 0 ? Number(data.maxFiles) : DEFAULT_SETTINGS.maxFiles,
    extensions: Array.isArray(data.extensions) ? data.extensions.map((ext) => String(ext).toLowerCase()) : []
  };
};

export const normalizeList = (data) => (Array.isArray(data) ? data.map((row) => ({
  id: Number(row.id) || 0,
  name: String(row.name ?? ''),
  size: Number(row.size) || 0,
  mime: String(row.mime ?? ''),
  createdByName: String(row.createdByName ?? ''),
  createdAt: row.createdAt || ''
})) : []);

export const extensionOf = (name) => {
  const text = String(name ?? '');
  const dot = text.lastIndexOf('.');
  return dot > 0 ? text.slice(dot + 1).trim().toLowerCase() : '';
};

// El panel se ofrece solo con adjuntos configurados y con el documento ya guardado.
export const canShowPanel = ({ settings, documentId }) => Boolean(settings && settings.enabled && Number(documentId) > 0);

// Devuelve { id, values } (id de traducción y valores) del primer problema o null si el archivo se puede enviar. Mismo orden que el back: archivo, extensión, tamaño y límite.
export const validateFile = (file, settings = DEFAULT_SETTINGS, currentCount = 0) => {
  if (!file || !file.name) return { id: 'attachments.error.required', values: {} };
  const ext = extensionOf(file.name);
  if (!ext || !settings.extensions.includes(ext)) return { id: 'attachments.error.type', values: { ext: ext || '?' } };
  if (!(file.size > 0)) return { id: 'attachments.error.empty', values: {} };
  if (file.size > settings.maxFileMb * 1024 * 1024) return { id: 'attachments.error.size', values: { maxFileMb: settings.maxFileMb } };
  if (currentCount >= settings.maxFiles) return { id: 'attachments.error.limit', values: { maxFiles: settings.maxFiles } };
  return null;
};

export const formatSize = (bytes) => {
  const value = Number(bytes) || 0;
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
};

// Texto de ayuda: "pdf, png, ..." en el orden que manda el back.
export const extensionsText = (settings) => settings.extensions.join(', ');

// Fecha de un adjunto con el formato de la empresa (por defecto día/mes/año).
export const formatDate = (value, code = 'DMY') => (/^\d{4}-\d{2}-\d{2}/.test(String(value ?? '')) ? formatCompanyDate(value, code) : '');
