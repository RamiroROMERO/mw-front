// Ayuda de Hospital > Reportes > Reportes de Gerencia. Reglas de managementReportRules.js y del back (modules/hospital/reports/managementReports).
export default {
  es: {
    title: 'Reportes de Gerencia',
    purpose: 'Reportes estadísticos para la dirección o gerencia médica: indicadores del período contra el anterior, ocupación por habitación, estancia de los pacientes, ingresos por área, médico o especialidad, y cuentas por cobrar a aseguradoras. Se pueden ver en pantalla, imprimir o exportar a Excel.',
    steps: [
      'Elija el tipo de reporte: Indicadores, Ocupación, Estancia, Ingresos o Aseguradoras.',
      'Elija Fecha Inicio y Hasta (por defecto, el mes en curso).',
      'En Ingresos elija también Agrupar por (Área, Médico o Especialidad).',
      'Pulse Actualizar para verlo en pantalla; Imprimir abre el PDF y Exportar baja el archivo de Excel.',
    ],
    fields: [
      { label: 'Indicadores', required: 'yes', description: 'Tipo de reporte: eventos, facturado, ocupación y otros indicadores del rango contra el período anterior de igual duración, con el cambio.' },
      { label: 'Ocupación', required: 'yes', description: 'Tipo de reporte: días ocupados y disponibles, egresos y porcentaje de ocupación por habitación.' },
      { label: 'Estancia', required: 'yes', description: 'Tipo de reporte: hospitalizaciones dadas de alta en el rango, con fechas de ingreso y alta y los días de estancia.' },
      { label: 'Ingresos', required: 'yes', description: 'Tipo de reporte: lo facturado, los honorarios en facturas y en recibos y el porcentaje del total, agrupado según Agrupar por.' },
      { label: 'Aseguradoras', required: 'yes', description: 'Tipo de reporte: facturas, parte de la aseguradora, copago y saldo por cobrar, con antigüedad de saldos.' },
      { label: 'Agrupar por', required: 'conditional', description: 'Solo en Ingresos: Área, Médico o Especialidad.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primer día del rango.', note: 'No puede ser posterior a la fecha final ni futura. El rango no puede pasar de 366 días.' },
      { label: 'Hasta', required: 'yes', description: 'Último día del rango.', note: 'Incluye ese día y no puede ser futuro.' },
    ],
    tips: [
      'Si el sistema muestra un aviso encima de la tabla, léalo: indica datos que se dejaron fuera, por ejemplo hospitalizaciones abiertas hace más de 90 días o cerradas sin fecha de alta.',
      'Las ventas del POS sin evento hospitalario solo aparecen como un total en Indicadores.',
      'Imprimir y Exportar generan el documento con el tipo y el rango elegidos; para ver o exportar se necesita el permiso de Reportes de Gerencia.',
    ],
  },
  en: {
    title: 'Management Reports',
    purpose: 'Statistical reports for management or the medical director: period indicators against the previous one, occupancy per room, length of stay, revenue by area, doctor or specialty, and receivables from insurers. They can be viewed on screen, printed or exported to Excel.',
    steps: [
      'Choose the report type: Indicators, Occupancy, Length of stay, Revenue or Insurers.',
      'Choose Start Date and To (the current month by default).',
      'For Revenue also choose Group by (Area, Doctor or Specialty).',
      'Press Update to see it on screen; Print opens the PDF and Export downloads the Excel file.',
    ],
    fields: [
      { label: 'Indicators', required: 'yes', description: 'Report type: events, billed, occupancy and other indicators of the range against the previous period of equal length, with the change.' },
      { label: 'Occupancy', required: 'yes', description: 'Report type: occupied and available days, discharges and occupancy percentage per room.' },
      { label: 'Length of stay', required: 'yes', description: 'Report type: hospitalizations discharged in the range, with admission and discharge dates and the days of stay.' },
      { label: 'Revenue', required: 'yes', description: 'Report type: billed amount, fees on invoices and on receipts and the percentage of the total, grouped as chosen in Group by.' },
      { label: 'Insurers', required: 'yes', description: 'Report type: invoices, insurer share, copay and outstanding balance, with aging of balances.' },
      { label: 'Group by', required: 'conditional', description: 'Only for Revenue: Area, Doctor or Specialty.' },
      { label: 'Start Date', required: 'yes', description: 'First day of the range.', note: 'It cannot be after the end date or in the future. The range cannot exceed 366 days.' },
      { label: 'To', required: 'yes', description: 'Last day of the range.', note: 'That day is included and it cannot be in the future.' },
    ],
    tips: [
      'If a notice appears above the table, read it: it points out data that was left out, for example hospitalizations open for more than 90 days or closed without a discharge date.',
      'POS sales without a hospital event only appear as a single total in Indicators.',
      'Print and Export generate the document with the chosen type and range; viewing or exporting requires the Management Reports permission.',
    ],
  },
};
