// Ayuda de Ajustes > Delegaciones de Aprobación (SPEC v2-219-sr).
export default {
  es: {
    title: 'Delegaciones de Aprobación',
    purpose: 'Permite que otro usuario apruebe en tu lugar mientras estás ausente. Durante el rango de fechas el usuario elegido puede decidir lo que te corresponde como aprobador, en todos los tipos de documento, y en el historial queda constancia de que decidió por delegación.',
    steps: [
      'En Nueva delegación, elija el usuario en Delega en y las fechas Desde y Hasta; si quiere, escriba una Nota (por ejemplo, "Vacaciones").',
      'Pulse Guardar delegación. Aparece en la lista como Futura, Vigente o Vencida según las fechas.',
      'Mientras esté Vigente, lo que te toca aprobar también le aparece al delegado en su bandeja y en el panel de aprobación del documento.',
      'Para terminarla antes, elimínela con el icono de la papelera.',
    ],
    fields: [
      { label: 'Quién delega', required: 'no', description: 'Solo lo ve quien tiene el privilegio de reglas de aprobación: permite delegar por otro aprobador. Por defecto eres tú.' },
      { label: 'Delega en', required: 'yes', description: 'Usuario que aprobará en tu lugar.', note: 'No puede ser el mismo que delega y debe estar activo.' },
      { label: 'Desde', required: 'yes', description: 'Primer día de la delegación.' },
      { label: 'Hasta', required: 'yes', description: 'Último día de la delegación (incluido).', note: 'No puede ser anterior a Desde.' },
      { label: 'Nota', required: 'no', description: 'Motivo o aclaración.', note: 'Hasta 200 caracteres.' },
      { label: 'Ver las de todos', required: 'no', description: 'Solo con el privilegio de reglas: muestra y permite eliminar las delegaciones de cualquier usuario.' },
    ],
    tips: [
      'Quien creó un documento o pidió su aprobación nunca lo aprueba, tampoco por delegación.',
      'No se pueden cruzar dos delegaciones del mismo aprobador al mismo usuario en fechas que se solapan.',
      'La delegación no es en cadena: el delegado no puede delegar lo que recibió.',
      'Quien delega sigue pudiendo aprobar él mismo durante la delegación.',
    ],
  },
  en: {
    title: 'Approval Delegations',
    purpose: 'Lets another user approve in your place while you are away. During the date range the chosen user can decide what is yours as an approver, for all document types, and the history records that the decision was made by delegation.',
    steps: [
      'Under New delegation, choose the user in Delegate to and the From and To dates; if you want, type a Note (for example, "Vacation").',
      'Press Save delegation. It shows in the list as Upcoming, Active or Expired depending on the dates.',
      'While it is Active, what you must approve also appears for the delegate in their inbox and in the document approval panel.',
      'To end it earlier, delete it with the trash icon.',
    ],
    fields: [
      { label: 'Who delegates', required: 'no', description: 'Only shown to those with the approval rules privilege: lets you delegate for another approver. By default it is you.' },
      { label: 'Delegate to', required: 'yes', description: 'User who will approve in your place.', note: 'It cannot be the one who delegates and must be active.' },
      { label: 'From', required: 'yes', description: 'First day of the delegation.' },
      { label: 'To', required: 'yes', description: 'Last day of the delegation (included).', note: 'It cannot be before From.' },
      { label: 'Note', required: 'no', description: 'Reason or clarification.', note: 'Up to 200 characters.' },
      { label: 'Show everyone\'s', required: 'no', description: 'Only with the rules privilege: shows and lets you delete the delegations of any user.' },
    ],
    tips: [
      'Whoever created a document or requested its approval never approves it, not even by delegation.',
      'Two delegations from the same approver to the same user cannot overlap in dates.',
      'Delegation is not chained: the delegate cannot delegate what they received.',
      'The delegator can still approve personally during the delegation.',
    ],
  },
};
