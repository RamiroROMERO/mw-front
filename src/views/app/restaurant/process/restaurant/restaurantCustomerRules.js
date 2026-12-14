import { BASE_PATH } from './restaurantPayRules';

// Reglas puras del cliente identificado del restaurante (mismas del back: customers/restaurantCustomerRules.js). El front valida por campo antes de llamar y el back decide.
export const CUSTOMERS_PATH = `${BASE_PATH}/customers`;
export const orderCustomerPath = (orderId) => `${BASE_PATH}/orders/${orderId}/customer`;
export const CUSTOMER_TYPES_PATH = 'admin/customerTypes/getForCustomers';
export const MIN_SEARCH = 2;
export const SEARCH_DELAY_MS = 300;
const PHONE_CHARS = /^[0-9+\-() ]+$/;
const P = 'page.restaurant.customer.error';

export const isIdentified = (source) => Number(source?.customerId) > 0;
export const customerLabel = (customer) => `${customer.name}${customer.phone ? ` · ${customer.phone}` : ''}`;

export const normalizeCustomers = (data) => (Array.isArray(data)
  ? data.filter((row) => Number(row?.id) > 0).map((row) => ({ id: Number(row.id), name: String(row.name ?? ''), dni: String(row.dni ?? ''), phone: String(row.phone ?? '') }))
  : []);

export const normalizeTypes = (data) => (Array.isArray(data) ? data.filter((row) => Number(row?.id) > 0).map((row) => ({ id: Number(row.id), name: String(row.name ?? '') })) : []);

// Con menos de 2 caracteres no se busca.
export const canSearch = (text) => String(text ?? '').trim().length >= MIN_SEARCH;

export const emptyNewCustomer = (customerTypeId = 0, name = '') => ({ name, phone: '', dni: '', customerTypeId, sendForm: false });

// { campo: idDeTraducción } con los errores; vacío si es válida.
export const validateNewCustomer = (form) => {
  const errors = {};
  const name = String(form.name ?? '').trim();
  const phone = String(form.phone ?? '').trim();
  const dni = String(form.dni ?? '').trim();
  if (name.length < 2 || name.length > 120) errors.name = `${P}.name`;
  if (phone === '' || !PHONE_CHARS.test(phone) || phone.replace(/\D/g, '').length < 8 || phone.length > 20) errors.phone = `${P}.phone`;
  if (dni === '' || dni.length > 20) errors.dni = `${P}.dni`;
  if (!(Number(form.customerTypeId) > 0)) errors.customerTypeId = `${P}.type`;
  return errors;
};

export const buildNewCustomerBody = (form) => ({ name: String(form.name).trim(), phone: String(form.phone).trim(), dni: String(form.dni).trim(), customerTypeId: Number(form.customerTypeId) });

// Perfil del cliente frecuente (el back lo calcula con la misma definición de venta de los reportes).
export const profilePath = (customerId) => `${BASE_PATH}/customers/${customerId}/profile`;
export const PROFILE_STATUSES = ['NEW', 'REGULAR', 'FREQUENT', 'LAPSED'];
export const statusKey = (status) => `page.restaurant.profile.status.${status}`;
export const statusColor = (status) => ({ FREQUENT: 'success', LAPSED: 'warning', REGULAR: 'secondary', NEW: 'info' }[status] || 'secondary');

// Respuesta a un estado seguro: cualquier forma rara es "sin perfil" (la tarjeta no se muestra).
export const normalizeProfile = (data) => {
  if (!data || typeof data !== 'object' || !PROFILE_STATUSES.includes(data.status)) return null;
  const num = (v) => Number(v) || 0;
  return {
    status: data.status, visits: num(data.visits), total: num(data.total), avgOrder: num(data.avgOrder), visits90: num(data.visits90),
    lastVisit: String(data.lastVisit ?? ''), daysSinceLast: data.daysSinceLast === null || data.daysSinceLast === undefined ? null : num(data.daysSinceLast),
    favorites: Array.isArray(data.favorites) ? data.favorites.map((f) => ({ productCode: String(f.productCode ?? ''), name: String(f.name ?? ''), qty: num(f.qty) })) : [],
    points: { enabled: Boolean(data.points?.enabled), balance: Number(data.points?.balance) || 0, expiring30: Number(data.points?.expiring30) || 0, balanceValue: Number(data.points?.balanceValue) || 0 },
    recent: Array.isArray(data.recent) ? data.recent.map((r) => ({ orderId: num(r.orderId), date: String(r.date ?? ''), total: num(r.total) })) : []
  };
};

// "hoy", "ayer" o "hace N días" como clave de traducción con su valor.
export const sinceLabel = (days) => {
  if (days === null || days === undefined) return null;
  if (days === 0) return { id: 'page.restaurant.profile.today', values: {} };
  if (days === 1) return { id: 'page.restaurant.profile.yesterday', values: {} };
  return { id: 'page.restaurant.profile.daysAgo', values: { days } };
};
