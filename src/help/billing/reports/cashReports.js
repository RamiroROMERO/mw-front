// Ayuda de Facturación > Reportes > Reporte de Cajas. Reglas de cashReportRules.js y del back (validateCashReportQuery).
export default {
  es: {
    title: 'Reporte de Cajas',
    purpose: 'Muestra los cobros que se hicieron en las cajas del Punto de Venta en un rango de fechas, con la opción de agruparlos por cajero o por forma de pago, un resumen de cobros, el resumen de cierres de caja y el reporte de propinas.',
    steps: [
      'Escriba el rango de fechas (por defecto, del primer día del mes a hoy) y, si lo desea, elija la Caja, el Cajero o la Forma de Pago; vacío significa todos.',
      'Elija cómo Agrupar Cobros Por: Detallado, Cajero o Forma de Pago, y pulse Buscar para ver los cobros en la tabla.',
      'Pulse Resumen para abrir el resumen de cobros: marque por qué quiere totalizar (Caja, Cajero y/o Forma de Pago) y pulse Ver Reporte.',
      'Pulse Resumen de Cierres para ver los cierres de caja del período y Reporte de Propinas para las propinas (este último solo usa las fechas).',
      'Pulse Imprimir para ver el PDF en pantalla o Exportar para bajar el Excel; también están disponibles dentro de cada ventana.',
    ],
    fields: [
      { label: 'Caja', required: 'no', description: 'Limita el reporte a una caja de cobro.', note: 'Vacío = todas las cajas.' },
      { label: 'Cajero', required: 'no', description: 'Limita el reporte a un cajero.', note: 'Vacío = todos.' },
      { label: 'Forma de Pago', required: 'no', description: 'Limita el reporte a una forma de pago.', note: 'No se usa en el resumen de cierres ni en propinas.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primera fecha incluida.', note: 'Fecha real.' },
      { label: 'Hasta', required: 'yes', description: 'Última fecha incluida.', note: 'Fecha real, no anterior a la inicial; máximo 366 días de rango.' },
      { label: 'Agrupar Cobros Por', required: 'no', description: 'Cómo se agrupan los cobros: Detallado, Cajero o Forma de Pago.' },
      { label: 'Caja', required: 'conditional', description: 'Resumen: casilla para totalizar por caja.', note: 'En el resumen debe marcar al menos una de las tres casillas (Caja, Cajero o Forma de Pago).' },
    ],
    tips: [
      'El título del reporte cambia según la agrupación: general, por cajero o por forma de pago.',
      'El Total de lo buscado aparece en el card de los filtros, bajo la Forma de Pago.',
      'Máximo 20,000 filas por consulta; si hay más, acorte el rango.',
    ],
  },
  en: {
    title: 'Cash Registers Report',
    purpose: 'Shows the collections made at the Point of Sale registers in a date range, with the option to group them by cashier or payment method, a collections summary, the cash register closings summary and the tips report.',
    steps: [
      'Enter the date range (by default, from the first day of the month to today) and, if you wish, choose the Cash register, the Cashier or the Payment Method; empty means all.',
      'Choose how to Group Payments By: Detailed, Cashier or Payment Method, and press Search to see the collections in the table.',
      'Press Summary to open the collections summary: tick what you want to total by (Cash, Cashier and/or Payment Method) and press See Report.',
      'Press Closing Summary to see the register closings of the period and Tips Report for tips (the latter only uses the dates).',
      'Press Print to see the PDF on screen or Export to download the Excel; they are also available inside each window.',
    ],
    fields: [
      { label: 'Cash', required: 'no', description: 'Limits the report to one cash register.', note: 'Empty = all registers.' },
      { label: 'Cashier', required: 'no', description: 'Limits the report to one cashier.', note: 'Empty = all.' },
      { label: 'Payment Method', required: 'no', description: 'Limits the report to one payment method.', note: 'Not used in the closings summary or tips.' },
      { label: 'Start Date', required: 'yes', description: 'First date included.', note: 'A real date.' },
      { label: 'End Date', required: 'yes', description: 'Last date included.', note: 'A real date, not before the start date; the range is at most 366 days.' },
      { label: 'Group Payments By', required: 'no', description: 'How collections are grouped: Detailed, Cashier or Payment Method.' },
      { label: 'Cash', required: 'conditional', description: 'Summary: box to total by register.', note: 'In the summary at least one of the three boxes (Cash, Cashier or Payment Method) must be ticked.' },
    ],
    tips: [
      'The report title changes with the grouping: general, by cashier or by payment method.',
      'The Total of the search appears in the filters card, below the Payment Method.',
      'At most 20,000 rows per query; if there are more, shorten the range.',
    ],
  },
};
