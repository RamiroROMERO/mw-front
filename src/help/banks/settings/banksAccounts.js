// Ayuda de Bancos > Ajustes > Cuentas Bancarias. Reglas de BankAccountDTO / BankAccountService (mw-back) y bankAccountRules.js.
export default {
  es: {
    title: 'Cuentas Bancarias',
    purpose: 'Es el catálogo de las cuentas de banco de la empresa. Cada cuenta se enlaza con su cuenta contable y con las cuentas donde se registran los faltantes y sobrantes, y es la que se elige en cheques, transferencias, depósitos y conciliaciones.',
    steps: [
      'Escriba el código, el número de cuenta bancaria y la descripción.',
      'Indique el correlativo de cheques, la moneda y el formato de cheque que usará la cuenta.',
      'Elija la cuenta contable del banco y las cuentas de faltantes y sobrantes.',
      'Pulse Guardar. La cuenta aparece en la tabla de la derecha.',
      'Para cambiar una cuenta, pulse Editar en su fila, modifique y guarde de nuevo. Pulse Nuevo para empezar otra.',
      'Para dejar de usar una cuenta sin eliminarla, desmarque Activo.',
    ],
    fields: [
      { label: 'Code', required: 'yes', description: 'Código corto con el que se identifica la cuenta.', note: 'Máximo 5 caracteres. Debe ser único entre las cuentas no eliminadas (sin distinguir mayúsculas). No se puede cambiar si la cuenta ya tiene documentos.' },
      { label: 'Cuenta Bancaria', required: 'yes', description: 'Número de la cuenta en el banco.', note: 'Máximo 50 caracteres.' },
      { label: 'Descripcion', required: 'yes', description: 'Nombre de la cuenta tal como se mostrará en las pantallas.', note: 'Máximo 120 caracteres.' },
      { label: 'Correlativo de Cheques', required: 'no', description: 'Número del último cheque emitido; el siguiente cheque lleva el número que sigue.' },
      { label: 'Moneda', required: 'no', description: 'Moneda de la cuenta (por ejemplo Lempiras o Dólares).', note: 'En transferencias, las cuentas en moneda extranjera no se validan contra el crédito al banco.' },
      { label: 'Formato de Cheque', required: 'no', description: 'Formato de impresión que se usará para los cheques de esta cuenta.' },
      { label: 'Cta. Contable', required: 'yes', description: 'Cuenta contable del banco; es la que se acredita al emitir cheques o transferencias y se debita en los depósitos.' },
      { label: 'Cta. Sobrantes', required: 'yes', description: 'Cuenta contable para registrar los sobrantes.' },
      { label: 'Cta. Faltantes', required: 'yes', description: 'Cuenta contable para registrar los faltantes.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado la cuenta sigue existiendo pero ya no se ofrece al registrar documentos.' },
    ],
    tips: [
      'Una cuenta con documentos (cheques, depósitos, conciliaciones, etc.) no se puede eliminar ni cambiar de código; desactívela con Activo.',
      'Al eliminar una cuenta sin uso, desaparece de los listados pero su código puede reutilizarse.',
    ],
  },
  en: {
    title: 'Bank Accounts',
    purpose: 'Catalog of the company bank accounts. Each account is linked to its ledger account and to the accounts used for shortages and surpluses, and is the one chosen in checks, transfers, deposits and reconciliations.',
    steps: [
      'Enter the code, the bank account number and the description.',
      'Enter the check correlative, the currency and the check format the account will use.',
      'Choose the ledger account of the bank and the shortage and surplus accounts.',
      'Press Save. The account shows in the table on the right.',
      'To change an account, press Edit on its row, modify and save again. Press New to start another.',
      'To stop using an account without deleting it, uncheck Active.',
    ],
    fields: [
      { label: 'Code', required: 'yes', description: 'Short code that identifies the account.', note: 'Maximum 5 characters. Must be unique among non-deleted accounts (case-insensitive). Cannot be changed if the account already has documents.' },
      { label: 'Bank Account', required: 'yes', description: 'Account number at the bank.', note: 'Maximum 50 characters.' },
      { label: 'Description', required: 'yes', description: 'Name of the account as it will be shown on the screens.', note: 'Maximum 120 characters.' },
      { label: 'Correlative of Checks', required: 'no', description: 'Number of the last check issued; the next check takes the following number.' },
      { label: 'Currency', required: 'no', description: 'Currency of the account (for example Lempiras or Dollars).', note: 'In transfers, foreign-currency accounts are not validated against the bank credit.' },
      { label: 'Check Format', required: 'no', description: 'Print format used for the checks of this account.' },
      { label: 'Acct. Accountant', required: 'yes', description: 'Ledger account of the bank; it is credited when issuing checks or transfers and debited on deposits.' },
      { label: 'Acct. Shortage', required: 'yes', description: 'Ledger account used to record surpluses.' },
      { label: 'Acct. Missing', required: 'yes', description: 'Ledger account used to record shortages.' },
      { label: 'Active', required: 'no', description: 'When unchecked the account still exists but is no longer offered when registering documents.' },
    ],
    tips: [
      'An account with documents (checks, deposits, reconciliations, etc.) cannot be deleted or have its code changed; deactivate it with Active.',
      'Deleting an account with no use removes it from lists, but its code can be reused.',
    ],
  },
};
