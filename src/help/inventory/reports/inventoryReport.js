// Ayuda de Inventario > Reportes > Reporte de Inventario. Reglas de inventoryReportRules.js y de InventoryReportService / validateInventoryReportQuery del back.
export default {
  es: {
    title: 'Reporte de Inventario',
    purpose: 'Muestra las salidas de inventario por centro de destino (detallado) para un almacén y un rango de fechas. Desde Otros Reportes se obtienen los demás reportes de inventario: gasto mensual, salidas por almacén, productos, documentos e ingresos y reintegros.',
    steps: [
      'Elija el Almacén (obligatorio) y escriba el rango de fechas (Fecha Inicio y Hasta).',
      'Si lo desea, limite por Destino (centro de destino) y/o por Producto.',
      'Pulse Buscar para ver el Reporte Detallado por Centro de Destino con sus totales.',
      'Use los íconos de la tabla para Exportar a Excel (se descarga) o Imprimir en PDF (se abre en un visor donde puede imprimirlo o descargarlo).',
      'Pulse Otros Reportes para elegir otro de los 8 reportes: Detallado o Resumido por Centro de Destino, Detallado o Resumido de Gasto Mensual, Salidas por Bodega Resumido por Producto, General de Productos, General de Documentos e Ingresos y Reintegros. Cada uno pide solo los filtros que usa.',
    ],
    fields: [
      { label: 'Almacén', required: 'conditional', description: 'Almacén del que se toman los movimientos.', note: 'Obligatorio en los reportes por centro de destino, gasto mensual y salidas por bodega; opcional en documentos e ingresos y reintegros; no aplica al reporte general de productos.' },
      { label: 'Destino', required: 'no', description: 'Limita el reporte a un centro de destino.', note: 'Solo en los reportes por centro de destino; sin elegir se incluyen todos.' },
      { label: 'Producto', required: 'no', description: 'Limita el reporte a un producto; se busca por código o nombre.', note: 'Solo en los reportes que lo admiten.' },
      { label: 'Fecha Inicio', required: 'conditional', description: 'Primera fecha del reporte.', note: 'Obligatoria en todos salvo el General de Productos; debe ser una fecha válida, con un rango máximo de 366 días.' },
      { label: 'Hasta', required: 'conditional', description: 'Última fecha del reporte, incluida.', note: 'Obligatoria donde se pide fecha inicio; no puede ser anterior a ésta.' },
      { label: 'Tipo', required: 'yes', description: 'En Otros Reportes: el reporte a obtener entre los 8 disponibles.' },
    ],
    tips: [
      'Los consumos por centro de destino ya descuentan las requisiciones anuladas.',
      'Un reporte de más de 20,000 filas se rechaza: acote el rango.',
      'El Excel y el PDF salen de lo guardado en el sistema y tienen los mismos totales que la pantalla.',
    ],
  },
  en: {
    title: 'Inventory Report',
    purpose: 'Shows inventory exits by destination center (detailed) for a store and a date range. From Other Reports you get the remaining inventory reports: monthly expense, exits by store, products, documents and income and refunds.',
    steps: [
      'Choose the Store (required) and enter the date range (Start Date and End Date).',
      'If you wish, limit by Destination (destination center) and/or by Product.',
      'Press Search to see the Detailed Report by Destination Center with its totals.',
      'Use the table icons to Export to Excel (it downloads) or Print as PDF (it opens in a viewer where you can print or download it).',
      'Press Other Reports to choose another of the 8 reports: Detailed or Summarized by Destination Center, Detailed or Summarized Monthly Expense, Exits by Store Summarized by Product, General Products, General Documents and Incomes and Reintegrations. Each one asks only for the filters it uses.',
    ],
    fields: [
      { label: 'Store', required: 'conditional', description: 'Store the movements are taken from.', note: 'Required in the reports by destination center, monthly expense and exits by store; optional in documents and incomes and reintegrations; does not apply to the general products report.' },
      { label: 'Destination', required: 'no', description: 'Limits the report to a destination center.', note: 'Only in the reports by destination center; if you choose none, all are included.' },
      { label: 'Product', required: 'no', description: 'Limits the report to a product; searched by code or name.', note: 'Only in the reports that allow it.' },
      { label: 'Start Date', required: 'conditional', description: 'First date of the report.', note: 'Required in all except General Products; must be a valid date, with a maximum range of 366 days.' },
      { label: 'End Date', required: 'conditional', description: 'Last date of the report, included.', note: 'Required where the start date is asked; it cannot be earlier than it.' },
      { label: 'Type', required: 'yes', description: 'In Other Reports: the report to obtain among the 8 available.' },
    ],
    tips: [
      'Consumption by destination center already deducts cancelled requisitions.',
      'A report of more than 20,000 rows is rejected: narrow the range.',
      'Excel and PDF come from what is saved in the system and have the same totals as the screen.',
    ],
  },
};
