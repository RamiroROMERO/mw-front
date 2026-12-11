// Ayuda de Impuestos > Ajustes > Periodos Fiscales. Reglas de fiscalPeriodRules.js y FiscalPeriodService (mw-back).
export default {
  es: {
    title: 'Periodos Fiscales',
    purpose: 'Define los períodos fiscales de la empresa (normalmente un año) y marca cuál es el período en curso. El período actual es el que usan los reportes de impuestos.',
    steps: [
      'Escriba el Período (por ejemplo 2026) y elija Fecha Inicio y Fecha Final.',
      'Marque Período Actual si es el que está en curso y deje marcado Activo.',
      'Pulse Guardar. El período aparece en la tabla.',
      'Para cambiar uno, pulse Editar en su fila, modifique y guarde.',
      'Para dejar de usar uno, pulse Eliminar en su fila: en realidad lo desactiva (no se borra).',
      'Pulse Nuevo para empezar otro período.',
    ],
    fields: [
      { label: 'Período', required: 'yes', description: 'Nombre del período fiscal.', note: 'Máximo 10 caracteres. No puede repetirse el nombre de otro período.' },
      { label: 'Período Actual', required: 'no', description: 'Marca el período fiscal en curso.', note: 'Solo uno puede ser el actual: marcar este desmarca el anterior. Un período inactivo no puede ser el actual.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primer día del período.', note: 'Debe ser una fecha válida.' },
      { label: 'Fecha Final', required: 'yes', description: 'Último día del período.', note: 'No puede ser menor que la fecha de inicio.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado el período queda fuera de uso.' },
    ],
    tips: [
      'Dos períodos activos no pueden traslaparse en sus fechas.',
      'Eliminar solo desactiva el período; no existe el borrado definitivo.',
    ],
  },
  en: {
    title: 'Fiscal Periods',
    purpose: 'Defines the company fiscal periods (normally one year) and marks which one is current. The current period is the one used by the tax reports.',
    steps: [
      'Enter the Period (for example 2026) and choose Start Date and End Date.',
      'Check Current Period if it is the one in progress and leave Active checked.',
      'Press Save. The period shows in the table.',
      'To change one, press Edit on its row, modify and save.',
      'To stop using one, press Delete on its row: it actually deactivates it (it is not removed).',
      'Press New to start another period.',
    ],
    fields: [
      { label: 'Period', required: 'yes', description: 'Name of the fiscal period.', note: 'Maximum 10 characters. The name of another period cannot be repeated.' },
      { label: 'Current Period', required: 'no', description: 'Marks the fiscal period in progress.', note: 'Only one can be current: checking this one unchecks the previous. An inactive period cannot be current.' },
      { label: 'Start Date', required: 'yes', description: 'First day of the period.', note: 'Must be a valid date.' },
      { label: 'End Date', required: 'yes', description: 'Last day of the period.', note: 'Cannot be before the start date.' },
      { label: 'Active', required: 'no', description: 'When unchecked the period is out of use.' },
    ],
    tips: [
      'Two active periods cannot overlap in their dates.',
      'Delete only deactivates the period; there is no permanent deletion.',
    ],
  },
};
