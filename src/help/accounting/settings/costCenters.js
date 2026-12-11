// Ayuda de Contabilidad > Ajustes > Centros de Costo. Reglas de costCenterCatalogRules.js y del back (modules/accounting/costCenters).
export default {
  es: {
    title: 'Centros de Costo',
    purpose: 'Administra las dimensiones de análisis (por ejemplo Departamento o Sucursal) y los centros de costo de cada una. Si la empresa activa el control de centros de costo, cada línea de ingresos, costos o gastos debe llevar un centro de cada dimensión.',
    steps: [
      'En el formulario de Dimensiones escriba Código y Nombre y pulse Guardar.',
      'Pulse Ver centros en la fila de una dimensión para ver y administrar sus centros.',
      'Agregue o edite centros con Código, Nombre y Activo, y pulse Guardar.',
      'Use Editar o Eliminar en cada fila; Nuevo limpia el formulario.',
      'Pulse Partidas sin centro de costo para consultar por fechas las líneas que aún no tienen centro y exportarlas a Excel.',
    ],
    fields: [
      { label: 'Código', required: 'yes', description: 'Código de la dimensión o del centro; se guarda en mayúsculas.', note: 'Dimensión: de 1 a 3 letras o números. Centro: de 1 a 10 caracteres entre letras, números, punto, guion y guion bajo.' },
      { label: 'Nombre', required: 'yes', description: 'Nombre de la dimensión o del centro.', note: 'Entre 3 y 120 caracteres.' },
      { label: 'Activo', required: 'no', description: 'Si lo desmarca ya no se ofrece al contabilizar documentos.' },
      { label: 'Fecha Inicio', required: 'conditional', description: 'Inicio del rango en Partidas sin centro de costo.', note: 'Se usa para consultar y exportar el control.' },
      { label: 'Hasta', required: 'conditional', description: 'Fin del rango en Partidas sin centro de costo.' },
    ],
    tips: [
      'Un código no puede repetirse dentro del mismo catálogo.',
      'El control obligatorio de centros se activa en Información de la Empresa > Opciones internas.',
      'Para crear, editar o eliminar necesita el permiso de la pantalla.',
    ],
  },
  en: {
    title: 'Cost Centers',
    purpose: 'Manages the analysis dimensions (for example Department or Branch) and the cost centers of each one. If the company enables cost center control, every income, cost or expense line must carry a center of each dimension.',
    steps: [
      'In the Dimensions form enter Code and Name and press Save.',
      'Press View centers on a dimension row to see and manage its centers.',
      'Add or edit centers with Code, Name and Active, and press Save.',
      'Use Edit or Delete on each row; New clears the form.',
      'Press Entries without cost center to query by dates the lines that still have no center and export them to Excel.',
    ],
    fields: [
      { label: 'Code', required: 'yes', description: 'Dimension or center code; saved in uppercase.', note: 'Dimension: 1 to 3 letters or numbers. Center: 1 to 10 characters among letters, numbers, dot, dash and underscore.' },
      { label: 'Name', required: 'yes', description: 'Name of the dimension or center.', note: 'Between 3 and 120 characters.' },
      { label: 'Active', required: 'no', description: 'If unchecked it is no longer offered when posting documents.' },
      { label: 'Start Date', required: 'conditional', description: 'Start of the range in Entries without cost center.', note: 'Used to query and export the control.' },
      { label: 'End Date', required: 'conditional', description: 'End of the range in Entries without cost center.' },
    ],
    tips: [
      'A code cannot be repeated within the same catalog.',
      'Mandatory center control is enabled in Company Information > Internal options.',
      'You need the screen permission to create, edit or delete.',
    ],
  },
};
