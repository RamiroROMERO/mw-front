// Ayuda de Ajustes > Historial de Cambios. Reglas de entityAudit (ERP-CRM-12) y de changeHistoryRules.js; solo lectura.
export default {
  es: {
    title: 'Historial de Cambios',
    purpose: 'Permite ver quién creó, modificó o eliminó un registro y qué valores cambiaron, con el antes y el después de cada campo. Es una consulta de solo lectura: no modifica nada.',
    steps: [
      'Elija la Tabla del registro que quiere revisar.',
      'Escriba el Identificador del registro.',
      'Si lo desea, acote con Desde (opcional) y Hasta (opcional), o indique un Campo clave (opcional).',
      'Pulse Buscar.',
      'Revise la línea de tiempo: cada movimiento muestra la acción (Creado, Modificado o Eliminado), el usuario, la fecha y los campos con su Antes y Después.',
      'Si hay más movimientos, pulse Mostrar más.',
    ],
    fields: [
      { label: 'Tabla', required: 'yes', description: 'Tabla donde está el registro; solo aparecen las tablas que guardan historial.' },
      { label: 'Identificador del registro', required: 'yes', description: 'Código o número que identifica al registro dentro de la tabla.', note: 'Solo letras, números, punto, guion y guion bajo; hasta 40 caracteres.' },
      { label: 'Desde (opcional)', required: 'no', description: 'Fecha inicial del rango a consultar.', note: 'No puede ser posterior a Hasta.' },
      { label: 'Hasta (opcional)', required: 'no', description: 'Fecha final del rango a consultar.' },
      { label: 'Campo clave (opcional)', required: 'no', description: 'Úselo solo si el registro no se identifica por su código habitual.', note: 'Hasta 40 caracteres.' },
    ],
    tips: [
      'El historial existe desde el 30 de octubre de 2026 y solo en las tablas que lo guardan; antes de esa fecha no hay datos.',
      'Los campos sensibles (contraseñas, claves) se muestran como [oculto].',
      'Si hay más de 5,000 movimientos solo se muestran los más recientes: acote las fechas.',
      'Esta pantalla solo consulta; es una función del administrador del sistema.',
    ],
  },
  en: {
    title: 'Change History',
    purpose: 'Shows who created, modified or deleted a record and which values changed, with the before and after of each field. It is read-only: it changes nothing.',
    steps: [
      'Choose the Table of the record you want to review.',
      'Enter the Record identifier.',
      'If you wish, narrow with From (optional) and To (optional), or enter a Key field (optional).',
      'Press Search.',
      'Review the timeline: each movement shows the action (Created, Modified or Deleted), the user, the date and the fields with their Before and After.',
      'If there are more movements, press Show more.',
    ],
    fields: [
      { label: 'Table', required: 'yes', description: 'Table where the record is; only tables that keep history are listed.' },
      { label: 'Record identifier', required: 'yes', description: 'Code or number that identifies the record within the table.', note: 'Letters, numbers, dot, hyphen and underscore only; up to 40 characters.' },
      { label: 'From (optional)', required: 'no', description: 'Start date of the range to query.', note: 'It cannot be after To.' },
      { label: 'To (optional)', required: 'no', description: 'End date of the range to query.' },
      { label: 'Key field (optional)', required: 'no', description: 'Use it only if the record is not identified by its usual code.', note: 'Up to 40 characters.' },
    ],
    tips: [
      'History exists since October 30, 2026 and only for the tables that keep it; there is no data before that date.',
      'Sensitive fields (passwords, keys) are shown as [hidden].',
      'If there are more than 5,000 movements only the most recent are shown: narrow the dates.',
      'This screen only queries; it is a system administrator function.',
    ],
  },
};
