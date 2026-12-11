// Ayuda de Facturación > Reportes > Resumen por Producto. Reglas de summaryByProductRules.js y del back (validateSummaryByProductQuery).
export default {
  es: {
    title: 'Resumen por Producto',
    purpose: 'Muestra, para un rango de fechas, cuánto se vendió de cada producto o servicio: cantidad, subtotal, descuento, impuesto y total. Sirve para saber qué es lo que más se vende.',
    steps: [
      'Escriba el rango de fechas (por defecto, del primer día del mes a hoy).',
      'Elija si quiere ver Todos, solo Productos o solo Servicios, y la Moneda si la empresa factura en ambas.',
      'Pulse Buscar para ver el resumen en la tabla con sus totales.',
      'Pulse Imprimir para ver el PDF en pantalla o Exportar para bajar el Excel.',
    ],
    fields: [
      { label: 'Tipo de Producto', required: 'no', description: 'Filtra el reporte: Todos, Productos o Servicios.' },
      { label: 'Moneda', required: 'no', description: 'Lempiras o Dólares.', note: 'Solo se muestra si la empresa factura en ambas monedas; si no, siempre es Lempiras.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primera fecha incluida.', note: 'Fecha real.' },
      { label: 'Hasta', required: 'yes', description: 'Última fecha incluida.', note: 'Fecha real, no anterior a la inicial; máximo 366 días de rango.' },
    ],
    tips: [
      'Cada fila es un producto o servicio con lo vendido en el período, sumando todas las facturas.',
      'Máximo 20,000 filas por consulta.',
    ],
  },
  en: {
    title: 'Summary By Product',
    purpose: 'Shows, for a date range, how much was sold of each product or service: quantity, subtotal, discount, tax and total. Useful to know what sells the most.',
    steps: [
      'Enter the date range (by default, from the first day of the month to today).',
      'Choose whether you want All, only Products or only Services, and the Currency if the company invoices in both.',
      'Press Search to see the summary in the table with its totals.',
      'Press Print to see the PDF on screen or Export to download the Excel.',
    ],
    fields: [
      { label: 'Product Type', required: 'no', description: 'Filters the report: All, Products or Services.' },
      { label: 'Currency', required: 'no', description: 'Lempiras or Dollar.', note: 'Only shown if the company invoices in both currencies; otherwise it is always Lempiras.' },
      { label: 'Start Date', required: 'yes', description: 'First date included.', note: 'A real date.' },
      { label: 'End Date', required: 'yes', description: 'Last date included.', note: 'A real date, not before the start date; the range is at most 366 days.' },
    ],
    tips: [
      'Each row is a product or service with what was sold in the period, adding up all invoices.',
      'At most 20,000 rows per query.',
    ],
  },
};
