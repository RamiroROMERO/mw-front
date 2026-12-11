// Ayuda de Contabilidad > Reportes > Reportes Contables (Ingresos y Costos/Gastos por nivel de cuenta). Reglas de accountingReportsRules.js y del back (accountingReports).
export default {
  es: {
    title: 'Reportes Contables',
    purpose: 'Reporta los Ingresos o los Costos y Gastos agrupados por el nivel de cuenta que usted elija, mes a mes, como resumen anual o por un rango de fechas. Los reportes se muestran en pantalla y se pueden exportar a Excel.',
    steps: [
      'Elija el Reporte (Ingresos o Costos y Gastos) y el Formato (Mensual, Resumen Anual o Por Fechas).',
      'Escriba el Año, o las fechas Desde y Hasta si el formato es Por Fechas.',
      'Elija el Nivel de cuenta al que quiere agrupar.',
      'Pulse Buscar para ver el reporte.',
      'Pulse Exportar XLS para bajarlo a Excel.',
    ],
    fields: [
      { label: 'Reporte', required: 'yes', description: 'Ingresos o Costos y Gastos.' },
      { label: 'Formato', required: 'yes', description: 'Mensual (una columna por mes), Resumen Anual o Por Fechas.' },
      { label: 'Año', required: 'conditional', description: 'Año del reporte.', note: 'Obligatorio en Mensual y Resumen Anual; número de 4 dígitos entre 1990 y 2100.' },
      { label: 'Desde', required: 'conditional', description: 'Fecha inicial del reporte Por Fechas.', note: 'Obligatoria en Por Fechas; fecha real y no posterior a Hasta.' },
      { label: 'Hasta', required: 'conditional', description: 'Fecha final del reporte Por Fechas.', note: 'Obligatoria en Por Fechas; fecha real.' },
      { label: 'Nivel', required: 'yes', description: 'Nivel del catálogo de cuentas al que se agrupa el movimiento.', note: 'Los niveles disponibles dependen del formato de cuentas de la empresa.' },
    ],
    tips: [
      'Se parte de las cuentas de movimiento y se suben al nivel elegido; el movimiento sin cuenta de ese nivel aparece como fila "sin agrupar".',
      'Al pie se avisa de líneas sin cuenta, con cuenta inexistente o de tipo no reconocido, que no entran en el reporte.',
      'Las partidas de cierre contable se excluyen del reporte.',
    ],
  },
  en: {
    title: 'Accounting Reports',
    purpose: 'Reports Income or Costs and Expenses grouped by the account level you choose, month by month, as an annual summary or for a date range. Reports are shown on screen and can be exported to Excel.',
    steps: [
      'Choose the Report (Income or Costs and Expenses) and the Format (Monthly, Annual Summary or By Dates).',
      'Type the Year, or the From and To dates if the format is By Dates.',
      'Choose the account Level you want to group by.',
      'Press Search to see the report.',
      'Press Export XLS to download it to Excel.',
    ],
    fields: [
      { label: 'Report', required: 'yes', description: 'Income or Costs and Expenses.' },
      { label: 'Format', required: 'yes', description: 'Monthly (one column per month), Annual Summary or By Dates.' },
      { label: 'Year', required: 'conditional', description: 'Report year.', note: 'Required in Monthly and Annual Summary; 4-digit number between 1990 and 2100.' },
      { label: 'From', required: 'conditional', description: 'Start date of the By Dates report.', note: 'Required in By Dates; real date and not later than To.' },
      { label: 'To', required: 'conditional', description: 'End date of the By Dates report.', note: 'Required in By Dates; real date.' },
      { label: 'Level', required: 'yes', description: 'Chart of accounts level the movement is grouped to.', note: 'Available levels depend on the company account format.' },
    ],
    tips: [
      'It starts from posting accounts and raises them to the chosen level; movement without an account at that level appears as an "ungrouped" row.',
      'At the bottom it warns of lines without account, with a nonexistent account or of an unrecognized type, which are not in the report.',
      'Accounting closing entries are excluded from the report.',
    ],
  },
};
