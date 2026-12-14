import { BASE_PATH } from './restaurantPayRules';

// Reglas puras de las alertas de existencias bajas del restaurante (la clasificación la hace el back; aquí solo se presenta).
export const STOCK_ALERTS_PATH = `${BASE_PATH}/stockAlerts`;
export const REFRESH_MS = 5 * 60 * 1000;
export const LEVELS = ['OUT', 'LOW', 'SOON'];
export const levelKey = (level) => `page.restaurant.stockAlerts.level.${level}`;
export const levelColor = (level) => ({ OUT: 'danger', LOW: 'warning', SOON: 'info' }[level] || 'secondary');

// Respuesta del back a un estado seguro: cualquier forma rara cuenta como sin alertas.
export const normalizeAlerts = (data) => {
  const rows = Array.isArray(data?.rows) ? data.rows.filter((row) => LEVELS.includes(row?.level)) : [];
  const count = (level) => rows.filter((row) => row.level === level).length;
  return { rows, summary: { out: count('OUT'), low: count('LOW'), soon: count('SOON'), total: rows.length }, coverageDays: Number(data?.coverageDays) || 0, windowDays: Number(data?.windowDays) || 30 };
};

// Filas del nivel elegido (null = todas).
export const filterRows = (rows, level) => (level ? rows.filter((row) => row.level === level) : rows);

// Texto de los días que dura: sin consumo no se puede estimar.
export const daysText = (daysLeft) => (daysLeft === null || daysLeft === undefined ? '' : String(daysLeft));

// Color del botón de la pantalla principal según lo más grave que haya.
export const buttonColor = (summary) => (summary.out > 0 ? 'danger' : summary.low > 0 ? 'warning' : summary.soon > 0 ? 'info' : 'secondary');
