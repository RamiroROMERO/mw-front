// Ayuda de Contabilidad > Ajustes > Conceptos de Transacción. Pantalla de catálogo simple (nombre, cuenta y estado).
export default {
  es: {
    title: 'Conceptos de Transacción',
    purpose: 'Es el catálogo de conceptos que se usan al armar partidas contables (por ejemplo "Pago de energía"). Cada concepto lleva asociada una cuenta contable que se propone al elegirlo.',
    steps: [
      'Escriba el nombre del concepto y elija la cuenta contable.',
      'Pulse Guardar. El concepto aparece en la Tabla de Conceptos de Transaccion.',
      'Para cambiar uno, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Para eliminarlo, pulse el basurero de su fila y confirme.',
      'Pulse Nuevo para limpiar el formulario.',
    ],
    fields: [
      { label: 'Concepto', required: 'yes', description: 'Nombre del concepto de transacción.' },
      { label: 'Cuenta Contable', required: 'yes', description: 'Cuenta contable asociada al concepto.', note: 'Se elige de la lista de cuentas contables del catálogo.' },
      { label: 'Activo', required: 'no', description: 'Si lo desmarca el concepto deja de ofrecerse al armar partidas.' },
    ],
    tips: [
      'Si un concepto ya no se debe usar, es más seguro desactivarlo con Activo que eliminarlo.',
    ],
  },
  en: {
    title: 'Transaction Concepts',
    purpose: 'Catalog of concepts used when building journal entries (for example "Electricity payment"). Each concept has an associated ledger account that is suggested when it is chosen.',
    steps: [
      'Enter the concept name and choose the ledger account.',
      'Press Save. The concept appears in the Transaction Concepts Table.',
      'To change one, press the pencil on its row, edit and save again.',
      'To delete it, press the trash can on its row and confirm.',
      'Press New to clear the form.',
    ],
    fields: [
      { label: 'Concept', required: 'yes', description: 'Name of the transaction concept.' },
      { label: 'Ledger Account', required: 'yes', description: 'Ledger account associated with the concept.', note: 'Chosen from the list of accounts in the chart.' },
      { label: 'Active', required: 'no', description: 'If unchecked the concept is no longer offered when building entries.' },
    ],
    tips: [
      'If a concept should no longer be used, deactivating it with Active is safer than deleting it.',
    ],
  },
};
