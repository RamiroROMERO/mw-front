// Ayuda de Contabilidad > Proceso > Cuentas por Pagar. Reglas de accountsToPayRules.js y de AccountsPayable* del back.
export default {
  es: {
    title: 'Cuentas por Pagar',
    purpose: 'Muestra lo que la empresa debe a cada proveedor a una fecha de corte, con su antigüedad. Permite ver el detalle de facturas, los adelantos disponibles, dejar comentarios y sacar reportes.',
    steps: [
      'Elija la Fecha de corte y pulse Actualizar para ver el resumen por proveedor.',
      'Pulse Ver Detalle en un proveedor para ver sus facturas con valor, abono, notas, saldo, acumulado y estado, y sus Adelantos Disponibles.',
      'En el detalle puede escribir un comentario de la factura o el Comentario del proveedor y pulsar Guardar; también ve los datos de contacto del proveedor.',
      'Pulse Reportes para elegir el tipo (Detallado, Hasta la Fecha o Saldos Vencidos), con su Fecha de Corte cuando aplique.',
      'Use Imprimir (PDF) o Exportar XLS para sacar el resumen.',
    ],
    fields: [
      { label: 'Fecha', required: 'yes', description: 'Fecha de corte del saldo; los pagos y notas posteriores no se descuentan.', note: 'Debe ser una fecha real.' },
      { label: 'Tipo de Reporte', required: 'yes', description: 'En Reportes: Detallado, Hasta la Fecha o Saldos Vencidos.' },
      { label: 'Fecha de Corte', required: 'conditional', description: 'Fecha del reporte elegido.', note: 'Obligatoria en Hasta la Fecha y Saldos Vencidos; el reporte Detallado no usa fecha.' },
      { label: 'Comentario del proveedor', required: 'no', description: 'Nota general del proveedor, visible para quien consulte la cuenta.', note: 'Máximo 2000 caracteres (1000 en el comentario de una factura).' },
    ],
    tips: [
      'El saldo es histórico: otra fecha de corte muestra lo que se debía ese día.',
      'Solo una cuenta por pagar sin pagos, notas ni recibos se puede eliminar, y exige un permiso especial de administración.',
      'Guardar comentarios requiere el permiso de la pantalla con editar habilitado.',
    ],
  },
  en: {
    title: 'Accounts Payable',
    purpose: 'Shows what the company owes each supplier at a cutoff date, with its aging. It lets you see invoice detail and available advances, leave comments and produce reports.',
    steps: [
      'Choose the cutoff Date and press Update to see the summary by supplier.',
      'Press View Detail on a supplier to see its invoices with value, payments, notes, balance, accumulated and status, and its Available Advances.',
      'In the detail you can write an invoice comment or the Provider comment and press Save; you also see the supplier contact data.',
      'Press Reports to choose the type (Detailed, As of Date or Overdue Balances), with its Cutoff Date when applicable.',
      'Use Print (PDF) or Export XLS to produce the summary.',
    ],
    fields: [
      { label: 'Date', required: 'yes', description: 'Cutoff date of the balance; later payments and notes are not deducted.', note: 'It must be a real date.' },
      { label: 'Report Type', required: 'yes', description: 'In Reports: Detailed, As of Date or Overdue Balances.' },
      { label: 'Cutoff Date', required: 'conditional', description: 'Date of the chosen report.', note: 'Required for As of Date and Overdue Balances; the Detailed report does not use a date.' },
      { label: 'Provider comment', required: 'no', description: 'General note about the supplier, visible to whoever consults the account.', note: 'Maximum 2000 characters (1000 for an invoice comment).' },
    ],
    tips: [
      'The balance is historical: another cutoff date shows what was owed that day.',
      'Only an account payable with no payments, notes or receipts can be deleted, and it requires a special administration permission.',
      'Saving comments requires the screen permission with edit enabled.',
    ],
  },
};
