// Captura y listado del POS (SPEC v2-80-sr). Puro, sin DB ni React.
export const PRODUCTS_PATH = 'billing/process/pointSales/products';
export const INVOICES_PATH = 'billing/process/pointSales/invoices';

// El buscador del servidor devuelve una fila por distribución (unidad de venta) con los precios ya sin el ISV incluido. El formulario del POS conserva los nombres
// anteriores de la fila: se adaptan aquí para no reescribir toda la captura. El costo NO se toma del cliente (el back lo calcula al cobrar).
export const fromSearchRow = (row) => ({
  productCode: row.code,
  productName: row.name,
  undoutName: row.unitName,
  undoutId: row.unitId,
  taxPercent: row.taxPercent,
  min: row.minPrice,
  med: row.midPrice,
  max: row.maxPrice,
  costValue: 0,
  valChange: row.unitFactor,
  paymentComiss: row.hasCommission ? 1 : 0,
  typeId: row.kind,
  stock: row.stock,
  suggestedPrice: row.suggestedPrice
});

// Aviso de existencias en pantalla ("No puede facturar más de: X"): solo con control de existencias y para productos (los servicios no tienen). El bloqueo real es del back.
export const stockWarning = ({ controlStock, kind, stock, qty, unitFactor = 1 }) => {
  if (!controlStock || Number(kind) === 2) return null;
  const needed = Number(qty) * (Number(unitFactor) || 1);
  return needed > Number(stock) ? { available: Math.max(0, Number(stock)) } : null;
};

// Estado de una factura del listado: anulada, cerrada (en un cierre de caja) o emitida.
export const invoiceState = (row) => {
  if (row.isVoided) return 'voided';
  if (row.isClosed) return 'closed';
  return 'issued';
};

// Parámetros del listado: el servidor decide el día por defecto (el de la sesión) y el alcance del cajero (el cajero ve solo sus facturas; el Supervisor de Cajas ve las de
// todos los cajeros). Solo el supervisor puede filtrar por cajero: para un cajero normal ese filtro ni se envía (el servidor igual lo ignoraría).
export const buildInvoiceParams = ({ sessionId, dateStart, dateEnd, cashierId, canFilterCashier = false, search = '', today = new Date().toISOString().slice(0, 10) }) => {
  const params = { sessionId };
  if (dateStart) params.dateStart = dateStart;
  if (dateEnd) params.dateEnd = dateEnd;
  // Con un dato a buscar (cliente, RTN, número de factura o interno) y sin fechas elegidas se busca en todo el historial; sin dato, el día de la sesión.
  if (String(search || '').trim()) {
    params.search = String(search).trim();
    if (!dateStart && !dateEnd) { params.dateStart = '1900-01-01'; params.dateEnd = today; }
  }
  if (canFilterCashier && Number(cashierId) > 0) params.cashierId = Number(cashierId);
  return params;
};
