// Ayuda de Contabilidad > Proceso > Presupuesto por Versiones. Reglas de budgetPlanningRules.js y del módulo budgetPlanning del back.
export default {
  es: {
    title: 'Presupuesto por Versiones',
    purpose: 'Arma el presupuesto anual de ingresos, costos y gastos por cuenta y mes, en versiones (original y revisadas) que pasan por aprobación. Una sola versión por año es la oficial y contra ella se compara lo real.',
    steps: [
      'Elija el Año y pulse Nueva versión; puede partir de otra versión (con un ajuste en %) o de lo real del año anterior.',
      'Abra la versión, agregue las cuentas y escriba el monto de cada mes; Guardar conserva el borrador.',
      'Enviar a aprobación guarda las líneas y deja la versión sin edición hasta que se apruebe.',
      'Con la versión aprobada, quien tenga el permiso especial la oficializa (la oficial anterior queda reemplazada) o la reabre para corregirla.',
      'Vs real compara presupuesto y real de la versión hasta el mes elegido. Desde esa ventana, PDF abre el reporte en el visor (para imprimirlo o descargarlo) y Excel lo descarga directamente.',
      'Variaciones (desde Vs real): lista las variaciones en contra de los meses ya cerrados que superan el umbral (ingresos por debajo de lo presupuestado; costos y gastos por encima). Pulse Justificar y explique cada una (10 a 500 caracteres). Quien edita el presupuesto define el Umbral (%), el Monto mínimo y el Responsable, que recibe un correo diario mientras queden variaciones sin justificar.',
      'Adjuntos: en el editor de la versión, el panel de adjuntos guarda en Drive el soporte (acta, supuestos, hoja de trabajo); aparece solo con Drive configurado.',
    ],
    fields: [
      { label: 'Año', required: 'yes', description: 'Año del presupuesto (2000 a 2100).' },
      { label: 'Nombre', required: 'yes', description: 'De 3 a 80 caracteres; único dentro del año.' },
      { label: 'Tipo', required: 'yes', description: 'Original o Revisado.' },
      { label: 'Versión base (opcional)', required: 'no', description: 'Copia las líneas de otra versión.' },
      { label: 'Ajuste % sobre la base', required: 'no', description: 'Sube o baja las líneas copiadas.' },
      { label: 'Partir de lo real del año anterior', required: 'no', description: 'Llena las líneas con lo ejecutado el año anterior.' },
    ],
    tips: ['Solo se presupuestan cuentas de movimiento de Ingresos, Costos y Gastos.', 'Una versión eliminada solo puede ser un borrador.'],
  },
  en: {
    title: 'Budget Versions',
    purpose: 'Builds the yearly income, cost and expense budget by account and month, in versions (original and revised) that go through approval. Only one version per year is official and actuals are compared against it.',
    steps: [
      'Choose the Year and press New version; you can start from another version (with a % adjustment) or from last year actuals.',
      'Open the version, add accounts and type each month amount; Save keeps the draft.',
      'Submit for approval saves the lines and locks the version until it is approved.',
      'Once approved, whoever has the special permission makes it official (the previous official one is superseded) or reopens it to fix it.',
      'Vs actual compares budget and actuals of the version up to the chosen month. From that window, PDF opens the report in the viewer (to print or download it) and Excel downloads it directly.',
      'Variances (from Vs actual): lists the adverse variances of already closed months above the threshold (income below budget; costs and expenses above it). Press Justify and explain each one (10 to 500 characters). Whoever edits the budget sets the Threshold (%), the Minimum amount and the Owner, who gets a daily email while variances remain unjustified.',
      'Attachments: in the version editor, the attachments panel stores the support (minutes, assumptions, worksheet) in Drive; it only appears when Drive is configured.',
    ],
    fields: [
      { label: 'Year', required: 'yes', description: 'Budget year (2000 to 2100).' },
      { label: 'Name', required: 'yes', description: '3 to 80 characters; unique within the year.' },
      { label: 'Type', required: 'yes', description: 'Original or Revised.' },
      { label: 'Base version (optional)', required: 'no', description: 'Copies the lines of another version.' },
      { label: 'Adjustment % over base', required: 'no', description: 'Raises or lowers the copied lines.' },
      { label: 'Start from last year actuals', required: 'no', description: 'Fills the lines with last year executed amounts.' },
    ],
    tips: ['Only movement accounts of Income, Costs and Expenses can be budgeted.', 'Only a draft version can be deleted.'],
  },
};
