// Ayuda de Contabilidad > Reportes > Cuentas por Cobrar por Aseguradora. Reglas de cxcReportsRules.js (validateInsurer) y de cxcReports del back.
export default {
  es: {
    title: 'Cuentas por Cobrar por Aseguradora',
    purpose: 'Muestra las facturas pendientes de cobro de una aseguradora, por paciente, con valor, abonos, notas, saldo, acumulado, estado y antigüedad. Es de uso hospitalario.',
    steps: [
      'Elija la Aseguradora.',
      'Si lo desea, elija un Paciente para ver solo sus facturas.',
      'Pulse Actualizar para ver el reporte, agrupado por paciente, con su total.',
      'Pulse Imprimir (PDF en el visor) o Exportar XLS (Excel).',
    ],
    fields: [
      { label: 'Aseguradora', required: 'yes', description: 'Aseguradora cuyas cuentas por cobrar se consultan.' },
      { label: 'Paciente', required: 'no', description: 'Limita el reporte a un paciente de esa aseguradora. Sin elegir, salen todos.' },
    ],
    tips: [
      'El Estado muestra los días para vencer o los días vencida, y el Rango ubica el documento en su tramo de antigüedad.',
      'Solo muestra información.',
    ],
  },
  en: {
    title: 'Accounts Receivable by Insurer',
    purpose: 'Shows the outstanding invoices of an insurer, by patient, with value, payments, notes, balance, accumulated, status and aging. It is for hospital use.',
    steps: [
      'Choose the Insurer.',
      'If you wish, choose a Patient to see only their invoices.',
      'Press Update to see the report, grouped by patient, with its total.',
      'Press Print (PDF in the viewer) or Export XLS (Excel).',
    ],
    fields: [
      { label: 'Insurer', required: 'yes', description: 'Insurer whose receivables are queried.' },
      { label: 'Patient', required: 'no', description: 'Limits the report to one patient of that insurer. If not chosen, all are included.' },
    ],
    tips: [
      'Status shows the days until due or days overdue, and Range places the document in its aging bucket.',
      'It only shows information.',
    ],
  },
};
