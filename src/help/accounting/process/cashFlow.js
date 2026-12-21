// Ayuda de Contabilidad > Proceso > Flujo de Efectivo. Reglas de cashFlowRules.js y de CashFlowService del back.
export default {
  es: {
    title: 'Flujo de Efectivo',
    purpose: 'Proyecta el efectivo de la empresa a una fecha de corte: compara lo que hay en bancos con lo que se debe pagar a proveedores y lo que se espera cobrar de clientes, por semanas (ocho semanas y posterior) y por antigüedad.',
    steps: [
      'Elija la Fecha de corte y pulse Actualizar.',
      'En la pestaña Resumen vea el Saldo en Bancos, el Resumen Semanal y el Resumen por Antigüedad con el saldo proyectado.',
      'Use las pestañas Cuenta por Pagar y Cuenta por Cobrar para ver el detalle por proveedor o cliente, por semana (Por Semana) o por antigüedad (Comercial).',
      'Pulse Ver Documentos en una fila para ver las facturas que la componen, o Por Tipo para verlas agrupadas por tipo.',
      'Pulse Imprimir (PDF en el visor) o Exportar XLS (Excel) para sacar la pestaña en la que está.',
    ],
    fields: [
      { label: 'Fecha', required: 'yes', description: 'Fecha de corte del flujo.', note: 'Debe ser una fecha real.' },
    ],
    tips: [
      'La semana 1 incluye lo vencido y lo que vence hasta la fecha de corte; la columna Posterior recoge lo que vence más allá de la semana 8.',
      'El saldo proyectado es lo que hay en bancos más las diferencias acumuladas entre cobros y pagos (Cuenta por Cobrar menos Cuenta por Pagar).',
      'Un banco sin cuenta contable asociada se muestra marcado y con saldo 0.',
      'Los saldos de cuentas por pagar y por cobrar son históricos a la fecha de corte. Solo muestra información.',
    ],
  },
  en: {
    title: 'Cash Flow',
    purpose: 'Projects the company cash at a cutoff date: compares what is in banks with what must be paid to suppliers and what is expected from customers, by weeks (eight weeks plus later) and by aging.',
    steps: [
      'Choose the cutoff Date and press Update.',
      'On the Summary tab see the Bank Balances, the Weekly Summary and the Aging Summary with the projected balance.',
      'Use the Accounts Payable and Accounts Receivable tabs to see detail by supplier or customer, by week (By Week) or by aging (By Aging).',
      'Press View Documents on a row to see the invoices that make it up, or By Type to see them grouped by type.',
      'Press Print (PDF in the viewer) or Export XLS (Excel) to produce the tab you are on.',
    ],
    fields: [
      { label: 'Date', required: 'yes', description: 'Cutoff date of the flow.', note: 'Must be a real date.' },
    ],
    tips: [
      'Week 1 includes what is overdue and what falls due up to the cutoff date; the Later column collects what falls due beyond week 8.',
      'The projected balance is the bank balance plus the accumulated differences between collections and payments (Accounts Receivable minus Accounts Payable).',
      'A bank without an associated ledger account is shown flagged with balance 0.',
      'Payable and receivable balances are historical at the cutoff date. It only shows information.',
    ],
  },
};
