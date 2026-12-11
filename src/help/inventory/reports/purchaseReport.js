// Ayuda de Inventario > Reportes > Reporte de Compras. Reglas de purchaseReportRules.js y de PurchaseReportService / validatePurchaseReportQuery del back.
export default {
  es: {
    title: 'Reporte de Compras',
    purpose: 'Muestra el detalle de las compras por producto en un rango de fechas, con la opción de limitarlo a un proveedor, un almacén o un producto, o de ver solo las bonificaciones. Desde aquí también se abre el conjunto de 13 reportes de compras en pantalla, Excel o PDF.',
    steps: [
      'Escriba el rango de fechas (Fecha Inicio y Hasta); es obligatorio.',
      'Si lo desea, elija un Proveedor, un Almacén y/o un Producto; sin elegir, se incluyen todos.',
      'Marque Bonificaciones para ver solo las líneas bonificadas.',
      'Pulse Buscar para ver el resultado en la tabla con sus totales.',
      'Use los íconos de la tabla para Exportar a Excel o Imprimir en PDF; el PDF se abre en un visor.',
      'Pulse Reportes de Compras para elegir entre los 13 reportes (por almacén, por proveedor, detallado mensual, gravadas y exentas, declaración de impuestos, gastos administrativos, por producto y cantidad, servicios...), con los mismos filtros.',
    ],
    fields: [
      { label: 'Proveedor', required: 'no', description: 'Limita el reporte a un proveedor.', note: 'Sin elegir se incluyen todos.' },
      { label: 'Almacén', required: 'no', description: 'Limita el reporte a un almacén.', note: 'Sin elegir se incluyen todos.' },
      { label: 'Producto', required: 'no', description: 'Limita el reporte a un producto; se busca por código o nombre.', note: 'Sin elegir se incluyen todos.' },
      { label: 'Bonificaciones', required: 'no', description: 'Si se marca, muestra solo las líneas de compra que son bonificación.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primera fecha del reporte (por la fecha de la compra).', note: 'Debe ser una fecha válida; el rango máximo es de 366 días.' },
      { label: 'Hasta', required: 'yes', description: 'Última fecha del reporte, incluida.', note: 'No puede ser anterior a la fecha inicio.' },
      { label: 'Tipo', required: 'yes', description: 'En Reportes de Compras: el reporte a obtener entre los 13 disponibles.', note: 'Algunos no usan todos los filtros: los que no aplican se ignoran.' },
    ],
    tips: [
      'El reporte se arma con lo guardado en el sistema, no con lo que esté en pantalla.',
      'Un reporte de más de 20,000 filas se rechaza: acote el rango o los filtros.',
      'El Excel y el PDF tienen el mismo contenido y totales que la pantalla.',
      'Los totales se suman en centavos y se redondean una sola vez, por lo que un subtotal por grupo puede diferir hasta un centavo del total general.',
    ],
  },
  en: {
    title: 'Purchase Report',
    purpose: 'Shows the purchase detail by product in a date range, with the option of limiting it to a provider, a store or a product, or of seeing only bonuses. From here you can also open the set of 13 purchase reports on screen, Excel or PDF.',
    steps: [
      'Enter the date range (Start Date and End Date); it is required.',
      'If you wish, choose a Provider, a Store and/or a Product; if you choose none, all are included.',
      'Check Bonus to see only the bonus lines.',
      'Press Search to see the result in the table with its totals.',
      'Use the table icons to Export to Excel or Print as PDF; the PDF opens in a viewer.',
      'Press Purchases Reports to choose among the 13 reports (by store, by provider, monthly detail, taxable and exempt, tax declaration, administrative expenses, by product and quantity, services...), with the same filters.',
    ],
    fields: [
      { label: 'Provider', required: 'no', description: 'Limits the report to a provider.', note: 'If you choose none, all are included.' },
      { label: 'Store', required: 'no', description: 'Limits the report to a store.', note: 'If you choose none, all are included.' },
      { label: 'Product', required: 'no', description: 'Limits the report to a product; searched by code or name.', note: 'If you choose none, all are included.' },
      { label: 'Bonus', required: 'no', description: 'If checked, shows only the purchase lines that are a bonus.' },
      { label: 'Start Date', required: 'yes', description: 'First date of the report (by the purchase date).', note: 'Must be a valid date; the maximum range is 366 days.' },
      { label: 'End Date', required: 'yes', description: 'Last date of the report, included.', note: 'It cannot be earlier than the start date.' },
      { label: 'Type', required: 'yes', description: 'In Purchases Reports: the report to obtain among the 13 available.', note: 'Some do not use all the filters: those that do not apply are ignored.' },
    ],
    tips: [
      'The report is built from what is saved in the system, not from what is on screen.',
      'A report of more than 20,000 rows is rejected: narrow the range or the filters.',
      'Excel and PDF have the same content and totals as the screen.',
      'Totals are added in cents and rounded only once, so a group subtotal may differ by up to a cent from the grand total.',
    ],
  },
};
