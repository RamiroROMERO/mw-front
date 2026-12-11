// Ayuda de Contabilidad > Proceso > Cuentas por Cobrar. Reglas de accountsReceivableRules.js y de AccountsReceivable* del back.
export default {
  es: {
    title: 'Cuentas por Cobrar',
    purpose: 'Muestra el saldo que cada cliente le debe a la empresa a una fecha de corte, con su antigüedad (corriente, 0-30, 31-60, 61-90, 91-120 y más de 120 días). Desde aquí puede ver el detalle de documentos de cada cliente, imprimir y exportar.',
    steps: [
      'Elija la Fecha de corte y, si lo desea, el Tipo de Cliente.',
      'Si la empresa factura en dólares, elija la Moneda (Lempiras o Dolares).',
      'Pulse Actualizar para ver el resumen por cliente; el Total suma los saldos mostrados.',
      'Pulse Ver Detalle en un cliente para ver sus documentos con valor, abono, notas de crédito y débito, saldo, acumulado y estado.',
      'Desde el detalle puede abrir la Vista 360 del cliente y revisar la Información para Cobro (dirección, vendedor, teléfonos y contacto de pago).',
      'Use Imprimir (PDF) o Exportar XLS para sacar el reporte.',
    ],
    fields: [
      { label: 'Fecha', required: 'yes', description: 'Fecha de corte del saldo. Los pagos y notas posteriores a esa fecha no se descuentan.', note: 'Debe ser una fecha real; si está vacía o es inválida la consulta no se hace.' },
      { label: 'Tipo de Cliente', required: 'no', description: 'Limita el reporte a un tipo de cliente. Sin elegir, se incluyen todos.' },
      { label: 'Moneda', required: 'conditional', description: 'Moneda del reporte.', note: 'Dólares solo está disponible si la empresa factura en ambas monedas.' },
    ],
    tips: [
      'El saldo es histórico: cambiar la fecha de corte muestra lo que se debía en esa fecha.',
      'Solo la cartera manual sin cobros, recibos ni notas se puede editar o eliminar desde el detalle; eliminar exige además un permiso especial de administración.',
      'Para crear o modificar cartera necesita el permiso de la pantalla.',
    ],
  },
  en: {
    title: 'Accounts Receivable',
    purpose: 'Shows the balance each customer owes the company at a cutoff date, with its aging (current, 0-30, 31-60, 61-90, 91-120 and over 120 days). From here you can see each customer detail, print and export.',
    steps: [
      'Choose the cutoff Date and, if you wish, the Customer Type.',
      'If the company invoices in dollars, choose the Currency (Lempiras or Dollar).',
      'Press Update to see the summary by customer; the Total adds the balances shown.',
      'Press View Detail on a customer to see its documents with value, payments, credit and debit notes, balance, accumulated and status.',
      'From the detail you can open the customer 360 View and check the Collection Information (address, seller, phones and payment contact).',
      'Use Print (PDF) or Export XLS to get the report.',
    ],
    fields: [
      { label: 'Date', required: 'yes', description: 'Cutoff date of the balance. Payments and notes after that date are not deducted.', note: 'It must be a real date; if empty or invalid the query is not run.' },
      { label: 'Customer Type', required: 'no', description: 'Limits the report to one customer type. If not chosen, all are included.' },
      { label: 'Currency', required: 'conditional', description: 'Report currency.', note: 'Dollars is only available if the company invoices in both currencies.' },
    ],
    tips: [
      'The balance is historical: changing the cutoff date shows what was owed on that date.',
      'Only manual receivables with no collections, receipts or notes can be edited or deleted from the detail; deleting also requires a special administration permission.',
      'You need the screen permission to create or change receivables.',
    ],
  },
};
