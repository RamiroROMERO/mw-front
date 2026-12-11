// Ayuda de Contabilidad > Reportes > Cuentas por Cobrar Semanal. Reglas de cxcReportsRules.js y de cxcReports del back.
export default {
  es: {
    title: 'Cuentas por Cobrar Semanal',
    purpose: 'Muestra, por cliente, cuánto se espera cobrar en cada una de las próximas ocho semanas a partir de una fecha de corte, más lo que vence después. Sirve para planear la cobranza semana a semana.',
    steps: [
      'Elija la Fecha de corte.',
      'Si la empresa factura en dólares, elija la Moneda.',
      'Pulse Buscar para ver los clientes con su saldo por semana.',
      'Pulse Ver Detalle en un cliente para ver los documentos de cada semana.',
      'Pulse Exportar XLS para bajar el reporte a Excel.',
    ],
    fields: [
      { label: 'Fecha', required: 'yes', description: 'Fecha de corte del reporte; la semana 1 empieza ese día.', note: 'Debe ser una fecha real; puede ser futura (es una proyección).' },
      { label: 'Moneda', required: 'conditional', description: 'Moneda del reporte.', note: 'Dólares solo se ofrece si la empresa factura en ambas monedas.' },
    ],
    tips: [
      'La semana 1 incluye lo vencido y lo que vence hasta la fecha de corte; la columna Posterior recoge lo que vence después de la semana 8, así que el total siempre cuadra con el saldo.',
      'Usa el saldo a la fecha de corte (histórico), igual que Cuentas por Cobrar.',
      'Solo muestra información.',
    ],
  },
  en: {
    title: 'Weekly Accounts Receivable',
    purpose: 'Shows, per customer, how much is expected to be collected in each of the next eight weeks from a cutoff date, plus what falls due later. It helps plan collections week by week.',
    steps: [
      'Choose the cutoff Date.',
      'If the company invoices in dollars, choose the Currency.',
      'Press Search to see customers with their balance per week.',
      'Press View Detail on a customer to see the documents of each week.',
      'Press Export XLS to download the report to Excel.',
    ],
    fields: [
      { label: 'Date', required: 'yes', description: 'Cutoff date of the report; week 1 starts that day.', note: 'Must be a real date; it may be in the future (it is a projection).' },
      { label: 'Currency', required: 'conditional', description: 'Report currency.', note: 'Dollar is only offered if the company invoices in both currencies.' },
    ],
    tips: [
      'Week 1 includes what is overdue and what falls due up to the cutoff date; the Later column collects what falls due after week 8, so the total always matches the balance.',
      'It uses the balance at the cutoff date (historical), like Accounts Receivable.',
      'It only shows information.',
    ],
  },
};
