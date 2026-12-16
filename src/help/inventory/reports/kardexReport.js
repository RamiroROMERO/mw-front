// Ayuda de Inventario > Reportes > Reportes de Kardex. Reglas de stockReportRules.js (compartidas con Existencias) y de StockReportService del back.
export default {
  es: {
    title: 'Reportes de Kardex',
    purpose: 'Genera los reportes de existencias del kardex a una fecha de corte: existencias por almacén, general de todos los almacenes, productos sin movimiento y existencias por fecha de vencimiento. Se ven en una tabla en pantalla y se descargan en PDF o en Excel.',
    steps: [
      'Elija el Reporte: Reporte de Existencias, Reporte General de Existencias, Productos sin Movimiento o Existencias por Fecha de Vencimiento.',
      'Elija en Opciones qué existencias incluir: Productos con Existencia, En Cero y Negativos o Todos.',
      'Escriba la Fecha Límite del reporte.',
      'Elija el Almacén (no se pide en el Reporte General de Existencias).',
      'Pulse Ver para mostrar el reporte en una tabla con sus totales, PDF para verlo e imprimirlo en un visor, o Excel para descargarlo.',
    ],
    fields: [
      { label: 'Reporte', required: 'yes', description: 'Cuál de los cuatro reportes obtener.' },
      { label: 'Opciones', required: 'yes', description: 'Filtra por la existencia: "Productos con Existencia" (mayor que 0), "En Cero y Negativos" o "Todos".', note: 'Por defecto Todos.' },
      { label: 'Fecha Límite', required: 'yes', description: 'Fecha de corte del reporte: se cuentan los movimientos hasta ese día, incluido.', note: 'Debe ser una fecha válida.' },
      { label: 'Almacén', required: 'conditional', description: 'Almacén del que se toman las existencias.', note: 'Obligatorio en todos los reportes salvo el Reporte General de Existencias, que muestra todos los almacenes.' },
    ],
    tips: [
      'Los reportes salen del kardex guardado y coinciden con la existencia de la pantalla Existencias.',
      'El reporte por fecha de vencimiento solo trae productos que registraron fecha de vencimiento en sus movimientos.',
      'Los productos que nunca han tenido movimientos no aparecen.',
    ],
  },
  en: {
    title: 'Kardex Reports',
    purpose: 'Generates the kardex stock reports at a cut-off date: stock by store, general of all stores, products with no movement and stock by expiration date. They are shown in a table on screen and downloaded as PDF or Excel.',
    steps: [
      'Choose the Report: Stock Report, General Stock Report, Products with No Movement or Stock by Expiry Date.',
      'In Options choose which stock to include: Products with Stock, Zero and Negative or All.',
      'Enter the Cutoff Date of the report.',
      'Choose the Store (not asked in the General Stock Report).',
      'Press View to show the report in a table with its totals, PDF to view and print it in a viewer, or Excel to download it.',
    ],
    fields: [
      { label: 'Report', required: 'yes', description: 'Which of the four reports to obtain.' },
      { label: 'Options', required: 'yes', description: 'Filters by stock: "Products with Stock" (greater than 0), "Zero and Negative" or "All".', note: 'Default All.' },
      { label: 'Cutoff Date', required: 'yes', description: 'Cut-off date of the report: movements up to that day, included, are counted.', note: 'Must be a valid date.' },
      { label: 'Store', required: 'conditional', description: 'Store the stock is taken from.', note: 'Required in every report except the General Stock Report, which shows all stores.' },
    ],
    tips: [
      'Reports come from the saved kardex and match the stock shown in the Stock screen.',
      'The expiration date report only brings products that recorded an expiration date in their movements.',
      'Products that have never had movements do not appear.',
    ],
  },
};
