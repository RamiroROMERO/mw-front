// Ayuda de Hospital > Ajustes > Especialidades. Reglas de hospitalCatalogRules.js y del back (modules/hospital/settings, HospitalCatalogDTO/Service).
export default {
  es: {
    title: 'Especialidades',
    purpose: 'Catálogo de especialidades médicas del hospital (por ejemplo Pediatría o Cirugía). Se usan para clasificar a los especialistas.',
    steps: [
      'Escriba el nombre de la especialidad.',
      'Pulse Guardar. La especialidad aparece en la tabla de la derecha.',
      'Para cambiar una, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Para dejar de usarla sin eliminarla, desmarque Activo.',
      'Pulse Nuevo para empezar otra especialidad.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre de la especialidad.', note: 'De 3 a 100 caracteres. No puede repetirse.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado la especialidad sigue existiendo pero ya no se ofrece al registrar especialistas.' },
    ],
    tips: [
      'Una especialidad que ya se usa en especialistas, eventos o citas no se puede eliminar; desactívela con Activo.',
      'El ícono de papelera elimina la especialidad solo si nadie la usa.',
    ],
  },
  en: {
    title: 'Specialties',
    purpose: 'Catalog of the hospital medical specialties (for example Pediatrics or Surgery). They are used to classify specialists.',
    steps: [
      'Enter the name of the specialty.',
      'Press Save. The specialty shows in the table on the right.',
      'To change one, press the pencil on its row, edit and save again.',
      'To stop using it without deleting it, uncheck Active.',
      'Press New to start another specialty.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the specialty.', note: '3 to 100 characters. It cannot be repeated.' },
      { label: 'Active', required: 'no', description: 'When unchecked the specialty still exists but is no longer offered when registering specialists.' },
    ],
    tips: [
      'A specialty already used by specialists, events or appointments cannot be deleted; deactivate it with Active.',
      'The trash icon deletes the specialty only if nobody uses it.',
    ],
  },
};
