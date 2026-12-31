// Ayuda de Ajustes > Bitácora de Correos. Reglas de modules/admin/emailLog (SPEC v2-226-sr) y de emailLogRules.js; solo lectura.
export default {
  es: {
    title: 'Bitácora de Correos',
    purpose: 'Muestra los documentos que los usuarios han enviado por correo desde el sistema: quién envió, qué documento, a qué dirección, con qué asunto y texto, y si salió. Es una consulta de solo lectura.',
    steps: [
      'Al entrar se muestran los envíos más recientes.',
      'Si lo desea, filtre por Desde, Hasta, Documento, Resultado o Destinatario.',
      'Pulse Buscar.',
      'Pulse el asunto de un envío para ver el texto que se mandó y la IP desde donde se envió.',
      'Si hay más envíos, pulse Mostrar más.',
    ],
    fields: [
      { label: 'Desde', required: 'no', description: 'Fecha inicial de los envíos.', note: 'No puede ser posterior a Hasta.' },
      { label: 'Hasta', required: 'no', description: 'Fecha final de los envíos.' },
      { label: 'Documento', required: 'no', description: 'Factura, Cotización, Orden de compra de cliente u Orden de compra.' },
      { label: 'Resultado', required: 'no', description: 'Enviado o Falló.' },
      { label: 'Destinatario', required: 'no', description: 'Dirección de correo o parte de ella.' },
    ],
    tips: [
      'La columna Código es el número interno del documento, no el número fiscal.',
      'Falló incluye los envíos que el sistema rechazó o que el servidor de correo no aceptó.',
      'La bitácora no se puede editar ni borrar desde el sistema.',
      'No incluye los correos automáticos (recordatorios de cobro y avisos internos).',
    ],
  },
  en: {
    title: 'Email Log',
    purpose: 'Shows the documents users have emailed from the system: who sent it, which document, to which address, with what subject and text, and whether it went out. It is read-only.',
    steps: [
      'The most recent emails are shown on entry.',
      'If you wish, filter by From, To, Document, Result or Recipient.',
      'Press Search.',
      'Press the subject of an email to see the text that was sent and the IP it was sent from.',
      'If there are more emails, press Show more.',
    ],
    fields: [
      { label: 'From', required: 'no', description: 'Start date of the emails.', note: 'It cannot be after To.' },
      { label: 'To', required: 'no', description: 'End date of the emails.' },
      { label: 'Document', required: 'no', description: 'Invoice, Quote, Customer purchase order or Purchase order.' },
      { label: 'Result', required: 'no', description: 'Sent or Failed.' },
      { label: 'Recipient', required: 'no', description: 'Email address or part of it.' },
    ],
    tips: [
      'The Code column is the internal number of the document, not the fiscal number.',
      'Failed includes emails the system rejected or the mail server did not accept.',
      'The log cannot be edited or deleted from the system.',
      'Automatic emails (collection reminders and internal notices) are not included.',
    ],
  },
};
