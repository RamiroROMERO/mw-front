// Ayuda de Facturación > Reportes > Reporte General de Facturas. Reglas de generalInvoiceRules.js y del back (validateGeneralInvoiceQuery).
export default {
  es: {
    title: 'Reporte General de Facturas',
    purpose: 'Lista las facturas emitidas en un rango de fechas, una fila por factura, con su desglose de subtotal, descuento, gravado, exento, exonerado, impuesto y total. Sirve para revisar las ventas y cuadrar con el libro de ventas.',
    steps: [
      'Escriba el rango de fechas (por defecto, del primer día del mes a hoy).',
      'Si lo necesita, elija un cliente, el Tipo de Venta y, si la empresa factura en ambas monedas, la Moneda.',
      'Pulse Buscar para ver las facturas en la tabla con sus totales.',
      'Pulse Imprimir para ver el PDF en pantalla (de donde puede imprimirlo o descargarlo) o Exportar para bajar el Excel.',
    ],
    fields: [
      { label: 'Cliente', required: 'no', description: 'Limita el reporte a un cliente.', note: 'Vacío = todos los clientes.' },
      { label: 'Tipo de Venta', required: 'no', description: 'Contado, Crédito o Todos.' },
      { label: 'Moneda', required: 'no', description: 'Lempiras o Dólares.', note: 'Solo se muestra si la empresa factura en ambas monedas; por defecto Lempiras.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primera fecha incluida.', note: 'Fecha real.' },
      { label: 'Hasta', required: 'yes', description: 'Última fecha incluida.', note: 'Fecha real, no anterior a la inicial; máximo 366 días de rango.' },
    ],
    tips: [
      'Las facturas anuladas se identifican en el reporte.',
      'Máximo 20,000 filas por consulta; si hay más, acorte el rango.',
    ],
  },
  en: {
    title: 'General Invoice Report',
    purpose: 'Lists the invoices issued in a date range, one row per invoice, with their breakdown of subtotal, discount, taxed, exempt, exonerated, tax and total. Useful to review sales and reconcile with the sales book.',
    steps: [
      'Enter the date range (by default, from the first day of the month to today).',
      'If needed, choose a customer, the Sale Type and, if the company invoices in both currencies, the Currency.',
      'Press Search to see the invoices in the table with their totals.',
      'Press Print to see the PDF on screen (where you can print or download it) or Export to download the Excel.',
    ],
    fields: [
      { label: 'Customer', required: 'no', description: 'Limits the report to one customer.', note: 'Empty = all customers.' },
      { label: 'Sale Type', required: 'no', description: 'Cash, Credit or All.' },
      { label: 'Currency', required: 'no', description: 'Lempiras or Dollar.', note: 'Only shown if the company invoices in both currencies; Lempiras by default.' },
      { label: 'Start Date', required: 'yes', description: 'First date included.', note: 'A real date.' },
      { label: 'End Date', required: 'yes', description: 'Last date included.', note: 'A real date, not before the start date; the range is at most 366 days.' },
    ],
    tips: [
      'Cancelled invoices are identified in the report.',
      'At most 20,000 rows per query; if there are more, shorten the range.',
    ],
  },
};
