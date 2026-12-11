// Ayuda de Impuestos > Reportes > Reporte de Compras. Reglas de taxPurchaseReportRules.js y modules/tax/reports/purchaseReport (mw-back).
export default {
  es: {
    title: 'Reporte de Compras',
    purpose: 'Muestra las compras con su desglose fiscal (exonerado, exento, gravado e impuesto) en un rango de fechas, junto con las notas de crédito de proveedores, para preparar la declaración de impuestos. También genera los formatos de la SAR en Excel.',
    steps: [
      'Elija Fecha Inicio y Hasta.',
      'Pulse Actualizar para ver el reporte de compras y el de notas de crédito de proveedores en pantalla, con sus totales (incluido el Crédito Fiscal).',
      'Pulse Imprimir para ver el reporte en PDF.',
      'Pulse Reporte Declaración, Libro de Compras o Libro de Importaciones para bajar el formato correspondiente en Excel.',
    ],
    fields: [
      { label: 'Fecha Inicio', required: 'yes', description: 'Primer día del rango.', note: 'Debe ser una fecha válida y no posterior a la fecha final.' },
      { label: 'Hasta', required: 'yes', description: 'Último día del rango.', note: 'El rango no puede pasar de 366 días.' },
    ],
    tips: [
      'El reporte toma las compras normales, otras compras, combustible, boletas y gastos administrativos con comprobante fiscal. Cuando el desglose no está guardado en el documento, el exento, exonerado y gravado se derivan del impuesto de la cabecera.',
      'Los libros de la SAR (Reporte Declaración, Libro de Compras y Libro de Importaciones) solo salen en Excel; el reporte de pantalla también sale en PDF.',
      'Es una consulta: no modifica ningún documento.',
    ],
  },
  en: {
    title: 'Purchase Report',
    purpose: 'Shows purchases with their tax breakdown (exonerated, exempt, taxed and tax) in a date range, together with provider credit notes, to prepare the tax declaration. It also generates the SAR formats in Excel.',
    steps: [
      'Choose Start Date and End Date.',
      'Press Update to see the purchase report and the provider credit note report on screen, with their totals (including the Tax Credit).',
      'Press Print to see the report as PDF.',
      'Press Declaration Report, Purchase Book or Import Book to download the matching format in Excel.',
    ],
    fields: [
      { label: 'Start Date', required: 'yes', description: 'First day of the range.', note: 'Must be a valid date and not after the end date.' },
      { label: 'End Date', required: 'yes', description: 'Last day of the range.', note: 'The range cannot exceed 366 days.' },
    ],
    tips: [
      'The report takes normal purchases, other purchases, fuel, tickets and administrative expenses with a fiscal receipt. When the breakdown is not stored in the document, exempt, exonerated and taxed are derived from the header tax.',
      'The SAR books (Declaration Report, Purchase Book and Import Book) are only available in Excel; the on-screen report also comes out as PDF.',
      'It is a query: it does not modify any document.',
    ],
  },
};
