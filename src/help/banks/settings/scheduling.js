// Ayuda de Bancos > Ajustes > Calendarización (períodos de conciliación). Reglas de BankCalendarService (mw-back) y schedulingRules.js.
export default {
  es: {
    title: 'Calendarización',
    purpose: 'Define los períodos (normalmente uno por mes) en los que se hacen las conciliaciones bancarias. Una conciliación nueva solo puede crearse sobre un período abierto.',
    steps: [
      'Escriba el año en Periodo y pulse Generar Año para crear los 12 meses (solo se crean los que falten; nacen abiertos).',
      'También puede crear un período a mano: elija Inicio y Final y pulse Guardar.',
      'Pulse Filtrar para ver en la tabla solo los períodos del año escrito en Periodo.',
      'Para cambiar un período abierto, pulse Editar en su fila, modifique y guarde.',
      'Para cerrar o reabrir un período use el botón Cerrar / Reabrir período de su fila.',
      'Pulse Nuevo para limpiar el formulario.',
    ],
    fields: [
      { label: 'Inicio', required: 'yes', description: 'Primer día del período.' },
      { label: 'Final', required: 'yes', description: 'Último día del período.' },
      { label: 'Periodo', required: 'conditional', description: 'Año (4 dígitos) que se usa para filtrar y para Generar Año.', note: 'Es obligatorio solo al usar Filtrar o Generar Año.' },
      { label: 'Cerrado', required: 'no', description: 'Estado del período: cerrado o abierto.', note: 'Un período nuevo siempre nace abierto.' },
    ],
    tips: [
      'Un período cerrado no se puede editar ni eliminar; primero debe reabrirse. Reabrirlo exige el privilegio especial de operar fuera de cierre (99.20.008).',
      'Un período que ya tiene conciliaciones no se puede eliminar.',
      'Con un período cerrado no se pueden crear ni guardar conciliaciones; sí se pueden consultar e imprimir.',
    ],
  },
  en: {
    title: 'Scheduling',
    purpose: 'Defines the periods (normally one per month) in which bank reconciliations are done. A new reconciliation can only be created on an open period.',
    steps: [
      'Type the year in Period and press Generate Year to create the 12 months (only missing ones are created; they start open).',
      'You can also create a period by hand: choose Beginning and Finale and press Save.',
      'Press Filter to show in the table only the periods of the year typed in Period.',
      'To change an open period, press Edit on its row, modify and save.',
      'To close or reopen a period use the Close / Reopen period button on its row.',
      'Press New to clear the form.',
    ],
    fields: [
      { label: 'Beginning', required: 'yes', description: 'First day of the period.' },
      { label: 'Finale', required: 'yes', description: 'Last day of the period.' },
      { label: 'Period', required: 'conditional', description: 'Year (4 digits) used to filter and to Generate Year.', note: 'Required only when using Filter or Generate Year.' },
      { label: 'Closed', required: 'no', description: 'State of the period: closed or open.', note: 'A new period is always created open.' },
    ],
    tips: [
      'A closed period cannot be edited or deleted; reopen it first. Reopening requires the special privilege to operate outside the closing (99.20.008).',
      'A period that already has reconciliations cannot be deleted.',
      'With a closed period reconciliations cannot be created or saved; they can still be viewed and printed.',
    ],
  },
};
