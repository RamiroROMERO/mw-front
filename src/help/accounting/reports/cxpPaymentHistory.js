// Ayuda de Contabilidad > Reportes > Histórico de Pagos a Proveedores. Reglas de cxpReportsRules.js (validateHistoryFilter) y de cxpReports del back.
export default {
  es: {
    title: 'Histórico de Pagos a Proveedores',
    purpose: 'Muestra, factura por factura, todos los pagos aplicados a las cuentas por pagar de uno o varios proveedores (cheques, transferencias, anticipos, notas y más), con el saldo corrido de cada factura.',
    steps: [
      'Elija un Proveedor o un rango de fechas de factura (Fecha Inicio y Hasta); necesita al menos uno de los dos.',
      'Pulse Buscar para ver las facturas con sus pagos y los totales.',
      'Pulse Exportar XLS para bajarlo a Excel.',
    ],
    fields: [
      { label: 'Proveedor', required: 'conditional', description: 'Proveedor cuyos pagos se consultan.', note: 'Obligatorio si no indica un rango de fechas de factura.' },
      { label: 'Fecha Inicio', required: 'conditional', description: 'Fecha inicial de emisión de las facturas.', note: 'Obligatoria si no elige un proveedor; si indica una de las dos fechas debe indicar la otra.' },
      { label: 'Hasta', required: 'conditional', description: 'Fecha final de emisión de las facturas.', note: 'Fecha real y no anterior a la inicial.' },
    ],
    tips: [
      'El filtro es por la fecha de la factura, no por la del pago, para que los pagos de cada factura salgan completos.',
      'Tiene un tope de 20,000 filas; si se excede, acote el rango.',
      'Solo muestra información.',
    ],
  },
  en: {
    title: 'Provider Payment History',
    purpose: 'Shows, invoice by invoice, all payments applied to the accounts payable of one or several providers (checks, transfers, advances, notes and more), with the running balance of each invoice.',
    steps: [
      'Choose a Provider or an invoice date range (Start Date and To); you need at least one of the two.',
      'Press Search to see the invoices with their payments and totals.',
      'Press Export XLS to download it to Excel.',
    ],
    fields: [
      { label: 'Provider', required: 'conditional', description: 'Provider whose payments are queried.', note: 'Required if you do not enter an invoice date range.' },
      { label: 'Start Date', required: 'conditional', description: 'Start date of invoice issue.', note: 'Required if you do not choose a provider; if you enter one of the two dates you must enter the other.' },
      { label: 'To', required: 'conditional', description: 'End date of invoice issue.', note: 'Real date and not earlier than the start date.' },
    ],
    tips: [
      'The filter is by invoice date, not payment date, so the payments of each invoice come out complete.',
      'It has a cap of 20,000 rows; if exceeded, narrow the range.',
      'It only shows information.',
    ],
  },
};
