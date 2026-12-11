// Ayuda de Activos Fijos > Reportes. Las reglas son las de reportRequestRules.js y useReports.js, y las del back (ReportsService, SPEC v2-146-sr).
export default {
  es: {
    title: 'Reportes de Activos Fijos',
    purpose: 'Consulta, imprime o exporta a Excel el listado de activos fijos y el resumen de depreciación. Los datos salen siempre de lo guardado en el sistema.',
    steps: [
      'Elija la categoría: Reporte de Activos o Reporte de Depreciaciones.',
      'En Reporte de Activos escoja el tipo: Por Tipo de Activo, Por Asignación, Por Departamento, Historial de Asignación o Valor Total de Activos.',
      'Si el tipo lo permite, elija el filtro (Tipo de Activo, Asignar a o Departamento) y pulse Actualizar.',
      'Revise la tabla en pantalla.',
      'Pulse Imprimir para el PDF (se abre en el visor) o Exportar para descargar el Excel.',
    ],
    fields: [
      { label: 'Tipo de Activo', required: 'no', description: 'Filtro de Por Tipo de Activo. Vacío trae todos los tipos.' },
      { label: 'Asignar a', required: 'no', description: 'Filtro de Por Asignación: responsable. Vacío trae todos.' },
      { label: 'Departamento', required: 'no', description: 'Filtro de Por Departamento. Vacío trae todos.' },
    ],
    tips: [
      'Por Tipo de Activo, Por Asignación y Por Departamento muestran el valor de ingreso y el valor en libros; el primero también la depreciación acumulada.',
      'Historial de Asignación muestra cada asignación con su estado y fecha de cierre; Valor Total de Activos resume cantidad y valores por tipo.',
      'Reporte de Depreciaciones es un resumen por activo con valor aplicado y valor en libros.',
      'Los reportes por asignación o departamento toman la asignación vigente (aplicada y sin cierre).',
    ],
  },
  en: {
    title: 'Fixed Assets Reports',
    purpose: 'View, print or export to Excel the fixed assets list and the depreciation summary. Data always comes from what is saved in the system.',
    steps: [
      'Choose the category: Assets Report or Depreciation Report.',
      'In Assets Report pick the type: By Asset Type, By Assignment, By Department, Assignment History or Total Assets Value.',
      'If the type allows it, choose the filter (Asset Type, Assign to or Department) and press Update.',
      'Review the table on screen.',
      'Press Print for the PDF (opens in the viewer) or Export to download the Excel file.',
    ],
    fields: [
      { label: 'Asset Type', required: 'no', description: 'Filter of By Asset Type. Empty returns all types.' },
      { label: 'Assign to', required: 'no', description: 'Filter of By Assignment: responsible. Empty returns all.' },
      { label: 'Department', required: 'no', description: 'Filter of By Department. Empty returns all.' },
    ],
    tips: [
      'By Asset Type, By Assignment and By Department show the entry value and book value; the first also shows accumulated depreciation.',
      'Assignment History shows each assignment with its status and closing date; Total Assets Value summarizes quantity and values by type.',
      'Depreciation Report is a per-asset summary with applied value and book value.',
      'Reports by assignment or department use the effective assignment (applied and not closed).',
    ],
  },
};
