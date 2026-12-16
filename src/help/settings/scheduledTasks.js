// Ayuda de Ajustes > Tareas Programadas (SPEC v2-200-sr). Reglas de scheduledTasksRules.js y del ejecutor del back.
export default {
  es: {
    title: 'Tareas Programadas',
    purpose: 'Muestra las tareas que el sistema ejecuta solo (cada día o cada mes), cuándo corren, cuál fue su último resultado y permite configurarlas, ejecutarlas a mano y revisar su historial. Cada tarea se ejecuta una sola vez por periodo, aunque haya varios servidores.',
    steps: [
      'Revise la tabla: Estado indica si el periodo actual está Pendiente, En ejecución, Correcto o Fallido.',
      'Pulse Configurar para habilitar la tarea o cambiar su hora, día, intentos y espera entre reintentos.',
      'Pulse Ejecutar ahora para correrla de inmediato; opcionalmente indique el Periodo.',
      'Pulse Historial para ver cada intento: periodo, número de intento, estado, quién la inició y el detalle o el error.',
    ],
    fields: [
      { label: 'Tarea habilitada', required: 'no', description: 'Si está apagada, no se ejecuta sola; sí se puede ejecutar a mano.' },
      { label: 'Hora de ejecución (0 a 23)', required: 'yes', description: 'Hora del servidor a partir de la cual corre.' },
      { label: 'Día del mes (1 a 28)', required: 'conditional', description: 'Solo en tareas mensuales: día desde el cual corre cada mes.' },
      { label: 'Intentos máximos (1 a 10)', required: 'yes', description: 'Cuántas veces se reintenta si falla en el mismo periodo.' },
      { label: 'Minutos entre reintentos (1 a 1440)', required: 'yes', description: 'Espera antes de reintentar una tarea fallida.' },
      { label: 'Periodo (opcional)', required: 'no', description: 'Se elige en un calendario (mes y año en tareas mensuales; día en diarias, con el formato de fecha de la empresa); vacío usa el periodo actual.', note: 'No puede ser un periodo futuro.' },
      { label: 'Volver a ejecutar aunque el periodo ya esté correcto', required: 'no', description: 'Solo aparece con el permiso especial de re-ejecución; crea un nuevo intento del periodo.' },
    ],
    tips: [
      'Una tarea Correcta no se vuelve a ejecutar en su periodo salvo con el permiso de re-ejecución.',
      'Si un servidor se cae a mitad de una tarea, otro la retoma pasado el tiempo de espera.',
      'Las horas son las del servidor.',
    ],
  },
  en: {
    title: 'Scheduled Tasks',
    purpose: 'Shows the tasks the system runs by itself (daily or monthly), when they run and their last result, and lets you configure them, run them by hand and review their history. Each task runs only once per period, even with several servers.',
    steps: [
      'Review the table: State shows whether the current period is Pending, Running, Successful or Failed.',
      'Click Configure to enable the task or change its hour, day, attempts and wait between retries.',
      'Click Run now to run it immediately; optionally enter the Period.',
      'Click History to see every attempt: period, attempt number, state, who started it and the detail or error.',
    ],
    fields: [
      { label: 'Task enabled', required: 'no', description: 'If off, it does not run by itself; it can still be run by hand.' },
      { label: 'Run hour (0 to 23)', required: 'yes', description: 'Server hour from which it runs.' },
      { label: 'Day of the month (1 to 28)', required: 'conditional', description: 'Monthly tasks only: day from which it runs each month.' },
      { label: 'Maximum attempts (1 to 10)', required: 'yes', description: 'How many times it is retried if it fails in the same period.' },
      { label: 'Minutes between retries (1 to 1440)', required: 'yes', description: 'Wait before retrying a failed task.' },
      { label: 'Period (optional)', required: 'no', description: 'Picked from a calendar (month and year for monthly tasks; day for daily ones, in the company date format); empty uses the current period.', note: 'It cannot be a future period.' },
      { label: 'Run again even if the period is already successful', required: 'no', description: 'Only shown with the special re-run permission; it creates a new attempt for the period.' },
    ],
    tips: [
      'A Successful task does not run again in its period unless you have the re-run permission.',
      'If a server goes down mid-task, another one picks it up after the wait time.',
      'Hours are the server hours.',
    ],
  },
};
