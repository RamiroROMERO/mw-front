// Ayuda de Contabilidad > Ajustes > Estructura de Presupuesto. Reglas de budgetRules.js y de BudgetLineDTO del back.
export default {
  es: {
    title: 'Estructura de Presupuesto',
    purpose: 'Define la hoja de presupuesto mensual de la empresa: una sola hoja, válida para cualquier año, formada por líneas (títulos, detalles, totales y acumulados). Las líneas de detalle se enlazan a cuentas contables para poder compararlas luego con lo ejecutado.',
    steps: [
      'Pulse Nueva línea, escriba la Descripción y elija el Tipo (Titulo, Detalle, Total o Acumulado).',
      'En una línea Detalle elija la acción (Suma o Resta) y digite el monto de cada mes.',
      'Pulse Guardar. Para enlazar cuentas contables a un Detalle, guárdelo primero y use Agregar cuentas.',
      'En el modal de cuentas marque las que correspondan y pulse Enlazar seleccionadas.',
      'Use Subir y Bajar para cambiar el orden de las líneas; use Editar o Eliminar en cada fila.',
      'Pulse Exportar para bajar la hoja a Excel.',
    ],
    fields: [
      { label: 'Descripción', required: 'yes', description: 'Texto de la línea de presupuesto.', note: 'Máximo 200 caracteres.' },
      { label: 'Tipo', required: 'yes', description: 'Titulo reinicia la sección; Detalle lleva montos y cuentas; Total suma la sección; Acumulado lleva el corrido con signo.' },
      { label: 'Acción', required: 'conditional', description: 'Si el Detalle suma o resta al acumulado.', note: 'Solo se pide en líneas de tipo Detalle (Suma o Resta).' },
      { label: 'Enero a Diciembre', required: 'conditional', description: 'Monto presupuestado de cada mes.', note: 'Solo en líneas Detalle. Número no negativo con máximo 2 decimales; vacío cuenta como 0. En una línea nueva, al salir de Enero se copia a los meses vacíos. En Titulo, Total y Acumulado los valores se calculan solos.' },
    ],
    tips: [
      'Los Total y Acumulado se calculan y se guardan automáticamente cada vez que cambia la hoja.',
      'Solo se pueden enlazar cuentas de movimiento, activas, de Ingresos, Costos o Gastos, y que no estén ya en otra línea.',
      'Eliminar una línea también elimina sus cuentas enlazadas.',
      'Necesita permiso de la pantalla con crear, editar y eliminar según la acción; sin él verá el aviso de falta de permiso.',
    ],
  },
  en: {
    title: 'Budget Structure',
    purpose: 'Defines the company monthly budget sheet: one sheet, valid for any year, made of lines (titles, details, totals and accumulated). Detail lines are linked to ledger accounts so they can later be compared with actuals.',
    steps: [
      'Press New line, type the Description and choose the Type (Titulo, Detalle, Total or Acumulado).',
      'On a Detail line choose the action (Add or Subtract) and enter the amount for each month.',
      'Press Save. To link ledger accounts to a Detail line, save it first and use Add accounts.',
      'In the accounts modal check the ones you need and press Link selected.',
      'Use Move up and Move down to change line order; use Edit or Delete on each row.',
      'Press Export to download the sheet to Excel.',
    ],
    fields: [
      { label: 'Description', required: 'yes', description: 'Text of the budget line.', note: 'Maximum 200 characters.' },
      { label: 'Type', required: 'yes', description: 'Titulo restarts the section; Detalle holds amounts and accounts; Total adds up the section; Acumulado carries the signed running total.' },
      { label: 'Action', required: 'conditional', description: 'Whether the Detail line adds to or subtracts from the accumulated.', note: 'Only asked on Detail lines (Add or Subtract).' },
      { label: 'January to December', required: 'conditional', description: 'Budgeted amount for each month.', note: 'Detail lines only. Non-negative number, max 2 decimals; empty counts as 0. On a new line, leaving January copies it to the empty months. On Titulo, Total and Acumulado values are calculated automatically.' },
    ],
    tips: [
      'Totals and Accumulated are calculated and saved automatically every time the sheet changes.',
      'Only posting accounts that are active, of Income, Costs or Expenses type and not already linked to another line can be linked.',
      'Deleting a line also deletes its linked accounts.',
      'You need the screen permission for create, edit and delete as applicable; otherwise a no-permission notice is shown.',
    ],
  },
};
