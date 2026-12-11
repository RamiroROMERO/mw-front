// Ayuda de Hospital > Ajustes > Razones de Ingreso. Reglas de hospitalCatalogRules.js y del back (modules/hospital/settings, HospitalCatalogDTO/Service).
export default {
  es: {
    title: 'Razones de Ingreso',
    purpose: 'Catálogo de los motivos por los que un paciente ingresa al hospital. Se elige al abrir un evento.',
    steps: [
      'Escriba el nombre de la razón de ingreso.',
      'Pulse Guardar. La razón aparece en la tabla de la derecha.',
      'Para cambiar una, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Para dejar de usarla sin eliminarla, desmarque Activo.',
      'Pulse Nuevo para empezar otra razón.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre de la razón de ingreso.', note: 'De 3 a 45 caracteres. No puede repetirse.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado la razón sigue existiendo pero ya no se ofrece al abrir eventos.' },
    ],
    tips: [
      'Una razón que ya se usa en eventos no se puede eliminar; desactívela con Activo.',
    ],
  },
  en: {
    title: 'Reasons for Admission',
    purpose: 'Catalog of the reasons why a patient is admitted to the hospital. It is chosen when an event is opened.',
    steps: [
      'Enter the name of the admission reason.',
      'Press Save. The reason shows in the table on the right.',
      'To change one, press the pencil on its row, edit and save again.',
      'To stop using it without deleting it, uncheck Active.',
      'Press New to start another reason.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the admission reason.', note: '3 to 45 characters. It cannot be repeated.' },
      { label: 'Active', required: 'no', description: 'When unchecked the reason still exists but is no longer offered when opening events.' },
    ],
    tips: [
      'A reason already used in events cannot be deleted; deactivate it with Active.',
    ],
  },
};
