// Ayuda de Contabilidad > Reportes > Balanza de Comprobación. Reglas de trialBalanceRules.js y de TrialBalance del back.
export default {
  es: {
    title: 'Balanza de Comprobación',
    purpose: 'Lista cada cuenta con su saldo inicial, el Debe y el Haber del período y su saldo final, con controles de que el Debe sea igual al Haber y de que los saldos deudores sean iguales a los acreedores.',
    steps: [
      'Elija las fechas Desde y Hasta.',
      'Elija el Nivel de detalle de las cuentas.',
      'Pulse Buscar para ver la balanza en pantalla.',
      'Revise los controles de Debe contra Haber y de saldos deudores contra acreedores.',
      'Pulse Imprimir (PDF en el visor), Exportar XLS (Excel) o Anual Integrada para el Excel anual del año de Desde.',
    ],
    fields: [
      { label: 'Desde', required: 'yes', description: 'Fecha inicial del período.', note: 'Fecha real y no posterior a Hasta. En Anual Integrada solo se usa el año de esta fecha.' },
      { label: 'Hasta', required: 'yes', description: 'Fecha final del período (incluida).', note: 'Fecha real.' },
      { label: 'Nivel', required: 'yes', description: 'Nivel de cuenta hasta el que se muestra el detalle.', note: 'Los niveles disponibles salen del formato de cuentas de la empresa.' },
    ],
    tips: [
      'Los saldos son acumulados desde el principio, sin contar las aperturas, y el rango excluye las partidas de cada cierre contable.',
      'Las cuentas de tipo no reconocido aparecen en una fila propia, fuera de los controles.',
      'Al pie se avisa de líneas sin cuenta o con tipos no reconocidos.',
      'Solo muestra información: no modifica partidas.',
    ],
  },
  en: {
    title: 'Trial Balance',
    purpose: 'Lists each account with its opening balance, the period Debit and Credit and its closing balance, with controls that Debit equals Credit and that debit balances equal credit balances.',
    steps: [
      'Choose the From and To dates.',
      'Choose the account Level of detail.',
      'Press Search to see the trial balance on screen.',
      'Review the controls of Debit against Credit and of debit balances against credit balances.',
      'Press Print (PDF in the viewer), Export XLS (Excel) or Annual Integrated for the annual Excel of the From year.',
    ],
    fields: [
      { label: 'From', required: 'yes', description: 'Start date of the period.', note: 'Real date and not later than To. In Annual Integrated only the year of this date is used.' },
      { label: 'To', required: 'yes', description: 'End date of the period (included).', note: 'Real date.' },
      { label: 'Level', required: 'yes', description: 'Account level down to which detail is shown.', note: 'Available levels come from the company account format.' },
    ],
    tips: [
      'Balances are accumulated from the beginning, not counting openings, and the range excludes the entries of each accounting closing.',
      'Accounts of unrecognized type appear in their own row, outside the controls.',
      'At the bottom it warns of lines without account or with unrecognized types.',
      'It only shows information: it does not modify entries.',
    ],
  },
};
