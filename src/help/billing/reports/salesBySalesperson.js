// Ayuda de Facturación > Reportes > Ventas por Vendedor. Reglas de salesBySellerRules.js y del back (validateSalesBySellerQuery).
export default {
  es: {
    title: 'Ventas por Vendedor',
    purpose: 'Muestra lo que vendió cada vendedor en un rango de fechas, con el detalle de sus facturas y la comisión que le corresponde. También ofrece un resumen por vendedor y producto y la lista de clientes nuevos registrados por cada vendedor.',
    steps: [
      'Escriba el rango de fechas (por defecto, del primer día del mes a hoy) y, si quiere, elija un vendedor; vacío significa todos.',
      'Pulse Buscar para ver el detalle de ventas con sus totales.',
      'Pulse Resumen para ver las ventas resumidas por vendedor y producto, o Clientes Nuevos para ver los clientes registrados por vendedor (puede limitarlos a mayoristas).',
      'Pulse Imprimir para ver el PDF en pantalla o Exportar para bajar el Excel del reporte.',
    ],
    fields: [
      { label: 'Vendedor', required: 'no', description: 'Limita el reporte a un vendedor.', note: 'Vacío = todos los vendedores.' },
      { label: 'Moneda', required: 'no', description: 'Lempiras o Dólares (solo para las ventas).', note: 'Solo se muestra si la empresa factura en ambas monedas; si no, siempre es Lempiras.' },
      { label: 'Solo Clientes Mayoristas (Clientes Nuevos)', required: 'no', description: 'En el reporte de Clientes Nuevos, muestra únicamente los clientes mayoristas.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primera fecha incluida.', note: 'Fecha real.' },
      { label: 'Hasta', required: 'yes', description: 'Última fecha incluida.', note: 'Fecha real, no anterior a la inicial; máximo 366 días de rango.' },
    ],
    tips: [
      'La comisión (% y valor) sale de la configuración de cada vendedor.',
      'Máximo 20,000 filas por consulta; si hay más, acorte el rango.',
    ],
  },
  en: {
    title: 'Sales by Salesperson',
    purpose: 'Shows what each seller sold in a date range, with the detail of their invoices and the commission they are due. It also offers a summary by seller and product and the list of new customers registered by each seller.',
    steps: [
      'Enter the date range (by default, from the first day of the month to today) and, if you want, choose a seller; empty means all.',
      'Press Search to see the sales detail with its totals.',
      'Press Summary to see sales summarized by seller and product, or New Customers to see the customers registered by seller (you can limit them to wholesalers).',
      'Press Print to see the PDF on screen or Export to download the Excel of the report.',
    ],
    fields: [
      { label: 'Seller', required: 'no', description: 'Limits the report to one seller.', note: 'Empty = all sellers.' },
      { label: 'Currency', required: 'no', description: 'Lempiras or Dollar (sales only).', note: 'Only shown if the company invoices in both currencies; otherwise it is always Lempiras.' },
      { label: 'Wholesale Customers Only (New Customers)', required: 'no', description: 'In the New Customers report, shows only wholesale customers.' },
      { label: 'Start Date', required: 'yes', description: 'First date included.', note: 'A real date.' },
      { label: 'End Date', required: 'yes', description: 'Last date included.', note: 'A real date, not before the start date; the range is at most 366 days.' },
    ],
    tips: [
      'Commission (% and value) comes from each seller\'s configuration.',
      'At most 20,000 rows per query; if there are more, shorten the range.',
    ],
  },
};
