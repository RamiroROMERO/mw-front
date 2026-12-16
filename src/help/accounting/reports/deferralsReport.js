// Ayuda de Contabilidad > Reportes > Diferidos y Provisiones. Solo lectura sobre el módulo deferrals del back.
export default {
  es: {
    title: 'Diferidos y Provisiones',
    purpose: 'Muestra, a un mes de corte, cuánto se ha amortizado de cada gasto diferido y cuánto se ha devengado y revertido de cada provisión.',
    steps: [
      'Elija el Mes de corte.',
      'Revise el total, lo amortizado y el saldo de cada diferido, y lo devengado, revertido y el saldo de cada provisión.',
    ],
    fields: [
      { label: 'Mes', required: 'yes', description: 'Mes de corte del reporte.', note: 'Se muestra con el formato de fecha de la empresa.' },
    ],
    tips: [
      'Solo muestra información de los asientos ya contabilizados hasta el mes elegido.',
    ],
  },
  en: {
    title: 'Deferrals and Provisions',
    purpose: 'Shows, at a cutoff month, how much of each deferred expense has been amortized and how much of each provision has been accrued and reversed.',
    steps: [
      'Choose the cutoff Month.',
      'Review the total, amortized amount and balance of each deferral, and the accrued, reversed and balance of each provision.',
    ],
    fields: [
      { label: 'Month', required: 'yes', description: 'Cutoff month of the report.', note: 'Shown with the company date format.' },
    ],
    tips: [
      'It only shows information from entries already posted up to the chosen month.',
    ],
  },
};
