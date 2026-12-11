// Ayuda de Facturación > Reportes > Reporte de Ventas. Reglas de salesReportRules.js y del back (validateSalesReportQuery).
export default {
  es: {
    title: 'Reporte de Ventas',
    purpose: 'Muestra las ventas facturadas en un rango de fechas, línea por línea (detallado) o factura por factura (resumido), con filtros por cliente, almacén, producto, vendedor y tipo de venta. Se puede ver en pantalla, imprimir en PDF o exportar a Excel.',
    steps: [
      'Revise el rango de fechas (por defecto va del primer día del mes a hoy) y elija los filtros que necesite; los vacíos significan "todos".',
      'Pulse Buscar para ver el reporte detallado en la tabla, con sus totales.',
      'Pulse Resumen para ver el reporte resumido (una fila por factura) en una ventana.',
      'Pulse Imprimir para ver el PDF en pantalla, desde donde puede imprimirlo o descargarlo, o Exportar para bajar el Excel.',
    ],
    fields: [
      { label: 'Cliente', required: 'no', description: 'Limita el reporte a un cliente.', note: 'Se busca en el servidor mientras escribe; vacío = todos.' },
      { label: 'Almacén', required: 'no', description: 'Limita el reporte a un almacén.' },
      { label: 'Producto', required: 'no', description: 'Limita el reporte a un producto.' },
      { label: 'Vendedor', required: 'no', description: 'Limita el reporte a las ventas de un vendedor.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primera fecha incluida en el reporte.', note: 'Fecha real.' },
      { label: 'Hasta', required: 'yes', description: 'Última fecha incluida en el reporte.', note: 'Fecha real, no anterior a la inicial; el rango no puede pasar de 366 días.' },
      { label: 'Tipo de Venta', required: 'no', description: 'Contado, Crédito o Todos.' },
    ],
    tips: [
      'El reporte trae como máximo 20,000 filas; si hay más, acorte el rango.',
      'Las columnas de costo y utilidad solo aparecen si su usuario tiene el permiso para ver costos.',
      'En el detallado cada fila es una línea de factura; el resumido muestra una fila por factura.',
    ],
  },
  en: {
    title: 'Sales Report',
    purpose: 'Shows invoiced sales in a date range, line by line (detailed) or invoice by invoice (summary), with filters by customer, store, product, seller and sale type. It can be viewed on screen, printed as PDF or exported to Excel.',
    steps: [
      'Check the date range (by default from the first day of the month to today) and choose the filters you need; empty ones mean "all".',
      'Press Search to see the detailed report in the table, with its totals.',
      'Press Summary to see the summary report (one row per invoice) in a window.',
      'Press Print to see the PDF on screen, from where you can print or download it, or Export to download the Excel.',
    ],
    fields: [
      { label: 'Customer', required: 'no', description: 'Limits the report to one customer.', note: 'Searched on the server as you type; empty = all.' },
      { label: 'Store', required: 'no', description: 'Limits the report to one store.' },
      { label: 'Product', required: 'no', description: 'Limits the report to one product.' },
      { label: 'Seller', required: 'no', description: 'Limits the report to the sales of one seller.' },
      { label: 'Start Date', required: 'yes', description: 'First date included in the report.', note: 'A real date.' },
      { label: 'End Date', required: 'yes', description: 'Last date included in the report.', note: 'A real date, not before the start date; the range cannot exceed 366 days.' },
      { label: 'Sale Type', required: 'no', description: 'Cash, Credit or All.' },
    ],
    tips: [
      'The report returns at most 20,000 rows; if there are more, shorten the range.',
      'Cost and profit columns only appear if your user has permission to see costs.',
      'In the detailed report each row is an invoice line; the summary shows one row per invoice.',
    ],
  },
};
