// Ayuda de Contabilidad > Reportes > Apertura y Cierre de Módulos. Reglas de moduleOpeningClosingRules.js y de ModuleOpeningClosingService del back.
export default {
  es: {
    title: 'Apertura y Cierre de Módulos',
    purpose: 'Controla, mes por mes, qué módulos (Bancos, Compras, Inventario, Contabilidad, etc.) aceptan documentos. Un módulo cerrado en un mes no deja crear ni cambiar documentos con fecha en ese mes, salvo a quien tenga el permiso especial.',
    steps: [
      'Escriba el Año y pulse Consultar para ver la matriz de 12 meses por módulo.',
      'Si un mes todavía no tiene período, pulse Generar para crearlo; los módulos nacen cerrados.',
      'Pulse el candado de una celda para abrir o cerrar ese módulo en ese mes, con confirmación.',
      'Use Abrir Todos o Cerrar Todos en un mes para cambiar todos sus módulos a la vez, con confirmación.',
    ],
    fields: [
      { label: 'Año', required: 'yes', description: 'Año de la matriz que se consulta.', note: 'Entre 2010 y el próximo año.' },
      { label: 'Mes', required: 'yes', description: 'Mes del período que se genera o cambia (cada columna de la matriz).' },
    ],
    tips: [
      'Si el control de cierre por módulos está desactivado en la configuración de la empresa, los períodos cerrados no bloquean documentos; la pantalla lo avisa.',
      'La fecha global de cierre de la empresa se aplica siempre y no admite excepciones.',
      'Para abrir o cerrar necesita el permiso de la pantalla con edición habilitada.',
    ],
  },
  en: {
    title: 'Module Opening and Closing',
    purpose: 'Controls, month by month, which modules (Banks, Purchases, Inventory, Accounting, etc.) accept documents. A module closed in a month does not allow creating or changing documents dated in that month, except for whoever has the special permission.',
    steps: [
      'Type the Year and press Query to see the 12-month by module matrix.',
      'If a month has no period yet, press Generate to create it; modules start closed.',
      'Press the lock of a cell to open or close that module in that month, with confirmation.',
      'Use Open All or Close All on a month to change all its modules at once, with confirmation.',
    ],
    fields: [
      { label: 'Year', required: 'yes', description: 'Year of the matrix being queried.', note: 'Between 2010 and next year.' },
      { label: 'Month', required: 'yes', description: 'Month of the period being generated or changed (each column of the matrix).' },
    ],
    tips: [
      'If module closing control is disabled in the company configuration, closed periods do not block documents; the screen warns about it.',
      'The company global closing date always applies and allows no exceptions.',
      'To open or close you need the screen permission with edit enabled.',
    ],
  },
};
