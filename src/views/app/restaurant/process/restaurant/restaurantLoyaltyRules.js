import { BASE_PATH } from './restaurantPayRules';

// Reglas puras del programa de puntos del restaurante (mismas del back: loyalty/loyaltyRules.js). El front valida antes de llamar y el back decide.
export const pointsPath = (customerId) => `${BASE_PATH}/customers/${customerId}/points`;
export const adjustPath = (customerId) => `${BASE_PATH}/customers/${customerId}/points/adjust`;
export const ADJUST_PRIVILEGE_CODE = '99.10.003';
export const hasAdjustPrivilege = (privilege) => Boolean(privilege && privilege.active);
const P = 'page.restaurant.points.error';
const MAX_POINTS = 1000000;

const cents = (v) => Math.round((Number(v) || 0) * 100);
export const valueOfPoints = (points, pointValue) => Math.round(cents(pointValue) * (Number(points) || 0)) / 100;

// Datos del programa que trae la vista previa del cobro; cualquier forma rara es "programa apagado".
export const normalizeLoyalty = (data) => ({
  enabled: Boolean(data && data.enabled), customerId: Number(data?.customerId) || 0, balance: Number(data?.balance) || 0, pointValue: Number(data?.pointValue) || 0,
  minRedeem: Number(data?.minRedeem) || 0, earn: Number(data?.earn) || 0, redeemPoints: Number(data?.redeemPoints) || 0, redeemValue: Number(data?.redeemValue) || 0
});

// El panel del cobro solo se muestra con el programa activo y un cliente identificado.
export const canRedeem = (loyalty) => Boolean(loyalty.enabled && loyalty.customerId > 0);

// Máximo de puntos que se pueden canjear ahora: el saldo, sin que el valor cubra todo el cobro (queda al menos un centavo por cobrar). 0 si no alcanza el mínimo.
export const maxRedeemPoints = ({ balance, pointValue, minRedeem, total }) => {
  const value = cents(pointValue);
  if (!(value > 0) || !(cents(total) > 0)) return 0;
  const byTotal = Math.floor((cents(total) - 1) / value);
  const max = Math.max(0, Math.min(Math.floor(Number(balance) || 0), byTotal));
  return max >= (Number(minRedeem) || 0) ? max : 0;
};

// { ok, error } con la clave de traducción: entero mayor que 0, mínimo, saldo y que no cubra todo el cobro.
export const validateRedeem = (points, { balance, pointValue, minRedeem, total }) => {
  const text = String(points ?? '').trim();
  const p = Number(text);
  if (text === '' || !Number.isInteger(p) || p <= 0) return { ok: false, error: `${P}.invalid` };
  if (p < minRedeem) return { ok: false, error: `${P}.min` };
  if (p > balance) return { ok: false, error: `${P}.insufficient` };
  if (cents(valueOfPoints(p, pointValue)) >= cents(total)) return { ok: false, error: `${P}.exceeds` };
  return { ok: true, points: p };
};

export const KINDS = ['EARN', 'REDEEM', 'ADJUST_ADD', 'ADJUST_SUB', 'EXPIRE', 'VOID_EARN', 'REFUND'];
export const kindKey = (kind) => `page.restaurant.points.kind.${kind}`;

export const normalizeSummary = (data) => {
  if (!data || typeof data !== 'object') return null;
  return {
    enabled: Boolean(data.enabled), balance: Number(data.balance) || 0, expiring30: Number(data.expiring30) || 0, balanceValue: Number(data.balanceValue) || 0, minRedeem: Number(data.minRedeem) || 0,
    movements: Array.isArray(data.movements) ? data.movements.filter((m) => KINDS.includes(m?.kind)).map((m) => ({ id: Number(m.id), kind: m.kind, points: Number(m.points) || 0, date: String(m.date ?? ''), expiresAt: String(m.expiresAt ?? ''), note: String(m.note ?? '') })) : []
  };
};

export const emptyAdjust = () => ({ points: '', note: '', sendForm: false });
export const validateAdjust = (form) => {
  const errors = {};
  const points = Number(String(form.points ?? '').trim());
  if (String(form.points ?? '').trim() === '' || !Number.isInteger(points) || points === 0 || Math.abs(points) > MAX_POINTS) errors.points = `${P}.adjustPoints`;
  const note = String(form.note ?? '').trim();
  if (note.length < 3 || note.length > 120) errors.note = `${P}.adjustNote`;
  return errors;
};
export const buildAdjustBody = (form) => ({ points: Number(String(form.points).trim()), note: String(form.note).trim() });

// Configuración del programa (mismas reglas del back): monto por punto y valor del punto mayores que 0 con 2 decimales, mínimo entero de 1 en adelante y vigencia de 0 a 120 meses.
export const validateLoyaltySettings = (form) => {
  const errors = {};
  const money = (v) => /^\d+(\.\d{1,2})?$/.test(String(v ?? '').trim()) && Number(v) > 0 && Number(v) <= 99999999;
  if (!money(form.loyaltyAmountPerPoint)) errors.loyaltyAmountPerPoint = true;
  if (!money(form.loyaltyPointValue)) errors.loyaltyPointValue = true;
  const min = Number(form.loyaltyMinRedeem);
  if (!(Number.isInteger(min) && min >= 1 && min <= MAX_POINTS)) errors.loyaltyMinRedeem = true;
  const months = Number(form.loyaltyExpiryMonths);
  if (String(form.loyaltyExpiryMonths ?? '').trim() === '' || !(Number.isInteger(months) && months >= 0 && months <= 120)) errors.loyaltyExpiryMonths = true;
  return errors;
};
