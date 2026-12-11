// Ayuda de Contabilidad > Proceso > Libro Mayor. Reglas de ledgerRules.js y de LedgerService del back.
export default {
  es: {
    title: 'Libro Mayor',
    purpose: 'Muestra el movimiento de una cuenta contable (o de varias) en un rango de fechas, con saldo anterior, saldo corrido línea a línea y saldo actual. Puede exportarse a Excel.',
    steps: [
      'Elija si consulta una sola cuenta (Cuenta Actual) o varias (Varias Cuentas).',
      'Elija la Fecha Inicio y la fecha Hasta (por defecto, el mes en curso).',
      'Elija la Cuenta Contable, o las Cuentas Contables si son varias.',
      'Si lo desea, filtre por Dimensión y Centro de costo.',
      'Pulse Buscar. En una sola cuenta verá Saldo Anterior, el saldo corrido y Saldo Actual, por páginas de 50 líneas.',
      'Pulse Ver Partida para abrir la partida de una línea y Exportar XLS para bajar el reporte a Excel.',
    ],
    fields: [
      { label: 'Fecha Inicio', required: 'yes', description: 'Primer día del rango.', note: 'Fecha real y no posterior a Hasta.' },
      { label: 'Hasta', required: 'yes', description: 'Último día del rango (incluido).' },
      { label: 'Cuenta Contable', required: 'conditional', description: 'Cuenta a consultar en el modo Cuenta Actual.', note: 'Obligatoria en ese modo.' },
      { label: 'Cuentas Contables', required: 'conditional', description: 'Lista de cuentas en el modo Varias Cuentas.', note: 'Obligatoria en ese modo, de 1 a 50 cuentas; en varias cuentas no hay saldo corrido.' },
      { label: 'Dimensión (filtro)', required: 'no', description: 'Limita a líneas con un centro de la dimensión elegida; el saldo anterior también respeta el filtro.' },
      { label: 'Centro de costo (filtro)', required: 'no', description: 'Limita a un centro de costo; primero elija la dimensión.' },
    ],
    tips: [
      'El Saldo Anterior parte del último cierre contable, o del inicio si nunca se ha cerrado.',
      'La naturaleza (deudora o acreedora) depende del tipo de cuenta, y define el signo del saldo.',
      'Solo muestra información: no modifica partidas.',
    ],
  },
  en: {
    title: 'Ledger',
    purpose: 'Shows the movement of one ledger account (or several) in a date range, with opening balance, running balance line by line and closing balance. It can be exported to Excel.',
    steps: [
      'Choose whether you query one account (Current Account) or several (Multiple Accounts).',
      'Choose the Start Date and the End Date (the current month by default).',
      'Choose the Ledger Account, or the Ledger Accounts if several.',
      'If you wish, filter by Dimension and Cost center.',
      'Press Search. For one account you will see Opening Balance, the running balance and Closing Balance, in pages of 50 lines.',
      'Press View Entry to open the entry of a line and Export XLS to download the report to Excel.',
    ],
    fields: [
      { label: 'Start Date', required: 'yes', description: 'First day of the range.', note: 'Real date and not later than End Date.' },
      { label: 'End Date', required: 'yes', description: 'Last day of the range (included).' },
      { label: 'Ledger Account', required: 'conditional', description: 'Account to query in Current Account mode.', note: 'Required in that mode.' },
      { label: 'Ledger Accounts', required: 'conditional', description: 'List of accounts in Multiple Accounts mode.', note: 'Required in that mode, 1 to 50 accounts; multiple accounts have no running balance.' },
      { label: 'Dimension (filter)', required: 'no', description: 'Limits to lines with a center of the chosen dimension; the opening balance also respects the filter.' },
      { label: 'Cost center (filter)', required: 'no', description: 'Limits to one cost center; choose the dimension first.' },
    ],
    tips: [
      'The Opening Balance starts from the last accounting closing, or from the beginning if never closed.',
      'The nature (debit or credit) depends on the account type and defines the sign of the balance.',
      'It only shows information: it does not modify entries.',
    ],
  },
};
