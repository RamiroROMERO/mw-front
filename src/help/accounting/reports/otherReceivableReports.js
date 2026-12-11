// Ayuda de Contabilidad > Reportes > Otros Reportes de CxC (estado de cuenta de todos los clientes). Reglas de otherReceivableRules.js y del back (otherReceivableReports).
export default {
  es: {
    title: 'Otros Reportes de CxC',
    purpose: 'Emite el estado de cuenta de todos los clientes (o de uno) a una fecha de corte: documentos con su valor, abonos, notas, saldo y vencimiento. Permite filtrar por tipo de cliente y por situación de vencimiento.',
    steps: [
      'Elija la fecha en Hasta la fecha.',
      'Si la empresa factura en dólares, elija la Moneda.',
      'Si lo desea, filtre por Tipo de Cliente o por Cliente, y elija el filtro de Vencimiento.',
      'Pulse Buscar. Verá los documentos y, arriba, el resumen de Clientes y Documentos.',
      'Pulse Imprimir (PDF en el visor) o Exportar XLS (Excel).',
    ],
    fields: [
      { label: 'Hasta la fecha', required: 'yes', description: 'Fecha de corte del estado de cuenta; el saldo y el vencimiento se calculan a esa fecha.', note: 'Debe ser una fecha real.' },
      { label: 'Moneda', required: 'conditional', description: 'Moneda del reporte.', note: 'Dólares solo se ofrece si la empresa factura en ambas monedas.' },
      { label: 'Tipo de Cliente', required: 'no', description: 'Limita el reporte a un tipo de cliente.' },
      { label: 'Cliente', required: 'no', description: 'Limita el reporte a un cliente. Sin elegir, salen todos.' },
      { label: 'Vencimiento', required: 'yes', description: 'Situación de los documentos: Todos, Sin vencimiento, Corriente (aún no vencidas) o vencidas de 1 a 30, 31 a 60, 61 a 90 o más de 90 días.', note: 'Por defecto Todos.' },
    ],
    tips: [
      'Es un estado de cuenta histórico: incluye los documentos que estaban abiertos en la fecha de corte, aunque hoy ya estén pagados.',
      'La antigüedad se cuenta contra la fecha de corte, no contra hoy.',
      'Solo muestra información: no modifica nada.',
    ],
  },
  en: {
    title: 'Other Receivable Reports',
    purpose: 'Issues the account statement of all customers (or one) at a cutoff date: documents with their value, payments, notes, balance and due status. You can filter by customer type and by due situation.',
    steps: [
      'Choose the date in As of date.',
      'If the company invoices in dollars, choose the Currency.',
      'If you wish, filter by Customer Type or by Customer, and choose the Due status filter.',
      'Press Search. You will see the documents and, above, the summary of Customers and Documents.',
      'Press Print (PDF in the viewer) or Export XLS (Excel).',
    ],
    fields: [
      { label: 'As of date', required: 'yes', description: 'Cutoff date of the account statement; balance and due status are calculated at that date.', note: 'Must be a real date.' },
      { label: 'Currency', required: 'conditional', description: 'Report currency.', note: 'Dollars is only offered if the company invoices in both currencies.' },
      { label: 'Customer Type', required: 'no', description: 'Limits the report to one customer type.' },
      { label: 'Customer', required: 'no', description: 'Limits the report to one customer. If not chosen, all are included.' },
      { label: 'Due status', required: 'yes', description: 'Situation of the documents: All, No due date, Current (not yet due) or overdue 1 to 30, 31 to 60, 61 to 90 or over 90 days.', note: 'Defaults to All.' },
    ],
    tips: [
      'It is a historical statement: it includes documents that were open at the cutoff date, even if they are paid today.',
      'Aging is counted against the cutoff date, not today.',
      'It only shows information: it changes nothing.',
    ],
  },
};
