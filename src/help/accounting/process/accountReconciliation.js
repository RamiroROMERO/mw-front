// Ayuda de Contabilidad > Proceso > Conciliación de Cuentas. Reglas de reconRules.js y del módulo accountReconciliation del back.
export default {
  es: {
    title: 'Conciliación de Cuentas',
    purpose: 'Compara el saldo del mayor de una cuenta de balance (Activo, Pasivo o Capital) contra su saldo de soporte (estado de cuenta, auxiliar o inventario) a una fecha de corte, explica la diferencia con partidas conciliatorias y deja la constancia de quién la preparó y quién la aprobó.',
    steps: [
      'Elija la Fecha de corte arriba; la lista muestra las conciliaciones de esa fecha.',
      'Pulse Nueva conciliación, elija la Cuenta y la Fecha de corte: el sistema muestra el Saldo del mayor.',
      'Escriba el Saldo de soporte y la Fuente del saldo de soporte.',
      'Si hay diferencia, agregue Partidas conciliatorias (fecha, referencia, descripción y monto) hasta que lo Sin explicar sea 0.',
      'Guarde y adjunte los archivos de soporte. Pulse Marcar como preparada.',
      'Otra persona con permiso revisa y pulsa Aprobar; el sistema vuelve a comprobar el saldo del mayor. Reabrir permite corregir.',
      'Use PDF o Excel para el reporte de todas las cuentas con movimiento a la fecha de corte.',
    ],
    fields: [
      { label: 'Cuenta', required: 'yes', description: 'Cuenta de movimiento de tipo Activo, Pasivo o Capital.', note: 'No cambia después de guardar.' },
      { label: 'Fecha de corte', required: 'yes', description: 'Fecha a la que se compara el saldo.', note: 'No puede ser futura. Se muestra con el formato de la empresa.' },
      { label: 'Saldo de soporte', required: 'yes', description: 'Saldo según el documento de respaldo.', note: 'Hasta 2 decimales.' },
      { label: 'Fuente del saldo de soporte', required: 'yes', description: 'De dónde sale el saldo de soporte.', note: 'De 3 a 150 caracteres.' },
      { label: 'Notas', required: 'no', description: 'Observaciones de la conciliación.', note: 'Hasta 500 caracteres.' },
      { label: 'Descripción', required: 'yes', description: 'Detalle de cada partida conciliatoria.', note: 'La fecha no puede ser posterior al corte y el monto no puede ser 0.' },
    ],
    tips: [
      'Una conciliación preparada o aprobada no se edita; hay que reabrirla.',
      'Quien la preparó no puede aprobarla.',
      'La antigüedad de las partidas se cuenta desde su fecha hasta la fecha de corte.',
    ],
  },
  en: {
    title: 'Account Reconciliation',
    purpose: 'Compares the ledger balance of a balance-sheet account (Asset, Liability or Equity) with its support balance (bank statement, subledger or inventory) at a cutoff date, explains the difference with reconciling items and records who prepared and who approved it.',
    steps: [
      'Choose the Cutoff date at the top; the list shows the reconciliations of that date.',
      'Press New reconciliation, choose the Account and the Cutoff date: the system shows the Ledger balance.',
      'Enter the Support balance and the Support balance source.',
      'If there is a difference, add Reconciling items (date, reference, description and amount) until the Unexplained amount is 0.',
      'Save and attach the support files. Press Mark as prepared.',
      'Another person with permission reviews and presses Approve; the system checks the ledger balance again. Reopen allows corrections.',
      'Use PDF or Excel for the report of all accounts with movement at the cutoff date.',
    ],
    fields: [
      { label: 'Account', required: 'yes', description: 'Posting account of type Asset, Liability or Equity.', note: 'It does not change after saving.' },
      { label: 'Cutoff date', required: 'yes', description: 'Date at which the balance is compared.', note: 'It cannot be in the future. Shown in the company date format.' },
      { label: 'Support balance', required: 'yes', description: 'Balance according to the supporting document.', note: 'Up to 2 decimals.' },
      { label: 'Support balance source', required: 'yes', description: 'Where the support balance comes from.', note: '3 to 150 characters.' },
      { label: 'Notes', required: 'no', description: 'Remarks about the reconciliation.', note: 'Up to 500 characters.' },
      { label: 'Description', required: 'yes', description: 'Detail of each reconciling item.', note: 'The date cannot be after the cutoff and the amount cannot be 0.' },
    ],
    tips: [
      'A prepared or approved reconciliation cannot be edited; reopen it first.',
      'The person who prepared it cannot approve it.',
      'Item aging is counted from its date to the cutoff date.',
    ],
  },
};
