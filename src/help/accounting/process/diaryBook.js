// Ayuda de Contabilidad > Proceso > Libro Diario. Reglas de diaryBookRules.js y de DiaryBookService del back.
export default {
  es: {
    title: 'Libro Diario',
    purpose: 'Consulta todas las líneas de las partidas contables de un rango de fechas, en orden cronológico, con sus totales de Debe y Haber. Puede filtrar por una cuenta, por un centro de costo, buscar texto y exportar a Excel.',
    steps: [
      'Elija la Fecha Inicio y la fecha Hasta (por defecto aparece el mes en curso).',
      'Si lo desea, elija una Cuenta y/o una Dimensión y Centro de costo (filtro).',
      'Pulse Actualizar. El reporte se muestra por páginas de 50 líneas; use el buscador y la paginación para moverse.',
      'Pulse Ver Partida en una línea para ver la partida completa.',
      'Pulse Exportar XLS para bajar a Excel todo el rango con sus totales (no solo la página en pantalla).',
    ],
    fields: [
      { label: 'Fecha Inicio', required: 'yes', description: 'Primer día del rango.', note: 'Debe ser una fecha real y no posterior a la fecha Hasta.' },
      { label: 'Hasta', required: 'yes', description: 'Último día del rango (incluido).', note: 'Debe ser una fecha real.' },
      { label: 'Cuenta', required: 'no', description: 'Limita el libro a una sola cuenta contable. Sin elegir se incluyen todas.' },
      { label: 'Dimensión (filtro)', required: 'no', description: 'Limita a las líneas con un centro de la dimensión elegida.' },
      { label: 'Centro de costo (filtro)', required: 'no', description: 'Limita a las líneas de un centro de costo; primero elija la dimensión.' },
    ],
    tips: [
      'Si el Debe y el Haber del filtro no coinciden puede ser porque filtró una cuenta; no siempre indica una partida descuadrada.',
      'El filtro por centro de costo aparece en el encabezado del Excel exportado.',
      'Solo muestra información: no modifica partidas.',
    ],
  },
  en: {
    title: 'Diary Book',
    purpose: 'Queries all lines of journal entries in a date range, in chronological order, with their Debit and Credit totals. You can filter by account or cost center, search text and export to Excel.',
    steps: [
      'Choose the Start Date and the End Date (the current month appears by default).',
      'If you wish, choose an Account and/or a Dimension and Cost center (filter).',
      'Press Update. The report is shown in pages of 50 lines; use the search box and paging to move around.',
      'Press View Entry on a line to see the full entry.',
      'Press Export XLS to download the whole range with its totals to Excel (not just the page on screen).',
    ],
    fields: [
      { label: 'Start Date', required: 'yes', description: 'First day of the range.', note: 'Must be a real date and not later than the End Date.' },
      { label: 'End Date', required: 'yes', description: 'Last day of the range (included).', note: 'Must be a real date.' },
      { label: 'Account', required: 'no', description: 'Limits the book to a single ledger account. If not chosen all are included.' },
      { label: 'Dimension (filter)', required: 'no', description: 'Limits to lines with a center of the chosen dimension.' },
      { label: 'Cost center (filter)', required: 'no', description: 'Limits to lines of one cost center; choose the dimension first.' },
    ],
    tips: [
      'If the Debit and Credit of the filter do not match it may be because you filtered an account; it does not always mean an unbalanced entry.',
      'The cost center filter appears in the header of the exported Excel.',
      'It only shows information: it does not modify entries.',
    ],
  },
};
