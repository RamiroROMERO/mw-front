// Reglas puras de los centros de costo en el front (SPEC ERP-CRM-14), compartidas por TODAS las pantallas que agregan líneas de partida. Con el control de la empresa activo, una línea a una
// cuenta de resultados (Ingresos, Costos o Gastos) exige un centro de cada dimensión activa y se valida ANTES de agregarla, no al guardar. El back valida igual al guardar (el mismo criterio).
export const RESULT_TYPES = ['ingresos', 'costos', 'gastos'];

const text = (value) => String(value ?? '').trim();

export const isResultAccount = (accountType) => RESULT_TYPES.includes(text(accountType).toLowerCase());

// Lista [{ dimensionId, centerId }] <-> mapa { [dimensionId]: centerId } (lo que usan los selectores).
export const toCenterMap = (centers) => Object.fromEntries((Array.isArray(centers) ? centers : []).map((c) => [Number(c.dimensionId), Number(c.centerId)]));
export const fromCenterMap = (map = {}) => Object.entries(map).filter(([, centerId]) => Number(centerId) > 0).map(([dimensionId, centerId]) => ({ dimensionId: Number(dimensionId), centerId: Number(centerId) }));

// `structure`: [{ id, code, name, centers: [{ id, code, name }] }] (solo dimensiones activas con centros activos, como las devuelve `costCenters/settings`).
// ¿Esta línea necesita centros? Solo con el control activo, al menos una dimensión y una cuenta de resultados.
export const needsCenters = ({ control, structure, accountType }) => Boolean(control) && Array.isArray(structure) && structure.length > 0 && isResultAccount(accountType);

// Dimensiones sin centro elegido en una línea que los necesita (vacío si no los necesita o ya están todos).
export const missingDimensions = ({ control, structure, accountType, centers }) => {
  if (!needsCenters({ control, structure, accountType })) return [];
  const chosen = toCenterMap(centers);
  return structure.filter((dimension) => !(chosen[dimension.id] > 0));
};

// Problema al agregar una línea: { id: id de traducción, values } o null. Los nombres de las dimensiones faltantes van juntos.
export const centerProblem = ({ control, structure, accountType, centers }) => {
  const missing = missingDimensions({ control, structure, accountType, centers });
  if (missing.length === 0) return null;
  return { id: 'costCenter.msg.select', values: { dimensions: missing.map((d) => d.name).join(', ') } };
};

// Texto corto de los centros de una línea para la tabla: "DP-V1 · SU-S1" (código de la dimensión y del centro).
export const describeCenters = (structure, centers) => {
  const chosen = toCenterMap(centers);
  return (structure || []).map((dimension) => {
    const center = dimension.centers.find((c) => c.id === chosen[dimension.id]);
    return center ? `${dimension.code}-${center.code}` : '';
  }).filter(Boolean).join(' · ');
};

// Líneas ya agregadas que todavía necesitan centros (por ejemplo las que vienen de una plantilla o de un gasto): [{ index, line, accountNumber }] (índice desde 1).
export const linesNeedingCenters = ({ control, structure, lines, accountTypeOf }) => lines
  .map((line, i) => ({ index: i + 1, line, accountNumber: line.accountNumber, missing: missingDimensions({ control, structure, accountType: accountTypeOf(line.accountNumber), centers: line.costCenters }) }))
  .filter((item) => item.missing.length > 0);

// Cuerpo para el back: solo los centros elegidos, con enteros.
export const centersPayload = (centers) => fromCenterMap(toCenterMap(centers));

// Documentos de Inventario cuyo "Aplicar a" es Costo o Gasto llevan líneas de cuentas de resultados (Inventario es una cuenta de balance).
export const isResultApplyTo = (applyTo) => ['costo', 'gasto'].includes(text(applyTo).toLowerCase());

// Parte de la consulta de un reporte con el filtro de dimensión y centro (solo lo elegido; vacío = sin filtro). SPEC ERP-CRM-14, entrega E.
export const centerQuery = ({ dimensionId, centerId } = {}) => ({
  ...(Number(dimensionId) > 0 ? { dimensionId: Number(dimensionId) } : {}),
  ...(Number(centerId) > 0 ? { centerId: Number(centerId) } : {})
});

// Leyenda del POS y del cobro de eventos hospitalarios: el centro de costo de una factura sale del área de facturación, así que solo se avisa con el control activo y al menos una
// dimensión con centros (si no, no hay nada que configurar).
export const showAreaNotice = ({ control, dimensions } = {}) => Boolean(control) && Array.isArray(dimensions) && dimensions.length > 0;
