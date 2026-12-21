// Ayuda de Hospital > Proceso > Citas programadas. Reglas de appointmentRules.js y del back (modules/hospital/appointments: AppointmentDTO, AppointmentService).
export default {
  es: {
    title: 'Citas programadas',
    purpose: 'Calendario de las citas médicas. Permite agendar citas para pacientes con expediente o personas sin expediente, reprogramarlas, cancelarlas e imprimir el listado de un día.',
    steps: [
      'Pulse Nueva Cita (o haga clic en un día del calendario) y elija si es Paciente con expediente o Persona sin expediente.',
      'Llene paciente o nombre, médico, Fecha de la Cita y Hora de la Cita; pulse Guardar.',
      'Para ver una cita haga clic sobre ella en el calendario. Desde ahí puede editar teléfono y notas, Reprogramar o Cancelar Cita.',
      'Para filtrar el calendario elija un Médico; para el listado impreso elija la Fecha del listado y pulse Imprimir Listado: el PDF se abre en un visor para imprimirlo o descargarlo.',
    ],
    fields: [
      { label: 'Paciente', required: 'conditional', description: 'Paciente de la cita.', note: 'Obligatorio con tipo Paciente con expediente.' },
      { label: 'Nombre', required: 'conditional', description: 'Nombre de la persona sin expediente.', note: 'Obligatorio con tipo Persona sin expediente; al menos 5 caracteres.' },
      { label: 'Médico', required: 'yes', description: 'Médico que atenderá la cita.', note: 'Debe estar activo. No puede tener otra cita a la misma fecha y hora.' },
      { label: 'Especialidad', required: 'no', description: 'Especialidad de la cita.', note: 'Debe ser una especialidad activa.' },
      { label: 'Fecha de la Cita', required: 'yes', description: 'Día de la cita.', note: 'Una cita nueva no puede tener fecha anterior a hoy.' },
      { label: 'Hora de la Cita', required: 'yes', description: 'Hora de la cita.', note: 'Formato HH:mm de 24 horas, por ejemplo 14:30.' },
      { label: 'Teléfono', required: 'no', description: 'Teléfono de contacto.', note: 'Hasta 30 caracteres.' },
      { label: 'Turno', required: 'no', description: 'Número de turno del día; lo asigna el sistema (solo lectura).' },
      { label: 'Notas', required: 'no', description: 'Observaciones de la cita.', note: 'Hasta 100 caracteres.' },
      { label: 'Fecha del listado', required: 'no', description: 'Día que se imprime con Imprimir Listado; con el filtro Médico solo salen sus citas.' },
    ],
    tips: [
      'Una cita no se borra: se cancela con Cancelar Cita y deja de verse en el calendario.',
      'Al editar solo se cambian teléfono, notas y, en citas sin expediente, el nombre. La fecha y la hora se cambian con Reprogramar.',
      'Si Reprogramar cambia el día, la cita recibe un turno nuevo.',
      'En una cita de paciente con expediente, el nombre sale del expediente y no se edita aquí.',
    ],
  },
  en: {
    title: 'Scheduled Appointments',
    purpose: 'Calendar of medical appointments. It lets you schedule appointments for patients with a file or people without a file, reschedule them, cancel them and print the list of a day.',
    steps: [
      'Press New Appointment (or click a day on the calendar) and choose Patient with file or Person without file.',
      'Fill in patient or name, doctor, Appointment Date and Appointment Time; press Save.',
      'To see an appointment click it on the calendar. From there you can edit phone and notes, Reschedule or Cancel Appointment.',
      'To filter the calendar choose a Doctor; for the printed list choose the List date and press Print List: the PDF opens in a viewer to print or download it.',
    ],
    fields: [
      { label: 'Patient', required: 'conditional', description: 'Patient of the appointment.', note: 'Required with the type Patient with file.' },
      { label: 'Name', required: 'conditional', description: 'Name of the person without a file.', note: 'Required with the type Person without file; at least 5 characters.' },
      { label: 'Doctor', required: 'yes', description: 'Doctor who will attend the appointment.', note: 'Must be active. The doctor cannot have another appointment at the same date and time.' },
      { label: 'Specialty', required: 'no', description: 'Specialty of the appointment.', note: 'Must be an active specialty.' },
      { label: 'Appointment Date', required: 'yes', description: 'Day of the appointment.', note: 'A new appointment cannot have a date before today.' },
      { label: 'Appointment Time', required: 'yes', description: 'Time of the appointment.', note: '24-hour HH:mm format, for example 14:30.' },
      { label: 'Phone', required: 'no', description: 'Contact phone.', note: 'Up to 30 characters.' },
      { label: 'Turn', required: 'no', description: 'Turn number of the day; assigned by the system (read only).' },
      { label: 'Notes', required: 'no', description: 'Observations about the appointment.', note: 'Up to 100 characters.' },
      { label: 'List date', required: 'no', description: 'Day printed with Print List; with the Doctor filter only their appointments are included.' },
    ],
    tips: [
      'An appointment is not deleted: it is cancelled with Cancel Appointment and stops showing on the calendar.',
      'When editing only phone, notes and, for appointments without a file, the name change. Date and time change with Reschedule.',
      'If Reschedule changes the day, the appointment gets a new turn.',
      'In an appointment of a patient with a file, the name comes from the file and is not edited here.',
    ],
  },
};
