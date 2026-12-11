// Ayuda de Bancos > Reportes > Libro de Bancos. Reglas de useBanksBook.js, bookRecordRules.js y modules/banks/bankBook (mw-back).
export default {
  es: {
    title: 'Libro de Bancos',
    purpose: 'Muestra todos los movimientos de una cuenta bancaria en un rango de fechas, con saldo inicial, débitos, créditos y saldo final. Permite imprimir el libro (completo o por documento), exportarlo a Excel y corregir ciertos datos de un movimiento.',
    steps: [
      'Elija el Banco y el rango de fechas (Fecha Inicio y Hasta).',
      'Pulse Actualizar para ver los movimientos, con Saldo Inicial y Saldo Final.',
      'Pulse Imprimir para ver el libro en PDF, Imprimir por documento para limitarlo a un tipo de documento, o Exportar XLS para bajarlo a Excel.',
      'Para corregir un movimiento pulse Editar en su fila, cambie los campos permitidos y guarde.',
      'Para quitar un movimiento suelto pulse Eliminar y confirme.',
    ],
    fields: [
      { label: 'Banco', required: 'yes', description: 'Cuenta bancaria cuyo libro desea ver.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primer día del rango.', note: 'No puede ser posterior a la fecha final.' },
      { label: 'Hasta', required: 'yes', description: 'Último día del rango.' },
      { label: 'Documento', required: 'no', description: 'En Imprimir por documento: tipo de documento que se imprime; "Todos los documentos" imprime todo.' },
      { label: 'Descripción', required: 'yes', description: 'Al editar un movimiento: texto descriptivo.', note: 'No puede quedar vacía.' },
      { label: 'Referencia', required: 'no', description: 'Al editar un movimiento: referencia del movimiento.' },
      { label: 'Fecha de anulación', required: 'no', description: 'Al editar un movimiento: fecha en que se anuló el documento, si aplica.' },
      { label: 'Tipo de cambio', required: 'conditional', description: 'Al editar un movimiento suelto: tasa de cambio.', note: 'Debe ser mayor que cero. Solo se puede cambiar en un movimiento sin partida y sin conciliar.' },
    ],
    tips: [
      'Un movimiento que pertenece a un documento con partida solo permite cambiar descripción, referencia y fecha de anulación; los montos se corrigen en la pantalla del documento. Editarlo exige el permiso para modificar documentos contabilizados (99.20.006).',
      'Un movimiento ya conciliado no permite cambiar sus montos ni eliminarse.',
      'Solo se pueden eliminar movimientos sueltos (sin partida, sin conciliar y que no sean parte de una anulación), y se necesita además el permiso de anular documentos bancarios (99.05.002).',
      'Con el período de Bancos cerrado no se puede editar ni eliminar, salvo con el permiso de operar fuera de cierre (99.20.008).',
    ],
  },
  en: {
    title: 'Banks Book',
    purpose: 'Shows all the movements of a bank account in a date range, with opening balance, debits, credits and closing balance. It lets you print the book (complete or by document), export it to Excel and correct some data of a movement.',
    steps: [
      'Choose the Bank and the date range (Start Date and End Date).',
      'Press Update to see the movements, with Opening Balance and Closing Balance.',
      'Press Print to see the book as PDF, Print by document to limit it to a document type, or Export XLS to download it to Excel.',
      'To correct a movement press Edit on its row, change the allowed fields and save.',
      'To remove a loose movement press Delete and confirm.',
    ],
    fields: [
      { label: 'Bank', required: 'yes', description: 'Bank account whose book you want to see.' },
      { label: 'Start Date', required: 'yes', description: 'First day of the range.', note: 'Cannot be after the end date.' },
      { label: 'End Date', required: 'yes', description: 'Last day of the range.' },
      { label: 'Document', required: 'no', description: 'In Print by document: document type to print; "All documents" prints everything.' },
      { label: 'Description', required: 'yes', description: 'When editing a movement: descriptive text.', note: 'Cannot be empty.' },
      { label: 'Reference', required: 'no', description: 'When editing a movement: reference of the movement.' },
      { label: 'Void date', required: 'no', description: 'When editing a movement: date the document was voided, if applicable.' },
      { label: 'Exchange rate', required: 'conditional', description: 'When editing a loose movement: exchange rate.', note: 'Must be greater than zero. It can only be changed on a movement with no accounting entry and not reconciled.' },
    ],
    tips: [
      'A movement belonging to a document with an accounting entry only lets you change description, reference and void date; amounts are corrected on the document screen. Editing it requires the permission to modify posted documents (99.20.006).',
      'An already reconciled movement does not allow changing its amounts or being deleted.',
      'Only loose movements (no entry, not reconciled and not part of a void) can be deleted, and the permission to void bank documents (99.05.002) is also needed.',
      'With the Banks period closed you cannot edit or delete, except with the permission to operate outside the closing (99.20.008).',
    ],
  },
};
