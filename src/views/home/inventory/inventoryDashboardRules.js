// Reglas puras del panel de inventarios (inicio del personal de inventarios). Sin React ni red.
import { adminRoot } from '@Constants/defaultValues';
import { sectionState } from '../admin/adminDashboardRules';

// Pantalla que identifica al personal de inventarios (Proceso -> Existencias). El back exige este mismo privilegio en `GET inventory/dashboard`.
export const INVENTORY_ACCESS_CODE = '02.02.004';

// El panel es exclusivo de inventarios: solo con la pantalla Existencias asignada y activa. `modules` es `mw_current_userModules` ({ [code]: { active } }).
export const hasInventoryAccess = (modules) => {
  const entry = modules?.[INVENTORY_ACCESS_CODE];
  return Boolean(entry) && Number(entry.active) === 1;
};

// Barras de movimientos de los últimos 30 días (alto relativo al tipo con más registros; mínimo 2 % para que un tipo sin movimientos se vea como una raya).
export const buildMovementBars = (movements = []) => {
  const max = Math.max(...movements.map((m) => Number(m.count) || 0), 0);
  return movements.map((m) => ({ type: m.type, count: Number(m.count) || 0, height: max > 0 ? Math.max(2, Math.round(((Number(m.count) || 0) / max) * 100)) : 2 }));
};

// Total de documentos guardados sin contabilizar.
export const pendingTotal = (documents = []) => documents.reduce((sum, d) => sum + (Number(d.count) || 0), 0);

// Rutas de los documentos pendientes, por tipo de documento del kardex.
export const DOCUMENT_ROUTES = {
  Trasl: `${adminRoot}/inventory/process/transferToStores`,
  Requis: `${adminRoot}/inventory/process/requisitions`,
  Reint: `${adminRoot}/inventory/process/refunds`
};

// Alertas que el encargado de inventarios debe atender, en orden de importancia. Cada una lleva su clave de texto, el conteo y la pantalla donde se resuelve.
export const buildAlerts = (data) => {
  const alerts = [];
  const stock = data?.stock;
  if (sectionState(stock) === 'ready') {
    if (stock.negative.count > 0) alerts.push({ id: 'negative', level: 'danger', count: stock.negative.count, to: `${adminRoot}/inventory/process/stock` });
  }
  if (sectionState(data?.soldOut) === 'ready' && data.soldOut.count > 0) alerts.push({ id: 'soldOut', level: 'danger', count: data.soldOut.count, to: `${adminRoot}/inventory/process/purchases` });
  if (sectionState(stock) === 'ready' && stock.belowMinimum.count > 0) alerts.push({ id: 'belowMinimum', level: 'warning', count: stock.belowMinimum.count, to: `${adminRoot}/inventory/process/purchases` });
  if (sectionState(data?.purchaseOrders) === 'ready' && data.purchaseOrders.count > 0) alerts.push({ id: 'purchaseOrders', level: 'warning', count: data.purchaseOrders.count, to: `${adminRoot}/inventory/process/purchaseOrders` });
  if (sectionState(data?.pendingDocuments) === 'ready' && pendingTotal(data.pendingDocuments) > 0) alerts.push({ id: 'pendingDocuments', level: 'warning', count: pendingTotal(data.pendingDocuments), to: `${adminRoot}/inventory/process/transferToStores` });
  return alerts;
};

export const SHORTCUTS = [
  { id: 'stock', icon: 'bi-boxes', to: `${adminRoot}/inventory/process/stock` },
  { id: 'purchases', icon: 'bi-cart-check', to: `${adminRoot}/inventory/process/purchases` },
  { id: 'purchaseOrders', icon: 'bi-clipboard-check', to: `${adminRoot}/inventory/process/purchaseOrders` },
  { id: 'purchaseReceipts', icon: 'bi-box-arrow-in-down', to: `${adminRoot}/inventory/process/purchaseReceipts` },
  { id: 'transfers', icon: 'bi-arrow-left-right', to: `${adminRoot}/inventory/process/transferToStores` },
  { id: 'requisitions', icon: 'bi-box-arrow-up', to: `${adminRoot}/inventory/process/requisitions` },
  { id: 'refunds', icon: 'bi-arrow-return-left', to: `${adminRoot}/inventory/process/refunds` },
  { id: 'adjustments', icon: 'bi-sliders', to: `${adminRoot}/inventory/process/inventoryAdjustments` },
  { id: 'catalog', icon: 'bi-tags', to: `${adminRoot}/inventory/settings/productsCatalog` },
  { id: 'kardex', icon: 'bi-journal-text', to: `${adminRoot}/inventory/reports/kardexReport` }
];
