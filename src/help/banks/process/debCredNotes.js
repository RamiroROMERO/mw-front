// Ayuda de Bancos > Proceso > Notas de Débito/Crédito. Reglas de DebitCreditNoteDTO / DebitCreditNoteService (mw-back).
export default {
  es: {
    title: 'Notas de Débito/Crédito',
    purpose: 'Registra las notas que el banco aplica a la cuenta de la empresa (comisiones, intereses, cargos o abonos). Al contabilizar se genera la partida contable y el movimiento del libro de bancos.',
    steps: [
      'Elija el Documento: su tipo decide si es nota de crédito (el dinero entra al banco) o de débito (el dinero sale del banco).',
      'Elija el Banco y la Fecha; escriba el Motivo, la Referencia y el Valor en Lps.',
      'Elija la Cuenta Contable contra la que se registra la nota.',
      'Pulse Guardar y luego Aplicar Contabilidad para generar la partida y el auxiliar bancario.',
      'Use Imprimir para ver el documento, Buscar para abrir uno anterior y Eliminar para borrarlo (pide confirmación).',
    ],
    fields: [
      { label: 'Documento', required: 'yes', description: 'Documento de nota bancaria; su tipo define si el banco se debita o se acredita.' },
      { label: 'No. Documento', required: 'no', description: 'Correlativo del documento; lo asigna el sistema.' },
      { label: 'Banco', required: 'yes', description: 'Cuenta bancaria a la que se aplica la nota.' },
      { label: 'No. Cuenta', required: 'no', description: 'Número de la cuenta; se llena al elegir el Banco.' },
      { label: 'Motivo', required: 'no', description: 'Razón o descripción de la nota.' },
      { label: 'Referencia', required: 'no', description: 'Referencia de la nota en el estado de cuenta del banco.' },
      { label: 'Cuenta Contable', required: 'yes', description: 'Cuenta contable contra la que se registra la nota.', note: 'Una cuenta bloqueada no se puede usar.' },
      { label: 'Fecha', required: 'yes', description: 'Fecha de la nota.', note: 'Debe estar en un período de Bancos abierto.' },
      { label: 'Valor en Lps', required: 'yes', description: 'Monto de la nota.', note: 'Debe ser mayor que cero.' },
      { label: 'Tipo de Cambio', required: 'yes', description: 'Tasa de cambio de la fecha del documento.', note: 'Debe ser mayor que cero (use 1 para lempiras).' },
    ],
    tips: [
      'Debe guardar la nota antes de aplicar contabilidad o imprimir.',
      'Editar una nota ya contabilizada exige el permiso para modificar documentos contabilizados (99.20.006); la partida y el libro se regeneran en la misma operación.',
      'Con el período de Bancos cerrado no se puede crear, editar ni eliminar, salvo con el permiso de operar fuera de cierre (99.20.008).',
    ],
  },
  en: {
    title: 'Debit/Credit Notes',
    purpose: 'Records the notes the bank applies to the company account (fees, interest, charges or credits). Posting to accounting generates the journal entry and the bank book movement.',
    steps: [
      'Choose the Document: its type decides whether it is a credit note (money enters the bank) or a debit note (money leaves the bank).',
      'Choose the Bank and the Date; enter the Reason, the Reference and the Value in Lps.',
      'Choose the Contra Account the note is recorded against.',
      'Press Save and then Apply Accounting to generate the entry and the bank auxiliary.',
      'Use Print to view the document, Search to open a previous one and Delete to remove it (asks for confirmation).',
    ],
    fields: [
      { label: 'Document', required: 'yes', description: 'Bank note document; its type defines whether the bank is debited or credited.' },
      { label: 'Document No.', required: 'no', description: 'Document correlative; assigned by the system.' },
      { label: 'Bank', required: 'yes', description: 'Bank account the note applies to.' },
      { label: 'No. Account', required: 'no', description: 'Account number; filled in when choosing the Bank.' },
      { label: 'Reason', required: 'no', description: 'Reason or description of the note.' },
      { label: 'Reference', required: 'no', description: 'Reference of the note on the bank statement.' },
      { label: 'Contra Account', required: 'yes', description: 'Ledger account the note is recorded against.', note: 'A blocked account cannot be used.' },
      { label: 'Date', required: 'yes', description: 'Date of the note.', note: 'Must fall in an open Banks period.' },
      { label: 'Value in Lps', required: 'yes', description: 'Amount of the note.', note: 'Must be greater than zero.' },
      { label: 'Exchange Rate', required: 'yes', description: 'Exchange rate for the document date.', note: 'Must be greater than zero (use 1 for lempiras).' },
    ],
    tips: [
      'You must save the note before applying accounting or printing.',
      'Editing an already posted note requires the permission to modify posted documents (99.20.006); the entry and book are regenerated in the same operation.',
      'With the Banks period closed you cannot create, edit or delete, except with the permission to operate outside the closing (99.20.008).',
    ],
  },
};
