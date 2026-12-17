// Ayuda de Contabilidad > Proceso > Flujo de Caja Proyectado. Reglas del módulo cashFlowProjection del back.
export default {
  es: {
    title: 'Flujo de Caja Proyectado',
    purpose: 'Proyecta semana a semana (13 semanas) cuánto dinero entra y sale, partiendo de los saldos bancarios, para ver con tiempo en qué semana la caja queda negativa.',
    steps: [
      'Elija la Fecha de corte y pulse Actualizar. La proyección arranca con los saldos bancarios al corte.',
      'Cada fila es una fuente (cobros de clientes, pagos a proveedores, préstamos, partidas recurrentes, nómina, retenciones de proyectos, contratos y ajustes) y cada columna una semana; lo que cae después de la semana 13 va en "Posterior".',
      'Haga clic en un monto para ver los documentos que lo forman.',
      'En Ajustes manuales agregue una entrada o salida esperada que el sistema no conoce (por ejemplo un préstamo de un socio) eligiendo el lunes de la semana.',
      'Pulse Guardar foto de hoy para guardar la proyección de la semana; en Proyectado vs real se compara contra lo que realmente pasó.',
      'Use Imprimir o Excel para sacar el reporte.',
    ],
    fields: [
      { label: 'Fecha de corte', required: 'yes', description: 'Fecha desde la que se proyecta; define la semana 1.', note: 'Se muestra con el formato de la empresa.' },
      { label: 'Semana (lunes)', required: 'yes', description: 'Lunes de la semana del ajuste manual.', note: 'Solo se aceptan lunes.' },
      { label: 'Tipo', required: 'yes', description: 'Entrada o salida.', note: '' },
      { label: 'Monto', required: 'yes', description: 'Valor del ajuste, mayor que 0.', note: 'Hasta 2 decimales.' },
      { label: 'Descripción', required: 'yes', description: 'Motivo del ajuste.', note: 'De 3 a 120 caracteres.' },
    ],
    tips: [
      'Los cobros se esperan en el vencimiento más el atraso histórico promedio de cada cliente.',
      'Un saldo final en rojo indica una semana con caja negativa.',
      'Crear ajustes y guardar la foto semanal requiere un permiso especial; la foto también se guarda sola cada lunes.',
      'Un banco sin cuenta contable se muestra marcado y su saldo sale en 0.',
    ],
  },
  en: {
    title: 'Projected Cash Flow',
    purpose: 'Projects week by week (13 weeks) how much money comes in and goes out, starting from bank balances, so you can see in advance which week cash turns negative.',
    steps: [
      'Choose the Cut-off date and press Update. The projection starts with the bank balances at the cut-off.',
      'Each row is a source (customer collections, supplier payments, loans, recurring entries, payroll, project retentions, contracts and adjustments) and each column a week; anything after week 13 goes under "Later".',
      'Click an amount to see the documents that make it up.',
      'In Manual adjustments add an expected inflow or outflow the system does not know (for example a partner loan) by choosing the Monday of the week.',
      'Press Save today\'s snapshot to store the week\'s projection; Projected vs actual compares it with what really happened.',
      'Use Print or Excel to get the report.',
    ],
    fields: [
      { label: 'Cut-off date', required: 'yes', description: 'Date from which the projection starts; it defines week 1.', note: 'Shown in the company date format.' },
      { label: 'Week (Monday)', required: 'yes', description: 'Monday of the manual adjustment week.', note: 'Only Mondays are accepted.' },
      { label: 'Type', required: 'yes', description: 'Inflow or outflow.', note: '' },
      { label: 'Amount', required: 'yes', description: 'Adjustment value, greater than 0.', note: 'Up to 2 decimals.' },
      { label: 'Description', required: 'yes', description: 'Reason for the adjustment.', note: '3 to 120 characters.' },
    ],
    tips: [
      'Collections are expected at the due date plus each customer\'s average historical delay.',
      'A closing balance in red marks a week with negative cash.',
      'Creating adjustments and saving the weekly snapshot requires a special permission; the snapshot is also saved automatically every Monday.',
      'A bank with no ledger account is shown flagged and its balance is 0.',
    ],
  },
};
