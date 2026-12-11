// Ayuda de Hospital > Proceso > Hospitalizaciones. Reglas de eventRules.js y del back (modules/hospital/events: hospitalizar, cambiar habitación y alta).
export default {
  es: {
    title: 'Hospitalizaciones',
    purpose: 'Lista de los pacientes internados (Pacientes Internados) con su habitación y días de estancia. Desde aquí se revisan sus consumos, se cambia de habitación y se da de alta.',
    steps: [
      'Ubique al paciente en la tabla; vea su habitación, médico responsable y días de estancia.',
      'Para ver o agregar productos y servicios consumidos, pulse el ícono de lista (Detalle).',
      'Para mover al paciente, pulse el ícono de flechas (Cambiar Habitación), elija la nueva Habitación y pulse Guardar.',
      'Para terminar la internación, pulse el ícono de salida (Dar de Alta) y confirme.',
    ],
    fields: [
      { label: 'Habitación Actual', required: 'no', description: 'En Cambiar Habitación, habitación donde está el paciente hoy (solo lectura).' },
      { label: 'Habitación', required: 'yes', description: 'En Cambiar Habitación, nueva habitación del paciente.', note: 'Debe ser una habitación activa. Si está ocupada el sistema solo avisa.' },
    ],
    tips: [
      'Para internar a un paciente use Pasar a Hospitalización en la pantalla Eventos (allí se explican sus campos: fecha de ingreso, médicos, razón y habitación).',
      'Dar de Alta registra como fecha de salida la fecha de hoy; no puede ser anterior al ingreso.',
      'Una hospitalización con alta queda cerrada: no se puede reabrir ni cambiar sus consumos.',
    ],
  },
  en: {
    title: 'Hospitalizations',
    purpose: 'List of admitted patients (Hospitalized Patients) with their room and days of stay. From here you review their consumption, change their room and discharge them.',
    steps: [
      'Find the patient in the table; see their room, responsible doctor and days of stay.',
      'To see or add consumed products and services, press the list icon (Detail).',
      'To move the patient, press the arrows icon (Change Room), choose the new Room and press Save.',
      'To end the stay, press the exit icon (Discharge) and confirm.',
    ],
    fields: [
      { label: 'Current Room', required: 'no', description: 'In Change Room, room where the patient is today (read only).' },
      { label: 'Room', required: 'yes', description: 'In Change Room, new room of the patient.', note: 'Must be an active room. If it is occupied the system only warns.' },
    ],
    tips: [
      'To admit a patient use Go to Hospitalization on the Events screen.',
      'Discharge records today as the exit date; it cannot be earlier than the admission.',
      'A discharged hospitalization is closed: it cannot be reopened or have its consumption changed.',
    ],
  },
};
