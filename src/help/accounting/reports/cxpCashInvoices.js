// Ayuda de Contabilidad > Reportes > Detalle Facturas de Contado. Reglas del back (cxpReports) y de useCxPCashInvoices.
export default {
  es: {
    title: 'Detalle Facturas de Contado',
    purpose: 'Lista las facturas de proveedores registradas como de contado que todavía tienen saldo, con su antigüedad. Permite cambiar una de ellas a crédito cuando en realidad se va a pagar después.',
    steps: [
      'Al abrir la pantalla se carga la lista automáticamente, con el Saldo Total.',
      'Revise el estado de cada factura (Sin Vencimiento, Días Vencida o Días Para Vencer).',
      'Para pasar una factura a crédito pulse Cambiar a Crédito en su fila y confirme.',
      'Pulse Exportar XLS para bajar el listado a Excel.',
    ],
    fields: [
      { label: 'Saldo Total', required: 'no', description: 'Suma de los saldos de las facturas de contado listadas; es solo de lectura.' },
    ],
    tips: [
      'Cambiar a Crédito pide confirmación y exige un permiso especial; solo afecta a documentos que siguen siendo de contado.',
      'No tiene filtros: siempre muestra el estado actual.',
    ],
  },
  en: {
    title: 'Cash Invoices Detail',
    purpose: 'Lists supplier invoices recorded as cash that still have a balance, with their aging. It lets you change one of them to credit when it will actually be paid later.',
    steps: [
      'When the screen opens the list is loaded automatically, with the Total Balance.',
      'Review each invoice status (No Due Date, Days Overdue or Days to Due).',
      'To change an invoice to credit press Change to Credit on its row and confirm.',
      'Press Export XLS to download the list to Excel.',
    ],
    fields: [
      { label: 'Total Balance', required: 'no', description: 'Sum of the balances of the cash invoices listed; read-only.' },
    ],
    tips: [
      'Change to Credit asks for confirmation and requires a special permission; it only affects documents that are still cash.',
      'It has no filters: it always shows the current state.',
    ],
  },
};
