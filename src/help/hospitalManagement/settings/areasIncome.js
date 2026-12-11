// Ayuda de Hospital > Ajustes > Áreas de Ingreso. Reglas de hospitalCatalogRules.js y del back (modules/hospital/settings, HospitalCatalogDTO/Service).
export default {
  es: {
    title: 'Áreas de Ingreso',
    purpose: 'Catálogo de las áreas por donde ingresa un paciente al hospital (por ejemplo Emergencia o Consulta externa). Se elige al abrir un evento.',
    steps: [
      'Escriba el nombre del área.',
      'Pulse Guardar. El área aparece en la tabla de la derecha.',
      'Para cambiar una, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Para dejar de usarla sin eliminarla, desmarque Activo.',
      'Pulse Nuevo para empezar otra área.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre del área de ingreso.', note: 'De 3 a 45 caracteres. No puede repetirse.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado el área sigue existiendo pero ya no se ofrece al abrir eventos.' },
    ],
    tips: [
      'Un área que ya se usa en eventos no se puede eliminar; desactívela con Activo.',
    ],
  },
  en: {
    title: 'Areas of Income',
    purpose: 'Catalog of the areas through which a patient enters the hospital (for example Emergency or Outpatient). It is chosen when an event is opened.',
    steps: [
      'Enter the name of the area.',
      'Press Save. The area shows in the table on the right.',
      'To change one, press the pencil on its row, edit and save again.',
      'To stop using it without deleting it, uncheck Active.',
      'Press New to start another area.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the income area.', note: '3 to 45 characters. It cannot be repeated.' },
      { label: 'Active', required: 'no', description: 'When unchecked the area still exists but is no longer offered when opening events.' },
    ],
    tips: [
      'An area already used in events cannot be deleted; deactivate it with Active.',
    ],
  },
};
