export default {
  es: {
    title: 'Checklist de Cierre',
    purpose: 'Lista de tareas del cierre contable de un mes, con responsable, revisor, vencimiento y avance, más la bitácora de aperturas y cierres de módulos.',
    steps: [
      'Elija el período (AAAA-MM) y pulse "Generar checklist del mes" si aún no existe.',
      'Cada responsable inicia su tarea y la marca como hecha; un revisor distinto la marca como revisada.',
      'Las tareas con verificación automática muestran si diferidos, préstamos, conciliaciones o cierre de módulos cumplen.',
      'Use PDF o Excel para el reporte del mes y la pestaña Bitácora para ver quién abrió o cerró cada módulo.'
    ],
    fields: [
      { label: 'Período (AAAA-MM)', required: 'yes', description: 'Mes del checklist.' },
      { label: 'Responsable', required: 'no', description: 'Quien ejecuta la tarea.' },
      { label: 'Revisor', required: 'no', description: 'Quien la revisa; debe ser distinto del responsable.' },
      { label: 'Vence', required: 'no', description: 'Fecha límite, según los días de la plantilla.' },
      { label: 'Nota', required: 'no', description: 'Comentario de la tarea, hasta 300 caracteres.' }
    ],
    tips: ['Reabrir una tarea revisada requiere permiso especial.', 'La plantilla (solo quien la administra) define las tareas de los meses siguientes.']
  },
  en: {
    title: 'Close Checklist',
    purpose: 'Task list for a month-end accounting close, with responsible, reviewer, due date and progress, plus the log of module openings and closings.',
    steps: [
      'Choose the period (YYYY-MM) and press "Generate month checklist" if it does not exist yet.',
      'Each responsible starts the task and marks it done; a different reviewer marks it reviewed.',
      'Tasks with an automatic check show whether deferrals, loans, reconciliations or module closing are met.',
      'Use PDF or Excel for the month report and the Module log tab to see who opened or closed each module.'
    ],
    fields: [
      { label: 'Period (YYYY-MM)', required: 'yes', description: 'Checklist month.' },
      { label: 'Responsible', required: 'no', description: 'Who performs the task.' },
      { label: 'Reviewer', required: 'no', description: 'Who reviews it; must differ from the responsible.' },
      { label: 'Due', required: 'no', description: 'Deadline, based on the template days.' },
      { label: 'Note', required: 'no', description: 'Task comment, up to 300 characters.' }
    ],
    tips: ['Reopening a reviewed task requires a special privilege.', 'The template (managers only) defines the tasks of future months.']
  }
};
