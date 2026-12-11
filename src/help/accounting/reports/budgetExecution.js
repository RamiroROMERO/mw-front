// Ayuda de Contabilidad > Reportes > Presupuesto Ejecutado. Reglas de budgetExecutionRules.js y de BudgetExecution del back.
export default {
  es: {
    title: 'Presupuesto Ejecutado',
    purpose: 'Compara el presupuesto definido en la Estructura de Presupuesto contra lo realmente ejecutado en la contabilidad, línea por línea, para un mes o un rango de meses de un año.',
    steps: [
      'Elija el modo: Por Mes o Rango de Meses.',
      'Escriba el Año y elija el Mes (o, en rango, el mes Desde y el mes Hasta).',
      'Pulse Buscar para ver el comparativo en pantalla.',
      'Pulse Imprimir para el PDF en el visor (con Solo resumen (PDF) marcado sale solo el resumen) o Exportar XLS para Excel.',
    ],
    fields: [
      { label: 'Año', required: 'yes', description: 'Año del presupuesto a comparar.', note: 'Número de 4 dígitos entre 2000 y 2100.' },
      { label: 'Mes', required: 'yes', description: 'Mes a comparar (en Por Mes) o mes inicial (en Rango de Meses).', note: 'Del 1 al 12; en rango no puede ser mayor al mes final.' },
      { label: 'Hasta', required: 'conditional', description: 'Mes final del rango.', note: 'Solo en Rango de Meses; del 1 al 12.' },
      { label: 'Solo resumen (PDF)', required: 'no', description: 'En la impresión, muestra solo los totales y no el detalle.' },
    ],
    tips: [
      'El ejecutado de cada línea Detalle sale de las cuentas enlazadas en la Estructura de Presupuesto; sin cuentas enlazadas la línea sale en cero.',
      'El % ejecutado es ejecutado dividido entre presupuesto por 100. El movimiento excluye las partidas de cierre contable.',
      'Se avisa de cuentas enlazadas que ya no existen o con tipo no reconocido.',
      'Solo muestra información: no modifica nada.',
    ],
  },
  en: {
    title: 'Budget Execution',
    purpose: 'Compares the budget defined in the Budget Structure against what was actually executed in accounting, line by line, for a month or a range of months of a year.',
    steps: [
      'Choose the mode: By Month or Month Range.',
      'Type the Year and choose the Month (or, in range, the From month and the To month).',
      'Press Search to see the comparison on screen.',
      'Press Print for the PDF in the viewer (with Summary only (PDF) checked only the summary is printed) or Export XLS for Excel.',
    ],
    fields: [
      { label: 'Year', required: 'yes', description: 'Year of the budget to compare.', note: '4-digit number between 2000 and 2100.' },
      { label: 'Month', required: 'yes', description: 'Month to compare (By Month) or start month (Month Range).', note: '1 to 12; in a range it cannot be after the end month.' },
      { label: 'To', required: 'conditional', description: 'End month of the range.', note: 'Only in Month Range; 1 to 12.' },
      { label: 'Summary only (PDF)', required: 'no', description: 'In the printout, shows only the totals and not the detail.' },
    ],
    tips: [
      'The executed amount of each Detail line comes from the accounts linked in the Budget Structure; with no linked accounts the line shows zero.',
      'Executed % is executed divided by budget times 100. Movement excludes accounting closing entries.',
      'It warns about linked accounts that no longer exist or have an unrecognized type.',
      'It only shows information: it changes nothing.',
    ],
  },
};
