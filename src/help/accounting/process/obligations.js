export default {
  es: {
    title: 'Calendario de Obligaciones',
    purpose: 'Registro general de vencimientos (seguros, permisos, alquileres, licencias y contratos) con responsable, aviso anticipado y bitácora de cumplimiento. Avisa por la campana y por correo cada mañana.',
    steps: [
      'Pulse "Nueva obligación", escriba el nombre, elija el tipo, el próximo vencimiento y con cuántos días de anticipación quiere el aviso.',
      'Si la obligación se repite (mensual, trimestral, semestral o anual), elíjalo en "Se repite": al cumplirla pasa sola al siguiente vencimiento.',
      'Cuando se cumpla, pulse "Cumplir", indique la fecha y, si aplica, el monto pagado. Una obligación que no se repite queda cerrada y puede reabrirse.',
      'Use las tarjetas de arriba para filtrar por situación y la pestaña Calendario para ver los vencimientos del mes, incluidos los proyectados.',
      'En "Detalle" ve el historial de cumplimientos y puede adjuntar la póliza, el permiso o el contrato.'
    ],
    fields: [
      { label: 'Obligación', required: 'yes', description: 'Nombre de la obligación, hasta 120 caracteres.' },
      { label: 'Tipo', required: 'yes', description: 'Seguro, permiso, alquiler, licencia, contrato u otro.' },
      { label: 'Próximo vencimiento', required: 'yes', description: 'Fecha del siguiente vencimiento; de ella se toma el día de las repeticiones.' },
      { label: 'Avisar con (días)', required: 'yes', description: 'De 0 a 365; desde ese día antes del vencimiento empieza a avisar (30 por defecto).' },
      { label: 'Se repite', required: 'no', description: 'No se repite, mensual, trimestral, semestral o anual.' },
      { label: 'Entidad (aseguradora, arrendador, institución)', required: 'no', description: 'Con quién es la obligación, hasta 120 caracteres.' },
      { label: 'Referencia (póliza, contrato)', required: 'no', description: 'Número de póliza, contrato o permiso, hasta 60 caracteres.' },
      { label: 'Monto', required: 'no', description: 'Valor esperado; mayor o igual a cero.' },
      { label: 'Responsable', required: 'no', description: 'Quien recibe el aviso. Sin responsable, lo ve todo el que tenga acceso a la pantalla.' },
      { label: 'Notas', required: 'no', description: 'Hasta 500 caracteres.' },
      { label: 'Fecha de cumplimiento', required: 'no', description: 'Al cumplir; por defecto hoy y no puede ser futura.' },
      { label: 'Monto pagado', required: 'no', description: 'Al cumplir; queda en el historial.' }
    ],
    tips: [
      'Un mes corto no desplaza el día: una obligación del día 31 vence el 28 en febrero y vuelve al 31 en marzo.',
      'Cada vencimiento solo se puede cumplir una vez; un doble clic no lo registra dos veces.',
      'El correo diario sale a las 7:00 por defecto; la hora se cambia en Ajustes > Tareas Programadas (tarea ACC_OBLIGATIONS).'
    ]
  },
  en: {
    title: 'Obligations Calendar',
    purpose: 'General register of due dates (insurance, permits, leases, licenses and contracts) with a responsible person, early warning and a fulfillment log. It warns through the bell and by email every morning.',
    steps: [
      'Press "New obligation", enter the name, choose the type, the next due date and how many days ahead you want the warning.',
      'If the obligation repeats (monthly, quarterly, semiannual or yearly), choose it in "Repeats": when fulfilled it moves to the next due date by itself.',
      'When it is fulfilled, press "Fulfill", enter the date and, if applicable, the amount paid. An obligation that does not repeat is closed and can be reopened.',
      'Use the cards at the top to filter by status and the Calendar tab to see the month due dates, including projected ones.',
      'In "Detail" you see the fulfillment history and can attach the policy, permit or contract.'
    ],
    fields: [
      { label: 'Obligation', required: 'yes', description: 'Obligation name, up to 120 characters.' },
      { label: 'Type', required: 'yes', description: 'Insurance, permit, lease, license, contract or other.' },
      { label: 'Next due date', required: 'yes', description: 'Date of the next due date; the day of the repeats is taken from it.' },
      { label: 'Warn (days ahead)', required: 'yes', description: 'From 0 to 365; the warning starts that many days before the due date (30 by default).' },
      { label: 'Repeats', required: 'no', description: 'Does not repeat, monthly, quarterly, semiannual or yearly.' },
      { label: 'Entity (insurer, lessor, institution)', required: 'no', description: 'Who the obligation is with, up to 120 characters.' },
      { label: 'Reference (policy, contract)', required: 'no', description: 'Policy, contract or permit number, up to 60 characters.' },
      { label: 'Amount', required: 'no', description: 'Expected value; greater than or equal to zero.' },
      { label: 'Responsible', required: 'no', description: 'Who receives the warning. Without one, everyone with access to the screen sees it.' },
      { label: 'Notes', required: 'no', description: 'Up to 500 characters.' },
      { label: 'Fulfillment date', required: 'no', description: 'When fulfilling; today by default and it cannot be in the future.' },
      { label: 'Amount paid', required: 'no', description: 'When fulfilling; it stays in the history.' }
    ],
    tips: [
      'A short month does not shift the day: an obligation due on the 31st falls on the 28th in February and goes back to the 31st in March.',
      'Each due date can only be fulfilled once; a double click does not record it twice.',
      'The daily email goes out at 7:00 by default; change the time in Settings > Scheduled Tasks (task ACC_OBLIGATIONS).'
    ]
  }
};
