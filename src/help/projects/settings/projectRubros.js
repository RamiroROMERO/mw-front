// Ayuda de Proyectos > Ajustes > Rubros. Las reglas son las de rubroRules.js y las del back (RubroDTO / ProjectRubroService, SPEC v2-177-sr parte D).
export default {
  es: {
    title: 'Rubros de Proyectos',
    purpose: 'Es el catálogo de rubros (materiales, mano de obra, equipo, etc.) con que se presupuestan y se clasifican los costos de los proyectos.',
    steps: [
      'Escriba el código y el nombre del rubro.',
      'Pulse Guardar. El rubro aparece en la tabla.',
      'Para cambiar uno, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Para darlo de baja, pulse el bote de basura de su fila y confirme.',
      'Pulse Nuevo para empezar otro rubro.',
    ],
    fields: [
      { label: 'Código', required: 'yes', description: 'Código corto del rubro.', note: 'Hasta 10 caracteres, sin espacios; se guarda en mayúsculas. No se puede cambiar una vez creado el rubro.' },
      { label: 'Nombre', required: 'yes', description: 'Nombre del rubro.', note: 'De 3 a 80 caracteres.' },
      { label: 'Activo', required: 'no', description: 'Si se desmarca, el rubro ya no se ofrece al presupuestar ni al imputar documentos.' },
    ],
    tips: [
      'Un rubro que ya se usa en presupuestos o documentos no se puede eliminar; desmárquelo como Activo.',
      'Los rubros se eligen después en el presupuesto del proyecto y en los documentos que se imputan a un proyecto.',
    ],
  },
  en: {
    title: 'Project Rubrics',
    purpose: 'Catalog of rubrics (materials, labor, equipment, etc.) used to budget and classify project costs.',
    steps: [
      'Enter the rubric code and name.',
      'Press Save. The rubric shows in the table.',
      'To change one, press the pencil on its row, edit and save again.',
      'To remove one, press the trash can on its row and confirm.',
      'Press New to start another rubric.',
    ],
    fields: [
      { label: 'Code', required: 'yes', description: 'Short code of the rubric.', note: 'Up to 10 characters, no spaces; saved in uppercase. It cannot be changed once the rubric is created.' },
      { label: 'Name', required: 'yes', description: 'Name of the rubric.', note: '3 to 80 characters.' },
      { label: 'Active', required: 'no', description: 'When unchecked the rubric is no longer offered when budgeting or charging documents.' },
    ],
    tips: [
      'A rubric already used in budgets or documents cannot be deleted; uncheck Active.',
      'Rubrics are later chosen in the project budget and in documents charged to a project.',
    ],
  },
};
