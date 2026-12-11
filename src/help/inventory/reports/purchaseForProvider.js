// Ayuda de Inventario > Reportes > Compras por Proveedor. Reglas de purchaseReportRules.js y de PurchaseReportService (tipo byProvider) del back.
export default {
  es: {
    title: 'Compras por Proveedor',
    purpose: 'Muestra las compras agrupadas por proveedor en un rango de fechas, con sus subtotales, descuentos, impuestos y totales. Puede verlas en pantalla, exportarlas a Excel o imprimirlas en PDF.',
    steps: [
      'Escriba el rango de fechas (Fecha Inicio y Hasta).',
      'Si lo desea, elija un Proveedor; sin elegir se incluyen todos.',
      'Pulse Buscar para ver las compras y sus totales.',
      'Use los íconos de la tabla para Exportar a Excel o Imprimir en PDF.',
    ],
    fields: [
      { label: 'Proveedor', required: 'no', description: 'Limita el reporte a un proveedor.', note: 'Sin elegir se incluyen todos los proveedores.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primera fecha del reporte (fecha de la compra).', note: 'Debe ser una fecha válida; el rango máximo es de 366 días.' },
      { label: 'Hasta', required: 'yes', description: 'Última fecha del reporte, incluida.', note: 'No puede ser anterior a la fecha inicio.' },
    ],
    tips: [
      'El reporte incluye también otras compras y combustible, igual que las vistas anteriores.',
      'Un reporte de más de 20,000 filas se rechaza: acote el rango.',
      'El Excel y el PDF salen de lo guardado en el sistema y tienen los mismos totales que la pantalla.',
    ],
  },
  en: {
    title: 'Purchases by Provider',
    purpose: 'Shows purchases grouped by provider in a date range, with their subtotals, discounts, taxes and totals. You can see them on screen, export them to Excel or print them as PDF.',
    steps: [
      'Enter the date range (Start Date and End Date).',
      'If you wish, choose a Provider; if you choose none, all are included.',
      'Press Search to see the purchases and their totals.',
      'Use the table icons to Export to Excel or Print as PDF.',
    ],
    fields: [
      { label: 'Provider', required: 'no', description: 'Limits the report to a provider.', note: 'If you choose none, all providers are included.' },
      { label: 'Start Date', required: 'yes', description: 'First date of the report (purchase date).', note: 'Must be a valid date; the maximum range is 366 days.' },
      { label: 'End Date', required: 'yes', description: 'Last date of the report, included.', note: 'It cannot be earlier than the start date.' },
    ],
    tips: [
      'The report also includes other purchases and fuel, as the previous views did.',
      'A report of more than 20,000 rows is rejected: narrow the range.',
      'Excel and PDF come from what is saved in the system and have the same totals as the screen.',
    ],
  },
};
