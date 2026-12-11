// Ayuda de Contabilidad > Reportes > Histórico de Pagos de Clientes. Reglas de cxcReportsRules.js (validateHistoryFilter) y de cxcReports del back.
export default {
  es: {
    title: 'Histórico de Pagos de Clientes',
    purpose: 'Muestra, por documento, todos los pagos que se han aplicado a las facturas de uno o varios clientes: fecha, tipo y número de documento de pago, banco, depósito, valor pagado y saldo restante.',
    steps: [
      'Elija un Cliente o escriba un rango de fechas de factura (Facturas desde y Facturas hasta); necesita al menos uno de los dos.',
      'Pulse Buscar para ver las facturas con sus pagos y los totales (Total Documentos y Total Pagos Aplicados).',
      'Pulse Exportar XLS para bajar el reporte a Excel.',
    ],
    fields: [
      { label: 'Cliente', required: 'conditional', description: 'Cliente cuyos pagos se consultan.', note: 'Obligatorio si no indica un rango de fechas de factura.' },
      { label: 'Facturas desde', required: 'conditional', description: 'Fecha inicial de emisión de las facturas.', note: 'Obligatorio si no elige un cliente; si indica una de las dos fechas debe indicar la otra.' },
      { label: 'Facturas hasta', required: 'conditional', description: 'Fecha final de emisión de las facturas.', note: 'Debe ser una fecha real y no anterior a la inicial.' },
    ],
    tips: [
      'El filtro es por la fecha de la factura, no por la fecha del pago.',
      'El reporte tiene un tope de 20,000 filas; si se excede, acote el rango.',
      'Solo muestra información. Para ver el rastro de una sola factura use Rastreo de Cuentas por Cobrar.',
    ],
  },
  en: {
    title: 'Customer Payment History',
    purpose: 'Shows, per document, all payments applied to the invoices of one or several customers: date, type and number of the payment document, bank, deposit, amount paid and remaining balance.',
    steps: [
      'Choose a Customer or type an invoice date range (Invoices from and Invoices to); you need at least one of the two.',
      'Press Search to see the invoices with their payments and the totals (Total Documents and Total Applied Payments).',
      'Press Export XLS to download the report to Excel.',
    ],
    fields: [
      { label: 'Customer', required: 'conditional', description: 'Customer whose payments are queried.', note: 'Required if you do not enter an invoice date range.' },
      { label: 'Invoices from', required: 'conditional', description: 'Start date of invoice issue.', note: 'Required if you do not choose a customer; if you enter one of the two dates you must enter the other.' },
      { label: 'Invoices to', required: 'conditional', description: 'End date of invoice issue.', note: 'Must be a real date and not earlier than the start date.' },
    ],
    tips: [
      'The filter is by invoice date, not payment date.',
      'The report has a cap of 20,000 rows; if exceeded, narrow the range.',
      'It only shows information. To see the trace of a single invoice use Accounts Receivable Trace.',
    ],
  },
};
