import { BASE_PATH } from './restaurantPayRules';

// Fecha local YYYY-MM-DD (no la UTC: la reservación es del día del local).
export const localDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

// Reglas puras de las reservaciones de mesa (mismas del back: reservations/restaurantReservationRules.js). El front valida por campo antes de llamar y el back decide.
export const RESERVATIONS_PATH = `${BASE_PATH}/reservations`;
export const statePath = (id) => `${RESERVATIONS_PATH}/${id}/state`;
export const seatPath = (id) => `${RESERVATIONS_PATH}/${id}/seat`;
export const DEFAULT_DURATION = 90;
export const MAX_PARTY = 50;
const P = 'page.restaurant.reservations.error';
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const PHONE_RE = /^[0-9+()\- ]+$/;

export const emptyForm = (date = localDate()) => ({ id: 0, tableId: '', customerId: 0, customerName: '', phone: '', partySize: 2, date, time: '', durationMin: DEFAULT_DURATION, notes: '', sendForm: false });
export const mapToForm = (row) => ({ id: row.id, tableId: String(row.tableId), customerId: Number(row.customerId) || 0, customerName: row.customerName, phone: row.phone, partySize: row.partySize, date: row.date, time: row.time, durationMin: row.durationMin, notes: row.notes, sendForm: false });

const minutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

// { campo: idDeTraducción } con los errores; vacío si es válida. `now`: para no reservar una hora que ya pasó hoy.
export const validateForm = (form, now = new Date()) => {
  const errors = {};
  if (!(Number(form.tableId) > 0)) errors.tableId = `${P}.table`;
  const name = String(form.customerName ?? '').trim();
  if (name.length < 2 || name.length > 60) errors.customerName = `${P}.name`;
  const phone = String(form.phone ?? '').trim();
  if (phone !== '' && (!PHONE_RE.test(phone) || phone.replace(/\D/g, '').length < 8 || phone.length > 20)) errors.phone = `${P}.phone`;
  const party = Number(form.partySize);
  if (!Number.isInteger(party) || party < 1 || party > MAX_PARTY) errors.partySize = `${P}.party`;
  const date = String(form.date ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00`))) errors.date = `${P}.date`;
  else if (date < localDate(now)) errors.date = `${P}.datePast`;
  const time = String(form.time ?? '').trim();
  if (!TIME_RE.test(time)) errors.time = `${P}.time`;
  else if (date === localDate(now) && minutes(time) < now.getHours() * 60 + now.getMinutes()) errors.time = `${P}.timePast`;
  const duration = Number(form.durationMin);
  if (!Number.isInteger(duration) || duration < 15 || duration > 480) errors.durationMin = `${P}.duration`;
  if (String(form.notes ?? '').length > 250) errors.notes = `${P}.notes`;
  return errors;
};

export const buildBody = (form) => ({
  tableId: Number(form.tableId), ...(Number(form.customerId) > 0 ? { customerId: Number(form.customerId) } : {}), customerName: String(form.customerName).trim(), phone: String(form.phone ?? '').trim(), partySize: Number(form.partySize),
  date: String(form.date).trim(), time: String(form.time).trim(), durationMin: Number(form.durationMin), notes: String(form.notes ?? '').trim()
});

// Mesas para elegir: "Zona · Mesa" con sus asientos.
export const tableChoices = (zones = []) => zones.flatMap((zone) => zone.tables.map((table) => ({ id: table.id, label: `${zone.name} · ${table.name}`, seats: table.seats })));

// Qué se puede hacer con una reservación: solo las pendientes; sentar y marcar "no llegó" solo el día de la reservación.
export const actionsFor = (reservation, today = localDate()) => ({
  edit: reservation.state === 'BOOKED',
  cancel: reservation.state === 'BOOKED',
  seat: reservation.state === 'BOOKED' && reservation.date === today,
  noShow: reservation.state === 'BOOKED' && reservation.date <= today
});
