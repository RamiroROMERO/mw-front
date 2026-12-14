// Reglas puras de los reportes de restaurante (SPEC ERP-CRM-22, entrega 5). Mismas reglas de fechas que el back (`validateRestaurantReportQuery`): el front valida y el back decide.
import { MAX_RANGE_DAYS, isValidCalendarDate, daysBetween } from '@Views/app/inventory/reports/inventoryReport/dateRules';

export const BASE_URL = 'restaurant/reports/restaurantReports';
const P = 'page.restaurantReports';

const col = (field, isNumber = false) => ({ field, label: `${P}.col.${field}`, isNumber });

// Columnas con fecha: en pantalla se muestran con el formato de la empresa (el back las manda como YYYY-MM-DD).
export const DATE_FIELDS = ['day', 'lastVisit'];
export const isDateField = (field) => DATE_FIELDS.includes(field);

// Un tipo por reporte; las columnas siguen a las del back (`restaurantReportDefinitions.js`).
export const REPORT_TYPES = [
  { type: 'byProduct', columns: [col('productCode'), col('productName'), col('qty', true), col('avgPrice', true), col('total', true)] },
  { type: 'byCategory', columns: [col('categoryName'), col('qty', true), col('total', true)] },
  { type: 'byHour', columns: [col('hourLabel'), col('orders', true), col('qty', true), col('total', true), col('avgOrder', true)] },
  { type: 'byWaiter', columns: [col('waiterName'), col('orders', true), col('qty', true), col('total', true), col('avgOrder', true)] },
  { type: 'byDay', columns: [col('day'), col('orders', true), col('qty', true), col('total', true), col('avgOrder', true)] },
  { type: 'byService', columns: [col('serviceName'), col('orders', true), col('qty', true), col('total', true), col('avgOrder', true)] },
  { type: 'byTable', columns: [col('tableName'), col('orders', true), col('qty', true), col('total', true), col('avgOrder', true)] },
  { type: 'discounts', columns: [col('kindName'), col('reason'), col('userName'), col('lines', true), col('qty', true), col('gross', true), col('discount', true)] },
  { type: 'tips', columns: [col('waiterName'), col('tips', true), col('amount', true), col('paid', true), col('pending', true)] },
  { type: 'topCustomers', columns: [col('name'), col('phone'), col('visits', true), col('total', true), col('avgOrder', true), col('lastVisit')] },
  { type: 'loyaltyPoints', columns: [col('name'), col('phone'), col('earned', true), col('redeemed', true), col('expired', true), col('balance', true), col('expiring', true)] },
  { type: 'lapsedCustomers', columns: [col('name'), col('phone'), col('visits', true), col('total', true), col('lastVisit'), col('daysSince', true)] },
  { type: 'waste', columns: [col('reasonName'), col('productCode'), col('productName'), col('qty', true), col('cost', true)] },
  { type: 'margin', columns: [col('productCode'), col('productName'), col('qty', true), col('sales', true), col('cost', true), col('margin', true), col('marginPct', true)] },
  { type: 'prepTimes', columns: [col('stationName'), col('lines', true), col('avgMinutes', true), col('maxMinutes', true), col('lateLines', true)] }
];

export const typeOf = (type) => REPORT_TYPES.find((t) => t.type === type);
export const typeTitleId = (type) => `${P}.type.${type}`;

const clean = (v) => String(v ?? '').trim();

// { campo: idDeTraducción } con los errores; vacío si es válido.
export const validateReport = (form = {}) => {
  const errors = {};
  if (!typeOf(form.type)) errors.type = 'msg.required.select';
  const check = (field, value) => {
    const d = clean(value);
    if (d === '') errors[field] = 'msg.required.input.date';
    else if (!isValidCalendarDate(d)) errors[field] = 'page.fuelPurchases.report.error.dateInvalid';
  };
  check('dateStart', form.dateStart);
  check('dateEnd', form.dateEnd);
  if (!errors.dateStart && !errors.dateEnd) {
    if (clean(form.dateStart) > clean(form.dateEnd)) errors.dateEnd = 'page.fuelPurchases.report.error.range';
    else if (daysBetween(clean(form.dateStart), clean(form.dateEnd)) > MAX_RANGE_DAYS) errors.dateEnd = 'page.purchaseReport.report.error.tooLarge';
  }
  return errors;
};

// Petición para `request.GET` (json) o `request.GETPdf` (pdf y xlsx): los parámetros van en `params`, no escritos en la URL (GETPdf agrega `?` + params).
export const buildRequest = (form, format = 'json') => {
  const params = { dateStart: clean(form.dateStart), dateEnd: clean(form.dateEnd) };
  if (format === 'pdf' || format === 'xlsx') params.format = format;
  return { url: `${BASE_URL}/${form.type}`, params };
};

export const fileName = (title, format) => `${title}.${format === 'xlsx' ? 'xlsx' : 'pdf'}`;

export const normalizeReport = (data) => ({
  rows: Array.isArray(data?.rows) ? data.rows : [],
  totals: data?.totals && typeof data.totals === 'object' ? data.totals : {}
});
