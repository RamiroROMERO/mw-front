// Centro de costo de una factura COMPLEMENTARIA de Compras (SPEC ERP-CRM-14, pendiente de la entrega C cerrado el 2026-12-07). Las complementarias se guardan por la ruta
// genérica de Compras (que no recibe centros), así que el centro por defecto se guarda aparte con `PUT inventory/process/purchases/:id/costCenters`. Sin centro propio,
// al contabilizar la factura usa el de su compra padre (lo resuelve el back).

export const COMPLEMENTARY_CENTERS_PATH = 'inventory/process/purchases';

export const centersUrl = (id) => `${COMPLEMENTARY_CENTERS_PATH}/${id}/costCenters`;

// ¿Hay que mandar los centros? Solo con el control activo y al menos una dimensión. Una factura NUEVA sin centros elegidos no manda nada (hereda el de la compra padre);
// al EDITAR sí se manda aunque quede vacía, para poder quitar el centro propio.
export const shouldSaveCenters = ({ control, dimensions, isNew, centers }) => {
  if (!control || !Array.isArray(dimensions) || dimensions.length === 0) return false;
  const chosen = Array.isArray(centers) ? centers.filter((c) => Number(c?.centerId) > 0) : [];
  return isNew ? chosen.length > 0 : true;
};

// Lo que muestra la pantalla al cargar una complementaria: sus centros propios y, si no tiene, los heredados que usaría.
export const normalizeCentersResponse = (data) => ({
  centers: Array.isArray(data?.centers) ? data.centers : [],
  inherited: Array.isArray(data?.inherited) ? data.inherited : []
});

// ¿Se puede cambiar el centro? No cuando la factura ya está contabilizada (sus líneas ya llevan estampado el centro).
export const canEditCenters = (pdaNumber) => !(Number(pdaNumber) > 0);
