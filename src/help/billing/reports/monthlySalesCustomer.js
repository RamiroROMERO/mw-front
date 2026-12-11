// Ayuda de Facturación > Reportes > Ventas Mensuales por Cliente. Reglas de monthlySalesCustomerRules.js y del back (validateMonthlySalesCustomerQuery).
export default {
  es: {
    title: 'Ventas Mensuales por Cliente',
    purpose: 'Muestra, para un año, cuánto compró cada cliente en cada mes (enero a diciembre), el total del año y el porcentaje que representa del total vendido.',
    steps: [
      'Elija el Año (por defecto el año actual).',
      'Si lo necesita, elija un cliente, marque Sin Impuesto para ver los valores sin impuesto y elija la Moneda si la empresa factura en ambas.',
      'Pulse Buscar para ver la tabla de 12 meses con sus totales.',
      'Pulse Imprimir para ver el PDF en pantalla o Exportar para bajar el Excel.',
    ],
    fields: [
      { label: 'Cliente', required: 'no', description: 'Limita el reporte a un cliente.', note: 'Vacío = todos los clientes.' },
      { label: 'Año', required: 'yes', description: 'Año que se quiere consultar.', note: 'Año de 4 dígitos entre 2000 y 2100.' },
      { label: 'Sin Impuesto', required: 'no', description: 'Si se marca, los valores se muestran sin impuesto; si no, con impuesto.' },
      { label: 'Moneda', required: 'no', description: 'Lempiras o Dólares.', note: 'Solo se muestra si la empresa factura en ambas monedas; si no, siempre es Lempiras.' },
    ],
    tips: [
      'Las facturas anuladas no se suman.',
      'La columna de porcentaje es la participación de cada cliente sobre el total del año.',
    ],
  },
  en: {
    title: 'Monthly Sales by Customer',
    purpose: 'Shows, for a year, how much each customer bought in each month (January to December), the total for the year and the percentage it represents of total sales.',
    steps: [
      'Choose the Year (the current year by default).',
      'If needed, choose a customer, tick Without Tax to see values without tax and choose the Currency if the company invoices in both.',
      'Press Search to see the 12-month table with its totals.',
      'Press Print to see the PDF on screen or Export to download the Excel.',
    ],
    fields: [
      { label: 'Customer', required: 'no', description: 'Limits the report to one customer.', note: 'Empty = all customers.' },
      { label: 'Year', required: 'yes', description: 'Year to be consulted.', note: '4-digit year between 2000 and 2100.' },
      { label: 'Without Tax', required: 'no', description: 'If ticked, values are shown without tax; otherwise with tax.' },
      { label: 'Currency', required: 'no', description: 'Lempiras or Dollar.', note: 'Only shown if the company invoices in both currencies; otherwise it is always Lempiras.' },
    ],
    tips: [
      'Cancelled invoices are not added up.',
      'The percentage column is each customer\'s share of the year total.',
    ],
  },
};
