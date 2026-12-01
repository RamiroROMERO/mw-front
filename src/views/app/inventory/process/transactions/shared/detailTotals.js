// Total de una tabla de detalle de transacciones de inventario: suma del campo `total` de cada línea, en centavos enteros (sin ruido de coma flotante: 0.1 + 0.2 = 0.30).
export const sumDetailTotals = (lines = []) => {
  const cents = (Array.isArray(lines) ? lines : []).reduce((acc, line) => {
    const value = Number(line?.total);
    return acc + (Number.isFinite(value) ? Math.round(value * 100) : 0);
  }, 0);
  return cents / 100;
};

// Columnas visibles de la tabla (para que la leyenda de tabla vacía y el pie ocupen el ancho): código, nombre, costo, cantidad y total son fijas; empleado, lote y
// opciones dependen de la pantalla y del estado del documento.
export const detailColumnCount = ({ showEmployee = false, showLot = false, disabled = false } = {}) => 5 + (showEmployee ? 1 : 0) + (showLot ? 1 : 0) + (disabled ? 0 : 1);
