// Ayuda de Contabilidad > Reportes > Saldos y Pagos (resumen del período de Cuentas por Pagar). Reglas de cxpReportsRules.js (validateRange) y de cxpReports del back.
export default {
  es: {
    title: 'Saldos y Pagos',
    purpose: 'Resume por proveedor, en un rango de fechas, el saldo inicial, las facturas del período, los pagos y el saldo final de las cuentas por pagar.',
    steps: [
      'Elija Fecha Inicio y Hasta.',
      'Pulse Buscar para ver el resumen por proveedor y sus totales.',
      'Pulse Exportar XLS para bajarlo a Excel.',
    ],
    fields: [
      { label: 'Fecha Inicio', required: 'yes', description: 'Fecha inicial del período.', note: 'Fecha real y no posterior a Hasta.' },
      { label: 'Hasta', required: 'yes', description: 'Fecha final del período (incluida).', note: 'Fecha real.' },
    ],
    tips: [
      'Un proveedor que solo tuvo pagos en el período también aparece. Los pagos que no corresponden a ninguna cuenta por pagar se excluyen del resumen.',
      'Solo muestra información.',
    ],
  },
  en: {
    title: 'Balances and Payments',
    purpose: 'Summarizes per provider, in a date range, the opening balance, the period invoices, payments and the closing balance of accounts payable.',
    steps: [
      'Choose Start Date and To.',
      'Press Search to see the summary per provider and its totals.',
      'Press Export XLS to download it to Excel.',
    ],
    fields: [
      { label: 'Start Date', required: 'yes', description: 'Start date of the period.', note: 'Real date and not later than To.' },
      { label: 'To', required: 'yes', description: 'End date of the period (included).', note: 'Real date.' },
    ],
    tips: [
      'A provider that only had payments in the period also appears. Payments that do not correspond to any account payable are excluded from the summary.',
      'It only shows information.',
    ],
  },
};
