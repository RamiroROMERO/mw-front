// Ayudas de las impresiones de documentos guardados. El PDF se muestra siempre en el visor (`usePdfPreview` / `useReportPdfPreview`) antes de descargarlo: ya no hay
// descarga directa de PDF (el antiguo `printDocument` se eliminó el 2026-12-21).

// Arma la URL y los parámetros de una impresión (SPEC v2-21). Las impresiones del back son GET: no exigen el permiso
// de crear y envían los parámetros por query. `path` no lleva el id (por ejemplo 'banks/process/transfers').
export const buildPrintRequest = ({ path, id, suffix = 'print', query = {} }) => {
  const clean = Object.fromEntries(
    Object.entries(query).filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
  );
  return { url: `${path}/${id}/${suffix}`, params: Object.keys(clean).length ? clean : undefined };
};

// El back imprime lo GUARDADO en DB, así que el documento tiene que existir (id > 0).
export const canPrint = (id) => Number(id) > 0;
