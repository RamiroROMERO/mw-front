// Ayuda de Bancos > Reportes > Conciliación Bancaria. Reglas de useBankConciliation.js y BankConciliationService (mw-back).
export default {
  es: {
    title: 'Conciliación Bancaria',
    purpose: 'Compara el libro de bancos de una cuenta con el estado de cuenta del banco en un período, marcando qué documentos ya aparecen en el banco y cuáles en los libros. Calcula los saldos ajustados y la diferencia final, y permite imprimir el resultado.',
    steps: [
      'Pulse Nuevo, elija el Período y el Banco y la Fecha; se crea la conciliación sobre un período abierto.',
      'Escriba el Saldo según Banco y el Saldo según Libros.',
      'Pulse Cargar Documentos para traer los movimientos de la cuenta en el período.',
      'Marque Concilia Banco y Concilia Libro en cada documento. Si importó el estado de cuenta del banco, Marcar con estado de cuenta marca en el banco lo que ya cruzó.',
      'Revise los totales (Cheques, Depósitos, Notas, Transferencias, Saldo Banco Ajustado, Saldo Libro Ajustado y Diferencia Final); lo ideal es que la diferencia final sea cero.',
      'Pulse Guardar. Use Buscar para abrir una conciliación anterior e Imprimir para obtener el Resumido, el Detallado o el Excel.',
    ],
    fields: [
      { label: 'Período', required: 'yes', description: 'Período de conciliación sobre el que se trabaja (al crear una nueva).', note: 'Solo se listan períodos abiertos (ver Calendarización). Un período cerrado no admite crear ni guardar.' },
      { label: 'Banco', required: 'yes', description: 'Cuenta bancaria que se concilia (al crear una nueva).' },
      { label: 'Fecha', required: 'no', description: 'Fecha de elaboración de la conciliación.' },
      { label: 'Rango del Período', required: 'no', description: 'Fechas de inicio y fin del período; solo lectura.' },
      { label: 'Saldo según Banco', required: 'yes', description: 'Saldo final que indica el estado de cuenta del banco al cierre del período.' },
      { label: 'Saldo según Libros', required: 'yes', description: 'Saldo final de la cuenta según el libro de bancos al cierre del período.' },
      { label: 'Concilia Banco', required: 'no', description: 'Casilla de cada documento: indica que ya aparece en el estado de cuenta del banco.' },
      { label: 'Concilia Libro', required: 'no', description: 'Casilla de cada documento: indica que ya está registrado en los libros.' },
    ],
    tips: [
      'Los totales se calculan en el servidor a partir de lo que usted marca en pantalla y los saldos que escribe; al imprimir se usa lo que está en pantalla, aunque no se haya guardado.',
      'Cargar Documentos omite filas en cero, originales anulados antes del cierre y reversos duplicados.',
      'Las notas del banco, depósitos y cheques deben estar registrados en Bancos antes de conciliar; la conciliación trabaja solo con el libro de bancos.',
      'Imprimir ofrece Resumido, Detallado y Excel (con ambas hojas).',
    ],
  },
  en: {
    title: 'Bank Conciliation',
    purpose: 'Compares the bank book of an account with the bank statement for a period, marking which documents already appear at the bank and which in the books. It calculates the adjusted balances and the final difference, and lets you print the result.',
    steps: [
      'Press New, choose the Period, the Bank and the Date; the reconciliation is created on an open period.',
      'Enter the Bank Balance and the Book Balance.',
      'Press Load Documents to bring the account movements for the period.',
      'Check Reconciled Bank and Reconciled Book on each document. If you imported the bank statement, Mark from bank statement marks at the bank what already matched.',
      'Review the totals (Checks, Deposits, Notes, Transfers, Adjusted Bank Balance, Adjusted Book Balance and Final Difference); ideally the final difference is zero.',
      'Press Save. Use Search to open a previous reconciliation and Print to get the Summary, the Detailed or the Excel.',
    ],
    fields: [
      { label: 'Period', required: 'yes', description: 'Reconciliation period you work on (when creating a new one).', note: 'Only open periods are listed (see Scheduling). A closed period does not allow creating or saving.' },
      { label: 'Bank', required: 'yes', description: 'Bank account being reconciled (when creating a new one).' },
      { label: 'Date', required: 'no', description: 'Date the reconciliation was prepared.' },
      { label: 'Period Range', required: 'no', description: 'Start and end dates of the period; read-only.' },
      { label: 'Bank Balance', required: 'yes', description: 'Final balance shown by the bank statement at the period end.' },
      { label: 'Book Balance', required: 'yes', description: 'Final balance of the account according to the bank book at the period end.' },
      { label: 'Reconciled Bank', required: 'no', description: 'Checkbox of each document: indicates it already appears on the bank statement.' },
      { label: 'Reconciled Book', required: 'no', description: 'Checkbox of each document: indicates it is already recorded in the books.' },
    ],
    tips: [
      'The totals are calculated on the server from what you mark on screen and the balances you enter; printing uses what is on screen, even if it has not been saved.',
      'Load Documents omits zero rows, originals voided before the closing and duplicate reversals.',
      'Bank notes, deposits and checks must be recorded in Banks before reconciling; the reconciliation only works with the bank book.',
      'Print offers Summary, Detailed and Excel (with both sheets).',
    ],
  },
};
