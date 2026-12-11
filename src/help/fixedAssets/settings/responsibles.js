// Ayuda de Activos Fijos > Ajustes > Responsables. Las reglas son las de responsibleRules.js y las del back (ResponsibleDTO, SPEC v2-140-sr).
export default {
  es: {
    title: 'Responsables de Activos',
    purpose: 'Es el catálogo de las personas a quienes se asignan los activos fijos. Cada responsable pertenece a un departamento (área). Se usa después en la pantalla Asignación de Activos.',
    steps: [
      'Elija el Area del responsable.',
      'Escriba su nombre completo.',
      'Pulse Guardar. El responsable aparece en la tabla.',
      'Para cambiar uno, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Pulse Nuevo para empezar otro.',
    ],
    fields: [
      { label: 'Area', required: 'yes', description: 'Departamento al que pertenece el responsable.', note: 'Debe ser un área de facturación activa.' },
      { label: 'Nombre', required: 'yes', description: 'Nombre del responsable.', note: 'De 10 a 50 caracteres.' },
      { label: 'Activo', required: 'no', description: 'Si se desmarca, el responsable ya no se ofrece al asignar activos.' },
    ],
    tips: [
      'Un responsable que ya tiene asignaciones no se puede eliminar; desmárquelo como Activo.',
    ],
  },
  en: {
    title: 'Asset Responsibles',
    purpose: 'Catalog of the people fixed assets are assigned to. Each responsible belongs to a department (area). It is later used in the Asset Assignment screen.',
    steps: [
      'Choose the responsible\'s Area.',
      'Type the full name.',
      'Press Save. The responsible shows in the table.',
      'To change one, press the pencil on its row, edit and save again.',
      'Press New to start another.',
    ],
    fields: [
      { label: 'Area', required: 'yes', description: 'Department the responsible belongs to.', note: 'Must be an active billing area.' },
      { label: 'Name', required: 'yes', description: 'Name of the responsible.', note: '10 to 50 characters.' },
      { label: 'Active', required: 'no', description: 'When unchecked the responsible is no longer offered when assigning assets.' },
    ],
    tips: [
      'A responsible that already has assignments cannot be deleted; uncheck Active.',
    ],
  },
};
