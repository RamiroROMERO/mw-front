// Pantalla de barra (KDS) del restaurante (SPEC ERP-CRM-22, entrega 3): reglas puras de color, tiempo y siguiente estado.
export const KITCHEN_PATH = 'restaurant/process/restaurantKitchen';
export const POLL_MS = 4000;
export const WARN_SECONDS = 300; // 5 min: amarillo
export const LATE_SECONDS = 600; // 10 min: rojo

// Color de la tarjeta según el tiempo de espera.
export const waitTone = (seconds) => {
  const s = Number(seconds) || 0;
  if (s >= LATE_SECONDS) return 'danger';
  if (s >= WARN_SECONDS) return 'warning';
  return 'success';
};

// mm:ss (o h:mm:ss si pasa de una hora).
export const formatWait = (seconds) => {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
};

// Siguiente estado de una línea al tocar su botón: nueva -> lista -> despachada. Una cancelada solo se enterada (se despacha).
export const nextState = (line) => {
  if (line.cancelled) return 'DONE';
  if (line.prepState === 'NEW') return 'READY';
  return 'DONE';
};

// Un pedido se puede despachar completo si todas sus líneas están listas o canceladas.
export const orderReady = (order) => order.lines.length > 0 && order.lines.every((l) => l.cancelled || l.prepState === 'READY');

export const stationOptions = (stations) => [{ id: 0, name: '' }, ...stations];
