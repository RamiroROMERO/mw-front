// Ayuda de Impuestos > Reportes > Reporte de Retenciones. Reglas de taxRetentionReportRules.js y modules/tax/reports/retentionReport (mw-back).
export default {
  es: {
    title: 'Reporte de Retenciones',
    purpose: 'Muestra las retenciones de impuestos emitidas a proveedores en un rango de fechas, con el comprobante, la factura retenida, la base, el tributo y la tarifa, para preparar la declaración de impuestos.',
    steps: [
      'Elija Fecha Inicio y Hasta.',
      'Pulse Actualizar para ver las retenciones en pantalla, con el total (Crédito Fiscal).',
      'Pulse Imprimir para ver el reporte en PDF.',
      'Pulse Exportar para bajar el registro de retenciones (formato de declaración) en Excel.',
    ],
    fields: [
      { label: 'Fecha Inicio', required: 'yes', description: 'Primer día del rango.', note: 'Debe ser una fecha válida y no posterior a la fecha final.' },
      { label: 'Hasta', required: 'yes', description: 'Último día del rango.', note: 'El rango no puede pasar de 366 días.' },
    ],
    tips: [
      'Solo entran comprobantes con número fiscal. Un comprobante anulado aparece en una fila ***ANULADO***, porque conserva su número fiscal pero queda en cero.',
      'El CAI y la fecha de la compra salen de la línea del comprobante o de la compra del mismo proveedor y número de factura; si no se encuentran, esos campos salen vacíos.',
      'Es una consulta: no modifica ningún comprobante.',
    ],
  },
  en: {
    title: 'Retentions Report',
    purpose: 'Shows the tax withholdings issued to providers in a date range, with the receipt, the retained invoice, the base, the tax and the rate, to prepare the tax declaration.',
    steps: [
      'Choose Start Date and End Date.',
      'Press Update to see the withholdings on screen, with the total (Tax Credit).',
      'Press Print to see the report as PDF.',
      'Press Export to download the withholdings register (declaration format) in Excel.',
    ],
    fields: [
      { label: 'Start Date', required: 'yes', description: 'First day of the range.', note: 'Must be a valid date and not after the end date.' },
      { label: 'End Date', required: 'yes', description: 'Last day of the range.', note: 'The range cannot exceed 366 days.' },
    ],
    tips: [
      'Only receipts with a fiscal number are included. A voided receipt appears in a ***ANULADO*** row, because it keeps its fiscal number but is set to zero.',
      'The CAI and the purchase date come from the receipt line or from the purchase of the same provider and invoice number; if not found, those fields are left empty.',
      'It is a query: it does not modify any receipt.',
    ],
  },
};
