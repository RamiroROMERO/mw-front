// Ayuda de Facturación > Reportes > Reportes de Cafetería. Reglas de cafeteriaReportRules.js y del back (validateCafeteriaReportQuery).
export default {
  es: {
    title: 'Reportes de Cafetería',
    purpose: 'Reportes de las ventas de la cafetería en un rango de fechas: por producto, por categoría, por hora, por mesero y los tiempos de preparación de cada estación. Se ven en pantalla y se pueden imprimir en PDF o exportar a Excel.',
    steps: [
      'Elija el Reporte que necesita.',
      'Escriba la fecha de inicio y la fecha final del rango.',
      'Pulse Buscar para ver el resultado en la tabla con su total.',
      'Pulse Imprimir para ver el PDF en pantalla o Exportar para bajar el Excel.',
    ],
    fields: [
      { label: 'Reporte', required: 'yes', description: 'Ventas por producto, ventas por categoría, ventas por hora, ventas por mesero o tiempos de preparación.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primera fecha incluida.', note: 'Fecha real.' },
      { label: 'Hasta', required: 'yes', description: 'Última fecha incluida.', note: 'Fecha real, no anterior a la inicial; el rango no puede pasar de 366 días.' },
    ],
    tips: [
      'Cuentan como ventas los tickets cobrados o facturados después y las facturas directas de la cafetería; los tickets y facturas anulados no cuentan.',
      'Los valores son los cobrados, después de impuesto.',
      'Tiempos de preparación: va desde que se envió la comanda hasta que la línea se marcó lista, por estación, con promedio, máximo y líneas de más de 10 minutos.',
      'Máximo 20,000 filas por consulta. Esta pantalla solo existe si la empresa tiene activada la Cafetería.',
    ],
  },
  en: {
    title: 'Cafeteria Reports',
    purpose: 'Reports of cafeteria sales in a date range: by product, by category, by hour, by waiter and the preparation times of each station. They are shown on screen and can be printed as PDF or exported to Excel.',
    steps: [
      'Choose the Report you need.',
      'Enter the start and end dates of the range.',
      'Press Search to see the result in the table with its total.',
      'Press Print to see the PDF on screen or Export to download the Excel.',
    ],
    fields: [
      { label: 'Report', required: 'yes', description: 'Sales by product, sales by category, sales by hour, sales by waiter or preparation times.' },
      { label: 'Start Date', required: 'yes', description: 'First date included.', note: 'A real date.' },
      { label: 'End Date', required: 'yes', description: 'Last date included.', note: 'A real date, not before the start date; the range cannot exceed 366 days.' },
    ],
    tips: [
      'Sales are tickets paid or invoiced later and direct cafeteria invoices; voided tickets and invoices do not count.',
      'Values are those collected, after tax.',
      'Preparation times: from when the order ticket was sent until the line was marked ready, by station, with average, maximum and lines over 10 minutes.',
      'At most 20,000 rows per query. This screen only exists if the company has Cafeteria enabled.',
    ],
  },
};
