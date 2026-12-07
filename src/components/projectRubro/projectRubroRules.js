// Rubro del proyecto en un documento (SPEC v2-177-sr parte D). El rubro solo existe con proyecto: sin proyecto va 0 (el back rechaza un rubro sin proyecto).
export const RUBROS_SL_PATH = 'accounting/process/projectRubros/getSL';

export const rubroValue = (form = {}) => (Number(form.workOrderId) > 0 && Number(form.rubroId) > 0 ? Number(form.rubroId) : 0);

export const rubroOptions = (data) => (Array.isArray(data) ? data : []).map((item) => ({ value: Number(item.id), label: `${item.code} - ${item.name}` }));
