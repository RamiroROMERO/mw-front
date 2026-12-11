// Ayuda de Contabilidad > Reportes > Historial de Cuentas por Proveedor. Reglas de cxpReportsRules.js (validateProviderHistory) y de cxpReports del back.
export default {
  es: {
    title: 'Historial de Cuentas por Proveedor',
    purpose: 'Muestra la historia de un proveedor en un rango de fechas: facturas, notas y pagos, con saldos y totales. Sirve para conciliar la cuenta con el proveedor.',
    steps: [
      'Elija el Proveedor.',
      'Elija Fecha Inicio y Hasta.',
      'Pulse Buscar para ver el historial con sus totales.',
      'Pulse Exportar XLS para bajarlo a Excel.',
    ],
    fields: [
      { label: 'Proveedor', required: 'yes', description: 'Proveedor cuyo historial se consulta.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Fecha inicial del rango.', note: 'Fecha real y no posterior a Hasta.' },
      { label: 'Hasta', required: 'yes', description: 'Fecha final del rango (incluida).', note: 'Fecha real.' },
    ],
    tips: ['Solo muestra información: no modifica cuentas ni pagos.'],
  },
  en: {
    title: 'Account History by Provider',
    purpose: 'Shows a provider history in a date range: invoices, notes and payments, with balances and totals. It helps reconcile the account with the provider.',
    steps: [
      'Choose the Provider.',
      'Choose Start Date and To.',
      'Press Search to see the history with its totals.',
      'Press Export XLS to download it to Excel.',
    ],
    fields: [
      { label: 'Provider', required: 'yes', description: 'Provider whose history is queried.' },
      { label: 'Start Date', required: 'yes', description: 'Start date of the range.', note: 'Real date and not later than To.' },
      { label: 'To', required: 'yes', description: 'End date of the range (included).', note: 'Real date.' },
    ],
    tips: ['It only shows information: it does not modify accounts or payments.'],
  },
};
