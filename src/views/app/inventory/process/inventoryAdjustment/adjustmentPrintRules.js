// Impresión del ajuste (SPEC v2-54-sr). El back imprime lo GUARDADO por GET (un POST exigiría el permiso de crear), así que sin ajuste
// guardado no se llama al back (`printDocument` avisa "guarde primero").
export const PRINT_PATH = 'inventory/process/adjustments';
export const PRINT_FILE_NAME = 'Inventario Fisico.pdf';

export const printOptions = (id) => ({ path: PRINT_PATH, id, suffix: 'print', fileName: PRINT_FILE_NAME });

// Segundo documento: las cantidades y los valores que el ajuste movió realmente en el inventario al aplicarse. Solo existe para un ajuste aplicado (o anulado,
// que lo muestra marcado): uno sin aplicar no movió nada y el back lo rechaza, así que el botón solo se ofrece cuando ya se aplicó.
export const APPLIED_FILE_NAME = 'Ajuste Aplicado al Inventario.pdf';
export const appliedPrintOptions = (id) => ({ path: PRINT_PATH, id, suffix: 'applied', fileName: APPLIED_FILE_NAME });
export const canPrintApplied = ({ id, applied, voided }) => Number(id) > 0 && Boolean(applied || voided);
