// Ayuda de Proyectos > Reportes > Reportes de Proyectos. Las reglas son las de projectReportRules.js y las del back (ProjectReportService, SPEC v2-177-sr).
export default {
  es: {
    title: 'Reportes de Proyectos',
    purpose: 'Consulta, imprime o exporta a Excel el estado, los movimientos y el avance de los proyectos: presupuesto, comprometido, ejecutado y disponible, y, para proyectos externos, estimaciones, WIP y retenciones.',
    steps: [
      'Elija el Reporte (tipo) de la lista.',
      'Complete los filtros que pida ese tipo: Proyecto, Desde y Hasta, o Al (fecha de corte).',
      'Pulse Buscar para ver el resultado en pantalla.',
      'Pulse Imprimir para el PDF (se abre en el visor) o Exportar XLS para descargar el Excel.',
    ],
    fields: [
      { label: 'Reporte', required: 'yes', description: 'Tipo de reporte. Cada tipo muestra solo los filtros que usa.' },
      { label: 'Proyecto', required: 'conditional', description: 'Proyecto a consultar.', note: 'Obligatorio en Estado del Proyecto, Movimientos del Proyecto y Estimaciones del Proyecto.' },
      { label: 'Desde', required: 'no', description: 'Inicio del rango de fechas de los movimientos.', note: 'Solo en Movimientos del Proyecto; el rango es opcional, pero si indica una fecha debe indicar las dos.' },
      { label: 'Hasta', required: 'no', description: 'Fin del rango de fechas de los movimientos.', note: 'No puede ser anterior a Desde; el rango máximo es de unos 10 años (3660 días).' },
      { label: 'Al (fecha de corte)', required: 'no', description: 'Fecha a la que se calculan los saldos.', note: 'Solo en Obra en Proceso (WIP) y WIP por Rubro; vacía = hasta hoy.' },
    ],
    tips: [
      'Estado del Proyecto: presupuesto, comprometido, ejecutado y disponible por rubro. Un disponible negativo es sobregiro y se resalta en rojo.',
      'Movimientos del Proyecto: documentos imputados al proyecto. Listado de Proyectos: todos los proyectos con su estado y presupuesto.',
      'Estimaciones del Proyecto y Proyectos Externos: avance, contrato y cobro de los proyectos con cliente.',
      'Obra en Proceso (WIP): avance costo a costo, devengado y facturación de más o de menos; WIP por Rubro lo desglosa por rubro.',
      'Retenciones de Garantía por Liberar: retenciones pendientes de proyectos cerrados.',
    ],
  },
  en: {
    title: 'Project Reports',
    purpose: 'View, print or export to Excel the status, movements and progress of projects: budget, committed, executed and available, and, for external projects, estimates, WIP and retentions.',
    steps: [
      'Choose the Report (type) from the list.',
      'Fill in the filters that type asks for: Project, From and To, or As of (cutoff date).',
      'Press Search to see the result on screen.',
      'Press Print for the PDF (opens in the viewer) or Export XLS to download the Excel file.',
    ],
    fields: [
      { label: 'Report', required: 'yes', description: 'Report type. Each type shows only the filters it uses.' },
      { label: 'Project', required: 'conditional', description: 'Project to query.', note: 'Required in Project Statement, Project Movements and Project Estimates.' },
      { label: 'From', required: 'no', description: 'Start of the movements date range.', note: 'Only in Project Movements; the range is optional, but if you enter one date you must enter both.' },
      { label: 'To', required: 'no', description: 'End of the movements date range.', note: 'Cannot be earlier than From; maximum range is about 10 years (3660 days).' },
      { label: 'As of (cutoff date)', required: 'no', description: 'Date balances are calculated to.', note: 'Only in Work in Progress (WIP) and WIP by Rubric; empty = up to today.' },
    ],
    tips: [
      'Project Statement: budget, committed, executed and available by rubric. A negative available amount is an overrun and is highlighted in red.',
      'Project Movements: documents charged to the project. Project List: all projects with their status and budget.',
      'Project Estimates and External Projects: progress, contract and collection of customer projects.',
      'Work in Progress (WIP): cost-to-cost progress, earned amount and over/under billing; WIP by Rubric breaks it down by rubric.',
      'Warranty Retentions to Release: pending retentions of closed projects.',
    ],
  },
};
