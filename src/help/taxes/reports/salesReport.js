// Ayuda de Impuestos > Reportes > Reporte de Ventas. Reglas de taxSalesReportRules.js y modules/tax/reports/salesReport (mw-back).
export default {
  es: {
    title: 'Reporte de Ventas',
    purpose: 'Muestra las ventas facturadas con su desglose fiscal (exonerado, exento, gravado e impuesto) en un rango de fechas, para preparar la declaración de impuestos. También genera los formatos de la SAR en Excel.',
    steps: [
      'Elija el Tipo de Documento (CAI) si desea limitar el reporte a uno; déjelo vacío para incluirlos todos.',
      'Elija Fecha Inicio y Hasta.',
      'Pulse Actualizar para ver las ventas en pantalla, con sus totales (incluido el Débito Fiscal).',
      'Pulse Imprimir para ver el reporte en PDF.',
      'Pulse Declaración Fiscal o Libro de Ventas para bajar el formato correspondiente en Excel.',
    ],
    fields: [
      { label: 'Tipo de Documento', required: 'no', description: 'Documento fiscal (CAI) al que se limita el reporte; vacío incluye todos.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primer día del rango.', note: 'Debe ser una fecha válida y no posterior a la fecha final.' },
      { label: 'Hasta', required: 'yes', description: 'Último día del rango.', note: 'El rango no puede pasar de 366 días.' },
    ],
    tips: [
      'El RTN y el nombre del cliente salen de cada factura. Las facturas anuladas se muestran como ***ANULADA***.',
      'Los libros de la SAR (Declaración Fiscal y Libro de Ventas) solo salen en Excel; el reporte de pantalla también sale en PDF.',
      'Es una consulta: no modifica ningún documento.',
    ],
  },
  en: {
    title: 'Sales Report',
    purpose: 'Shows invoiced sales with their tax breakdown (exonerated, exempt, taxed and tax) in a date range, to prepare the tax declaration. It also generates the SAR formats in Excel.',
    steps: [
      'Choose the Document Type (CAI) if you want to limit the report to one; leave it empty to include all.',
      'Choose Start Date and End Date.',
      'Press Update to see the sales on screen, with their totals (including the Tax Debit).',
      'Press Print to see the report as PDF.',
      'Press Fiscal Declaration or Sales Book to download the matching format in Excel.',
    ],
    fields: [
      { label: 'Document Type', required: 'no', description: 'Fiscal document (CAI) the report is limited to; empty includes all.' },
      { label: 'Start Date', required: 'yes', description: 'First day of the range.', note: 'Must be a valid date and not after the end date.' },
      { label: 'End Date', required: 'yes', description: 'Last day of the range.', note: 'The range cannot exceed 366 days.' },
    ],
    tips: [
      'The customer RTN and name come from each invoice. Voided invoices are shown as ***ANULADA***.',
      'The SAR books (Fiscal Declaration and Sales Book) are only available in Excel; the on-screen report also comes out as PDF.',
      'It is a query: it does not modify any document.',
    ],
  },
};
