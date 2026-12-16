// Ayuda de Contabilidad > Ajustes > Partidas Recurrentes. Reglas de recurringRules.js y de RecurringItemDTO del back.
export default {
  es: {
    title: 'Partidas Recurrentes',
    purpose: 'Permite guardar plantillas de partidas contables que se repiten (alquileres, depreciaciones, provisiones). Después, en Partidas de Diario, se cargan con un clic en lugar de digitarlas cada vez.',
    steps: [
      'Escriba el Nombre, el Día de Ejecución y la Descripción de la plantilla.',
      'En Agregar Item elija la Cuenta Contable, escriba la sinopsis (referencia del renglón) y el valor en Debe o en Haber; pulse Agregar.',
      'Repita hasta que la plantilla cuadre (total del Debe igual al total del Haber).',
      'Pulse Guardar. Para cambiar una plantilla existente use Buscar, modifique y guarde de nuevo.',
      'Pulse Nuevo para empezar otra plantilla y Eliminar para borrar la que tiene cargada (pide confirmación).',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre de la plantilla.', note: 'Máximo 80 caracteres.' },
      { label: 'Día de Ejecución', required: 'yes', description: 'Día del mes en que normalmente se registra la partida.', note: 'Número entero entre 1 y 31.' },
      { label: 'Descripción', required: 'yes', description: 'Descripción general de la partida.' },
      { label: 'Habilitado', required: 'no', description: 'Si lo desmarca la plantilla deja de ofrecerse en Partidas de Diario.' },
      { label: 'Contabilizar automáticamente', required: 'no', description: 'Si lo marca, la tarea programada contabiliza la plantilla sola el día de ejecución. Viene desmarcado.', note: 'Respeta períodos cerrados y cuentas bloqueadas.' },
      { label: 'Cuenta Contable', required: 'yes', description: 'Cuenta de cada línea del detalle.', note: 'Debe existir, estar activa y ser de movimiento; si está bloqueada el sistema rechaza la plantilla.' },
      { label: 'Referencia', required: 'yes', description: 'Sinopsis o texto del renglón; sin ella no se puede agregar la línea.', note: 'Máximo 50 caracteres.' },
      { label: 'Debe', required: 'conditional', description: 'Valor al debe de la línea.', note: 'Número no negativo con máximo 2 decimales. Debe llenar Debe o Haber: una línea en cero no se agrega.' },
      { label: 'Haber', required: 'conditional', description: 'Valor al haber de la línea.', note: 'Mismas reglas que Debe.' },
    ],
    tips: [
      'No se puede guardar una plantilla sin detalle, con más de 500 líneas ni descuadrada.',
      'Use Actualizar Items al editar una línea del detalle desde el modal Editar Línea.',
      'Para guardar o eliminar necesita el permiso de la pantalla con esas acciones.',
    ],
  },
  en: {
    title: 'Recurring Items',
    purpose: 'Lets you store templates of journal entries that repeat (rent, depreciation, provisions). Later, in Daily Items, they are loaded with one click instead of typing them every time.',
    steps: [
      'Enter the template Name, Run Day and Description.',
      'In Add Item choose the Ledger Account, type the reference and the amount in Debit or Credit; press Add.',
      'Repeat until the template balances (total Debit equals total Credit).',
      'Press Save. To change an existing template use Search, edit and save again.',
      'Press New to start another template and Delete to remove the one loaded (asks for confirmation).',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the template.', note: 'Maximum 80 characters.' },
      { label: 'Run Day', required: 'yes', description: 'Day of the month the entry is normally posted.', note: 'Whole number between 1 and 31.' },
      { label: 'Description', required: 'yes', description: 'General description of the entry.' },
      { label: 'Enabled', required: 'no', description: 'If unchecked the template is no longer offered in Daily Items.' },
      { label: 'Post automatically', required: 'no', description: 'If checked, the scheduled task posts the template by itself on the run day. Unchecked by default.', note: 'Respects closed periods and locked accounts.' },
      { label: 'Ledger Account', required: 'yes', description: 'Account of each detail line.', note: 'It must exist, be active and be a posting account; if it is locked the system rejects the template.' },
      { label: 'Reference', required: 'yes', description: 'Reference text of the line; the line cannot be added without it.', note: 'Maximum 50 characters.' },
      { label: 'Debit', required: 'conditional', description: 'Debit amount of the line.', note: 'Non-negative number with max 2 decimals. Fill Debit or Credit: a zero line is not added.' },
      { label: 'Credit', required: 'conditional', description: 'Credit amount of the line.', note: 'Same rules as Debit.' },
    ],
    tips: [
      'A template cannot be saved without detail, with more than 500 lines or unbalanced.',
      'Use Update Items after editing a detail line from the Edit Line modal.',
      'You need the screen permission for save and delete.',
    ],
  },
};
