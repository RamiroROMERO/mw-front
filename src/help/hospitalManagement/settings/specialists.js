// Ayuda de Hospital > Ajustes > Especialistas. Reglas de hospitalCatalogRules.js y del back (SpecialistDTO, SpecialistService).
export default {
  es: {
    title: 'Especialistas',
    purpose: 'Registro de los médicos especialistas del hospital: sus datos, los días y horarios de atención y los porcentajes de negociación que se usan para repartir sus honorarios entre el hospital y el médico.',
    steps: [
      'Elija la Especialidad y escriba el Nombre.',
      'Complete, si lo desea, identidad, licencia, teléfono, correo y dirección.',
      'Marque los días de atención y escriba el horario de cada uno.',
      'Escriba los porcentajes de Negociación: % Hospital y % Médico.',
      'Pulse Guardar. Para cambiar uno, pulse el lápiz de su fila en la tabla.',
    ],
    fields: [
      { label: 'Especialidad', required: 'yes', description: 'Especialidad del médico.', note: 'Debe ser una especialidad activa.' },
      { label: 'Identidad', required: 'no', description: 'Número de identidad del médico.', note: 'Hasta 20 caracteres. Si se escribe, no puede repetirse.' },
      { label: 'Nombre', required: 'yes', description: 'Nombre del especialista.', note: 'De 3 a 50 caracteres.' },
      { label: 'Licencia', required: 'no', description: 'Número de licencia del médico.', note: 'Hasta 30 caracteres.' },
      { label: 'Teléfono', required: 'no', description: 'Teléfono de contacto.', note: 'Hasta 30 caracteres.' },
      { label: 'Correo', required: 'no', description: 'Correo electrónico.', note: 'Hasta 150 caracteres; si se escribe debe tener formato de correo.' },
      { label: 'Dirección', required: 'no', description: 'Dirección del médico.' },
      { label: 'Días de Atención', required: 'no', description: 'Casillas de Lunes a Domingo con el horario de cada día.', note: 'El horario es texto libre, hasta 20 caracteres.' },
      { label: '% Hospital', required: 'no', description: 'Porcentaje de los honorarios que se queda el hospital.', note: 'De 0 a 100, máximo 2 decimales. Si queda vacío vale 0.' },
      { label: '% Médico', required: 'no', description: 'Porcentaje de los honorarios que se paga al médico.', note: 'De 0 a 100, máximo 2 decimales. La suma de % Hospital y % Médico no puede pasar de 100.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado el médico sigue existiendo pero ya no se ofrece.' },
    ],
    tips: [
      'Un especialista que ya tiene eventos o citas no se puede eliminar; desactívelo con Activo.',
      'Si la suma de los porcentajes pasa de 100, el sistema no deja guardar.',
    ],
  },
  en: {
    title: 'Specialists',
    purpose: 'Register of the hospital specialist doctors: their data, days and hours of care and the negotiation percentages used to split their fees between the hospital and the doctor.',
    steps: [
      'Choose the Specialty and enter the Name.',
      'If you wish, complete id, licence, phone, email and address.',
      'Check the days of care and enter the hours for each one.',
      'Enter the Negotiation percentages: % Hospital and % Doctor.',
      'Press Save. To change one, press the pencil on its row in the table.',
    ],
    fields: [
      { label: 'Specialty', required: 'yes', description: 'Specialty of the doctor.', note: 'Must be an active specialty.' },
      { label: 'Id', required: 'no', description: 'Identity number of the doctor.', note: 'Up to 20 characters. If entered, it cannot be repeated.' },
      { label: 'Name', required: 'yes', description: 'Name of the specialist.', note: '3 to 50 characters.' },
      { label: 'Licence', required: 'no', description: 'Licence number of the doctor.', note: 'Up to 30 characters.' },
      { label: 'Phone', required: 'no', description: 'Contact phone.', note: 'Up to 30 characters.' },
      { label: 'Email', required: 'no', description: 'Email address.', note: 'Up to 150 characters; if entered it must look like an email.' },
      { label: 'Address', required: 'no', description: 'Address of the doctor.' },
      { label: 'Days of Care', required: 'no', description: 'Checkboxes from Monday to Sunday with the hours for each day.', note: 'The hours are free text, up to 20 characters.' },
      { label: '% Hospital', required: 'no', description: 'Percentage of the fees kept by the hospital.', note: '0 to 100, max 2 decimals. If empty it is 0.' },
      { label: '% Doctor', required: 'no', description: 'Percentage of the fees paid to the doctor.', note: '0 to 100, max 2 decimals. The sum of % Hospital and % Doctor cannot exceed 100.' },
      { label: 'Active', required: 'no', description: 'When unchecked the doctor still exists but is no longer offered.' },
    ],
    tips: [
      'A specialist who already has events or appointments cannot be deleted; deactivate with Active.',
      'If the percentages add up to more than 100, the system will not save.',
    ],
  },
};
