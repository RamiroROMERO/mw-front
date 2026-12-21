// Ayuda de Contabilidad > Proceso > Solicitudes entre Áreas. Reglas de infoRequestRules.js y de InfoRequestService del back.
export default {
  es: {
    title: 'Solicitudes entre Áreas',
    purpose: 'Sirve para pedir información o soportes a otra persona (una factura, la confirmación de una recepción) con fecha límite y saber qué sigue pendiente. Avisa por la campana y por correo cada mañana.',
    steps: [
      'Pulse "Nueva solicitud", escriba el asunto, elija a quién se le pide y la fecha límite.',
      'La persona a quien se le pide la abre, escribe su respuesta, adjunta los archivos y pulsa Responder.',
      'Revise la respuesta: pulse Cerrar solicitud si está completa, o escriba qué falta y pulse Devolver.',
      'Use los filtros Bandeja, Estado, Período y Cuenta Contable para ver los pendientes de soporte de un mes o de una cuenta.'
    ],
    fields: [
      { label: 'Asunto', required: 'yes', description: 'Qué se pide, hasta 120 caracteres.' },
      { label: 'Se le pide a', required: 'yes', description: 'Persona que debe responder.', note: 'Solo aparecen quienes tienen acceso a esta pantalla.' },
      { label: 'Fecha límite', required: 'yes', description: 'Para cuándo se necesita.', note: 'Al crear no puede ser anterior a hoy.' },
      { label: 'Detalle', required: 'no', description: 'Explicación, hasta 1000 caracteres.' },
      { label: 'Referencia (documento, cheque, factura)', required: 'no', description: 'Documento al que se refiere, hasta 80 caracteres.' },
      { label: 'Cuenta Contable', required: 'no', description: 'Cuenta relacionada; permite filtrar lo pendiente de esa cuenta.' },
      { label: 'Período', required: 'no', description: 'Mes relacionado; permite filtrar lo pendiente del mes.' },
      { label: 'Mensaje', required: 'conditional', description: 'Texto de la respuesta.', note: 'Obligatorio para Responder y para Devolver.' }
    ],
    tips: [
      'Solo ve lo que pidió o le pidieron; con el permiso "Ver todas las solicitudes" puede consultar las demás sin modificarlas.',
      'Solo quien pidió puede editar o anular (mientras esté por responder), devolver y cerrar.',
      'Una solicitud cerrada o anulada ya no admite cambios ni mensajes.'
    ]
  },
  en: {
    title: 'Requests between Areas',
    purpose: 'Used to ask another person for information or supporting documents (an invoice, a receipt confirmation) with a due date and to know what is still pending. It notifies through the bell and by email every morning.',
    steps: [
      'Press "New request", write the subject, choose who it is requested from and the due date.',
      'The person asked opens it, writes the answer, attaches the files and presses Reply.',
      'Review the answer: press Close request if it is complete, or write what is missing and press Return.',
      'Use the Box, Status, Period and Account filters to see the pending support of a month or an account.'
    ],
    fields: [
      { label: 'Subject', required: 'yes', description: 'What is requested, up to 120 characters.' },
      { label: 'Requested from', required: 'yes', description: 'Person who must answer.', note: 'Only people with access to this screen are listed.' },
      { label: 'Due date', required: 'yes', description: 'When it is needed.', note: 'When creating it cannot be before today.' },
      { label: 'Detail', required: 'no', description: 'Explanation, up to 1000 characters.' },
      { label: 'Reference (document, check, invoice)', required: 'no', description: 'Document it refers to, up to 80 characters.' },
      { label: 'Ledger account', required: 'no', description: 'Related account; lets you filter what is pending for it.' },
      { label: 'Period', required: 'no', description: 'Related month; lets you filter what is pending for it.' },
      { label: 'Message', required: 'conditional', description: 'Text of the answer.', note: 'Required to Reply and to Return.' }
    ],
    tips: [
      'You only see what you asked for or were asked; with the "View all requests" permission you can read the others without changing them.',
      'Only the requester can edit or cancel (while waiting for an answer), return and close.',
      'A closed or cancelled request accepts no more changes or messages.'
    ]
  }
};
