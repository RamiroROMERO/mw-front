// Ayuda de Contabilidad > Reportes > Proyección de Cuentas por Cobrar. Reglas de cxcReportsRules.js y de cxcReports del back.
export default {
  es: {
    title: 'Proyección de Cuentas por Cobrar',
    purpose: 'Lista los documentos por cobrar con su saldo y su antigüedad contra una fecha de corte, repartidos en rangos (corriente, 1 a 30, 31 a 60, 61 a 90, 91 a 120, 121 a 150 y más de 150 días). Sirve para proyectar la cobranza.',
    steps: [
      'Elija la Fecha de Corte.',
      'Si la empresa factura en dólares, elija la Moneda.',
      'Si lo desea, limite el reporte con Cliente o Tipo de Cliente.',
      'Pulse Buscar para ver los documentos y los totales por rango.',
      'Pulse Exportar XLS para bajar el reporte a Excel.',
    ],
    fields: [
      { label: 'Fecha de Corte', required: 'yes', description: 'Fecha contra la que se calcula el saldo y los días de antigüedad.', note: 'Debe ser una fecha real; puede ser futura (proyección).' },
      { label: 'Moneda', required: 'conditional', description: 'Moneda del reporte.', note: 'Dólares solo se ofrece si la empresa factura en ambas monedas.' },
      { label: 'Cliente', required: 'no', description: 'Limita el reporte a un cliente. Sin elegir, salen todos.' },
      { label: 'Tipo de Cliente', required: 'no', description: 'Limita el reporte a un tipo de cliente.' },
    ],
    tips: [
      'El saldo es histórico a la fecha de corte; los días se cuentan contra esa fecha, no contra hoy.',
      'Solo muestra información.',
    ],
  },
  en: {
    title: 'Accounts Receivable Projection',
    purpose: 'Lists receivable documents with their balance and aging against a cutoff date, split into ranges (current, 1 to 30, 31 to 60, 61 to 90, 91 to 120, 121 to 150 and over 150 days). It helps project collections.',
    steps: [
      'Choose the Cutoff Date.',
      'If the company invoices in dollars, choose the Currency.',
      'If you wish, limit the report with Customer or Customer Type.',
      'Press Search to see the documents and the totals per range.',
      'Press Export XLS to download the report to Excel.',
    ],
    fields: [
      { label: 'Cutoff Date', required: 'yes', description: 'Date against which the balance and days of aging are calculated.', note: 'Must be a real date; it may be in the future (projection).' },
      { label: 'Currency', required: 'conditional', description: 'Report currency.', note: 'Dollar is only offered if the company invoices in both currencies.' },
      { label: 'Customer', required: 'no', description: 'Limits the report to one customer. If not chosen, all are included.' },
      { label: 'Customer Type', required: 'no', description: 'Limits the report to one customer type.' },
    ],
    tips: [
      'The balance is historical at the cutoff date; days are counted against that date, not today.',
      'It only shows information.',
    ],
  },
};
