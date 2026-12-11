// Ayuda de Bancos > Reportes > Pagos - CxP Bancos. Reglas de usePayments.js y modules/banks/payments (mw-back).
export default {
  es: {
    title: 'Pagos - CxP Bancos',
    purpose: 'Lista los pagos hechos desde Bancos (cheques y transferencias) en un rango de fechas y permite ver, de cada uno, a qué facturas de cuentas por pagar se aplicó.',
    steps: [
      'Elija Fecha Inicio y Hasta.',
      'Pulse Actualizar para traer los pagos del rango.',
      'Escriba en Buscar para filtrar la lista por beneficiario, banco o número.',
      'Pulse Ver en la fila de un pago para mostrar abajo los documentos (facturas) a los que se aplicó.',
    ],
    fields: [
      { label: 'Fecha Inicio', required: 'yes', description: 'Primer día del rango.', note: 'No puede ser posterior a la fecha final.' },
      { label: 'Hasta', required: 'yes', description: 'Último día del rango.' },
      { label: 'Buscar', required: 'no', description: 'Filtra los pagos ya cargados por beneficiario, banco o número, mientras escribe.' },
    ],
    tips: [
      'Es una consulta: no modifica pagos ni facturas.',
      'La lista muestra fecha, beneficiario, valor, tipo, número y banco de cada pago.',
    ],
  },
  en: {
    title: 'Payments - AxP Banks',
    purpose: 'Lists the payments made from Banks (checks and transfers) in a date range and lets you see, for each one, which accounts payable invoices it was applied to.',
    steps: [
      'Choose Start Date and End Date.',
      'Press Update to bring the payments of the range.',
      'Type in Search to filter the list by beneficiary, bank or number.',
      'Press View on a payment row to show below the documents (invoices) it was applied to.',
    ],
    fields: [
      { label: 'Start Date', required: 'yes', description: 'First day of the range.', note: 'Cannot be after the end date.' },
      { label: 'End Date', required: 'yes', description: 'Last day of the range.' },
      { label: 'Search', required: 'no', description: 'Filters the already loaded payments by beneficiary, bank or number as you type.' },
    ],
    tips: [
      'It is a query: it does not modify payments or invoices.',
      'The list shows date, beneficiary, value, type, number and bank of each payment.',
    ],
  },
};
