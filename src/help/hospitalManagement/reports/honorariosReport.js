// Ayuda de Hospital > Reportes > Honorarios y Servicios Subrogados. Reglas de honorariosRules.js y del back (modules/hospital/reports/honorariosReport).
export default {
  es: {
    title: 'Reporte de Honorarios',
    purpose: 'Muestra lo que se debe a los médicos y proveedores por sus honorarios, ya sea en las facturas, en los recibos de honorarios o como total por médico, dentro de un rango de fechas. Se puede imprimir o exportar a Excel.',
    steps: [
      'Elija el tipo de reporte: Honorarios en facturas, Recibos de honorarios o Total por médico.',
      'Elija Fecha Inicio y Hasta.',
      'Pulse Actualizar para ver el reporte en pantalla; use Buscar para filtrar las filas ya cargadas.',
      'Pulse Imprimir para ver el PDF en un visor (desde ahí se imprime o se descarga) o Exportar para bajar el archivo de Excel.',
    ],
    fields: [
      { label: 'Honorarios en facturas', required: 'yes', description: 'Tipo de reporte: honorarios de médicos incluidos en facturas, con paciente, aseguradora, producto, cantidad, precio, total y valor del hospital.' },
      { label: 'Recibos de honorarios', required: 'yes', description: 'Tipo de reporte: recibos de honorarios con valor, retención y total.' },
      { label: 'Total por médico', required: 'yes', description: 'Tipo de reporte: total de honorarios en facturas y en recibos por cada médico o proveedor.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primer día del rango.', note: 'No puede ser posterior a la fecha final. El rango no puede pasar de 366 días.' },
      { label: 'Hasta', required: 'yes', description: 'Último día del rango.', note: 'Incluye ese día.' },
      { label: 'Buscar', required: 'no', description: 'Filtra en pantalla las filas ya cargadas por cualquier texto (no vuelve a consultar).' },
    ],
    tips: [
      'Imprimir y Exportar generan el documento con el rango de fechas y el tipo elegidos.',
      'Si el rango está mal escrito o pasa de 366 días, el sistema lo avisa y no consulta.',
      'El Total mostrado al pie es el de las filas del reporte.',
    ],
  },
  en: {
    title: 'Fees Report',
    purpose: 'Shows what is owed to doctors and providers for their fees, whether on invoices, on fee receipts or as a total per doctor, within a date range. It can be printed or exported to Excel.',
    steps: [
      'Choose the report type: Fees on invoices, Fee receipts or Total per doctor.',
      'Choose Start Date and End Date.',
      'Press Update to see the report on screen; use Search to filter the rows already loaded.',
      'Press Print to see the PDF in a viewer (from there you print or download it) or Export to download the Excel file.',
    ],
    fields: [
      { label: 'Fees on invoices', required: 'yes', description: 'Report type: doctor fees included in invoices, with patient, insurer, product, quantity, price, total and hospital value.' },
      { label: 'Fee receipts', required: 'yes', description: 'Report type: fee receipts with value, retention and total.' },
      { label: 'Total per doctor', required: 'yes', description: 'Report type: total fees on invoices and on receipts for each doctor or provider.' },
      { label: 'Start Date', required: 'yes', description: 'First day of the range.', note: 'It cannot be after the end date. The range cannot exceed 366 days.' },
      { label: 'End Date', required: 'yes', description: 'Last day of the range.', note: 'That day is included.' },
      { label: 'Search', required: 'no', description: 'Filters the rows already loaded by any text on screen (it does not query again).' },
    ],
    tips: [
      'Print and Export generate the document with the chosen date range and type.',
      'If the range is wrongly written or exceeds 366 days, the system warns you and does not query.',
      'The Total shown at the bottom is that of the report rows.',
    ],
  },
};
