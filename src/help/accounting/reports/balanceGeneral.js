// Ayuda de Contabilidad > Reportes > Balance General. Reglas de balanceGeneralRules.js y de BalanceGeneral del back.
export default {
  es: {
    title: 'Balance General',
    purpose: 'Presenta la situación financiera de la empresa a una fecha de corte: Activo, Pasivo y Capital, con la utilidad del período incluida como una fila dentro de Capital y el control de la diferencia entre ambos lados.',
    steps: [
      'Elija la fecha de corte en Hasta.',
      'Elija el Nivel de detalle de las cuentas.',
      'Pulse Buscar para ver el balance en pantalla.',
      'Revise la fila y el panel de Diferencia: debe ser 0 si la contabilidad cuadra.',
      'Pulse Imprimir para el PDF en el visor, o Exportar XLS para bajarlo a Excel.',
    ],
    fields: [
      { label: 'Hasta', required: 'yes', description: 'Fecha de corte del balance; los saldos son acumulados desde el principio hasta esa fecha.', note: 'Debe ser una fecha real.' },
      { label: 'Nivel', required: 'yes', description: 'Nivel de cuenta hasta el que se muestra el detalle.', note: 'Los niveles disponibles salen del formato de cuentas de la empresa.' },
    ],
    tips: [
      'La utilidad corre desde el día siguiente al último cierre contable con partidas, o desde el principio si no hay cierre; la pantalla lo indica.',
      'Si la Diferencia no es 0, el aviso explica su origen: cuentas sin catálogo, tipos no reconocidos o partidas que no cuadran entre sí.',
      'Solo muestra información: no modifica partidas.',
    ],
  },
  en: {
    title: 'Balance Sheet',
    purpose: 'Presents the financial position of the company at a cutoff date: Assets, Liabilities and Equity, with the period profit included as a row inside Equity and the control of the difference between both sides.',
    steps: [
      'Choose the cutoff date in To.',
      'Choose the account Level of detail.',
      'Press Search to see the balance on screen.',
      'Review the Difference row and panel: it should be 0 if the accounting balances.',
      'Press Print for the PDF in the viewer, or Export XLS to download it to Excel.',
    ],
    fields: [
      { label: 'To', required: 'yes', description: 'Cutoff date of the balance; balances are accumulated from the beginning to that date.', note: 'Must be a real date.' },
      { label: 'Level', required: 'yes', description: 'Account level down to which detail is shown.', note: 'Available levels come from the company account format.' },
    ],
    tips: [
      'Profit runs from the day after the last closing with entries, or from the beginning if there is no closing; the screen indicates it.',
      'If the Difference is not 0, the notice explains its origin: accounts missing from the catalog, unrecognized types or entries that do not balance each other.',
      'It only shows information: it does not modify entries.',
    ],
  },
};
