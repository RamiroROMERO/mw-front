// Ayuda de Bancos > Proceso > Retiro de Efectivo. Reglas de CashWithdrawalDTO / CashWithdrawalService (mw-back).
export default {
  es: {
    title: 'Retiro de Efectivo',
    purpose: 'Registra los retiros de dinero de una cuenta bancaria (por ejemplo para fondos de caja o gastos pagados en efectivo). Al contabilizar se genera la partida contable y el movimiento del libro de bancos.',
    steps: [
      'Elija el documento (Doc), el Banco y la Fecha.',
      'Escriba la Descripción, la Referencia y el Valor en Lps.',
      'Elija la Cuenta de Ingreso/Egreso a la que se carga el retiro.',
      'Pulse Guardar y luego Aplicar Contabilidad para generar la partida y el auxiliar bancario.',
      'Use Imprimir para ver el documento, Buscar para abrir uno anterior y Eliminar para anularlo (pide confirmación).',
    ],
    fields: [
      { label: 'Doc', required: 'yes', description: 'Documento de retiro que define la numeración.' },
      { label: 'Banco', required: 'yes', description: 'Cuenta bancaria de la que se retira el dinero.' },
      { label: 'No. Cuenta', required: 'no', description: 'Número de la cuenta; se llena al elegir el Banco.' },
      { label: 'Descripción', required: 'yes', description: 'Explicación del retiro.', note: 'Mínimo 5 caracteres.' },
      { label: 'Referencia', required: 'yes', description: 'Número de referencia del retiro.', note: 'Mínimo 5 caracteres.' },
      { label: 'Cuenta de Ingreso/Egreso', required: 'yes', description: 'Cuenta contable a la que se carga el retiro.', note: 'Debe existir en el catálogo y ser distinta de la cuenta contable del banco.' },
      { label: 'Fecha', required: 'yes', description: 'Fecha del retiro.', note: 'No puede ser futura y debe estar en un período de Bancos abierto.' },
      { label: 'Valor en Lps', required: 'yes', description: 'Monto retirado.', note: 'Debe ser mayor que cero.' },
      { label: 'Tipo de Cambio', required: 'no', description: 'Tasa de cambio, solo informativa; el retiro se registra en lempiras.' },
    ],
    tips: [
      'Debe guardar el retiro antes de aplicar contabilidad o imprimir.',
      'Editar un retiro ya contabilizado exige el permiso para modificar documentos contabilizados (99.20.006); la partida y el libro se regeneran en la misma operación.',
      'Con el período de Bancos cerrado no se puede crear, editar ni anular, salvo con el permiso de operar fuera de cierre (99.20.008).',
    ],
  },
  en: {
    title: 'Cash Withdrawal',
    purpose: 'Records money withdrawals from a bank account (for example for cash funds or expenses paid in cash). Posting to accounting generates the journal entry and the bank book movement.',
    steps: [
      'Choose the document (Doc), the Bank and the Date.',
      'Enter the Description, the Reference and the Value in Lps.',
      'Choose the Income/Expense Account the withdrawal is charged to.',
      'Press Save and then Apply Accounting to generate the entry and the bank auxiliary.',
      'Use Print to view the document, Search to open a previous one and Delete to void it (asks for confirmation).',
    ],
    fields: [
      { label: 'Doc', required: 'yes', description: 'Withdrawal document that defines the numbering.' },
      { label: 'Bank', required: 'yes', description: 'Bank account the money is withdrawn from.' },
      { label: 'No. Account', required: 'no', description: 'Account number; filled in when choosing the Bank.' },
      { label: 'Description', required: 'yes', description: 'Explanation of the withdrawal.', note: 'Minimum 5 characters.' },
      { label: 'Reference', required: 'yes', description: 'Reference number of the withdrawal.', note: 'Minimum 5 characters.' },
      { label: 'Income/Expense Account', required: 'yes', description: 'Ledger account the withdrawal is charged to.', note: 'Must exist in the catalog and differ from the bank ledger account.' },
      { label: 'Date', required: 'yes', description: 'Date of the withdrawal.', note: 'Cannot be in the future and must fall in an open Banks period.' },
      { label: 'Value in Lps', required: 'yes', description: 'Amount withdrawn.', note: 'Must be greater than zero.' },
      { label: 'Exchange Rate', required: 'no', description: 'Exchange rate, informational only; the withdrawal is recorded in lempiras.' },
    ],
    tips: [
      'You must save the withdrawal before applying accounting or printing.',
      'Editing an already posted withdrawal requires the permission to modify posted documents (99.20.006); the entry and book are regenerated in the same operation.',
      'With the Banks period closed you cannot create, edit or void, except with the permission to operate outside the closing (99.20.008).',
    ],
  },
};
