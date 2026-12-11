// Ayuda de Contabilidad > Reportes > Proyección de Cuentas por Pagar. Reglas de cxpReportsRules.js y de cxpReports del back.
export default {
  es: {
    title: 'Proyección de Cuentas por Pagar',
    purpose: 'Lista las facturas pendientes de pago a proveedores con su saldo y su antigüedad contra una fecha de corte, repartidas en rangos de vencimiento. Sirve para proyectar los pagos.',
    steps: [
      'Elija la Fecha de Corte.',
      'Si lo desea, elija un Proveedor para ver solo sus facturas.',
      'Pulse Buscar para ver los documentos y los totales por rango.',
      'Pulse Exportar XLS para bajar el reporte a Excel.',
    ],
    fields: [
      { label: 'Fecha de Corte', required: 'yes', description: 'Fecha contra la que se calcula el saldo y la antigüedad.', note: 'Debe ser una fecha real; puede ser futura (proyección).' },
      { label: 'Proveedor', required: 'no', description: 'Limita el reporte a un proveedor. Sin elegir, salen todos.' },
    ],
    tips: [
      'El saldo es histórico a la fecha de corte.',
      'Solo muestra información.',
    ],
  },
  en: {
    title: 'Accounts Payable Projection',
    purpose: 'Lists outstanding supplier invoices with their balance and aging against a cutoff date, split into due ranges. It helps project payments.',
    steps: [
      'Choose the Cutoff Date.',
      'If you wish, choose a Provider to see only its invoices.',
      'Press Search to see the documents and the totals per range.',
      'Press Export XLS to download the report to Excel.',
    ],
    fields: [
      { label: 'Cutoff Date', required: 'yes', description: 'Date against which the balance and aging are calculated.', note: 'Must be a real date; it may be in the future (projection).' },
      { label: 'Provider', required: 'no', description: 'Limits the report to one provider. If not chosen, all are included.' },
    ],
    tips: [
      'The balance is historical at the cutoff date.',
      'It only shows information.',
    ],
  },
};
