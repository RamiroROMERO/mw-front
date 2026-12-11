// Ayuda de Contabilidad > Ajustes > Estructura de Estado de Resultado. Reglas de incomeStatementRules.js y del back (incomeStatementStructure).
export default {
  es: {
    title: 'Estructura de Estado de Resultado',
    purpose: 'Define qué cuentas contables suma cada grupo del Estado de Resultado (Ingresos, Costo de Ventas, Gastos Generales, etc.). Los reportes de Estado de Resultado y los Cierres Contables leen esta estructura.',
    steps: [
      'En el grupo que corresponda pulse Agregar Cuentas.',
      'Elija las cuentas y pulse Agregar. Las que ya estén en la estructura o dentro de otra cuenta configurada se omiten con un aviso.',
      'Para quitar una cuenta de un grupo pulse Eliminar en su fila.',
      'Pulse Guardar para aplicar la estructura completa.',
    ],
    fields: [
      { label: 'Cuenta', required: 'yes', description: 'Número de la cuenta contable incluida en el grupo.', note: 'Debe existir y estar activa. Se puede elegir una cuenta de cualquier nivel; el sistema suma también sus cuentas hijas.' },
      { label: 'Descripción', required: 'no', description: 'Nombre de la cuenta; se toma automáticamente del catálogo de cuentas.' },
    ],
    tips: [
      'La estructura no puede quedar vacía: agregue al menos una cuenta.',
      'Una cuenta no puede repetirse en un grupo, estar en dos grupos ni estar dentro de otra cuenta configurada, porque se sumaría dos veces.',
      'El grupo Descuentos y Rebajas no se incluye en la Utilidad Neta de Cierres Contables.',
      'Necesita el permiso de la pantalla para guardar.',
    ],
  },
  en: {
    title: 'Income Statement Structure',
    purpose: 'Defines which ledger accounts each group of the Income Statement adds up (Income, Cost of Sales, General Expenses, etc.). The Income Statement reports and the Accounting Closures read this structure.',
    steps: [
      'In the corresponding group press Add Accounts.',
      'Choose the accounts and press Add. Accounts already in the structure or inside another configured account are skipped with a notice.',
      'To remove an account from a group press Delete on its row.',
      'Press Save to apply the whole structure.',
    ],
    fields: [
      { label: 'Account', required: 'yes', description: 'Number of the ledger account included in the group.', note: 'It must exist and be active. An account of any level can be chosen; the system also adds up its child accounts.' },
      { label: 'Description', required: 'no', description: 'Account name; taken automatically from the chart of accounts.' },
    ],
    tips: [
      'The structure cannot be left empty: add at least one account.',
      'An account cannot be repeated in a group, be in two groups or be inside another configured account, because it would be counted twice.',
      'The Discounts and Rebates group is not included in the Net Income of Accounting Closures.',
      'You need the screen permission to save.',
    ],
  },
};
