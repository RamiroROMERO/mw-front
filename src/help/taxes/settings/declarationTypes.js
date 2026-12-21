// Ayuda de Impuestos > Ajustes > Tipos de Declaración Fiscal. Reglas de declarationRules.js y DeclarationService (mw-back, SPEC v2-215-sr).
export default {
  es: {
    title: 'Tipos de Declaración Fiscal',
    purpose: 'Catálogo de las declaraciones fiscales que la empresa controla (ISV, retenciones, pagos a cuenta del ISR, impuesto vecinal, ISR anual...): cada cuánto se presentan y qué día vencen. De aquí salen los vencimientos de Declaraciones Fiscales.',
    steps: [
      'Pulse "Nuevo tipo", escriba un código y un nombre, elija la frecuencia (mensual, trimestral, semestral o anual) y el día de vencimiento.',
      'En "Meses después del período" indique cuántos meses pasan entre el fin del período y el vencimiento (1 = el mes siguiente).',
      'Elija de dónde sale el borrador: libros de ventas y compras (ISV), comprobantes de retención, o sin borrador si solo quiere calendario y acuse.',
      'Indique con cuántos días de anticipación quiere el aviso y, si aplica, quién lo recibe.',
      'Para dejar de usar un tipo, edítelo y póngalo Inactivo: no se elimina y sus declaraciones se conservan.'
    ],
    fields: [
      { label: 'Código', required: 'yes', description: 'Letras, números y guion bajo, hasta 20; no puede repetirse.', note: 'No se puede cambiar si el tipo ya tiene declaraciones.' },
      { label: 'Nombre', required: 'yes', description: 'Hasta 80 caracteres.' },
      { label: 'Frecuencia', required: 'yes', description: 'Mensual, trimestral, semestral o anual; los períodos son del año calendario.' },
      { label: 'Día de vencimiento', required: 'yes', description: 'De 1 a 31; si el mes no tiene ese día, vence el último.' },
      { label: 'Meses después del período', required: 'yes', description: 'De 0 a 12; 1 significa el mes siguiente al fin del período.' },
      { label: 'Borrador desde', required: 'yes', description: 'Libros de ventas y compras (ISV), comprobantes de retención o sin borrador.' },
      { label: 'Avisar con (días)', required: 'yes', description: 'De 0 a 365; desde ese día antes del vencimiento empieza a avisar (7 por defecto).' },
      { label: 'Estado', required: 'no', description: 'Activo o Inactivo; solo los activos se generan y avisan.' },
      { label: 'Responsable', required: 'no', description: 'Quien recibe el aviso. Sin responsable, lo ve todo el que tenga acceso a Declaraciones Fiscales.' },
      { label: 'Notas', required: 'no', description: 'Hasta 300 caracteres.' }
    ],
    tips: [
      'Los vencimientos los fija la SAR y cambian: verifíquelos con Contabilidad antes de generar un año.',
      'Cambiar un tipo no modifica las declaraciones ya generadas; solo afecta a las que se generen después.',
      'Los tipos iniciales son ISV mensual y Retenciones (activos) y Pagos a cuenta del ISR (inactivo, hasta configurar su calendario).'
    ]
  },
  en: {
    title: 'Tax Declaration Types',
    purpose: 'Catalog of the tax declarations the company tracks (VAT, withholdings, income tax advance payments, municipal tax, annual income tax...): how often they are filed and which day they are due. The due dates of Tax Declarations come from here.',
    steps: [
      'Press "New type", enter a code and a name, choose the frequency (monthly, quarterly, semiannual or yearly) and the due day.',
      'In "Months after the period" enter how many months pass between the end of the period and the due date (1 = the following month).',
      'Choose where the draft comes from: sales and purchases books (VAT), withholding receipts, or no draft if you only want calendar and receipt.',
      'Enter how many days ahead you want the warning and, if applicable, who receives it.',
      'To stop using a type, edit it and set it Inactive: it is not deleted and its declarations are kept.'
    ],
    fields: [
      { label: 'Code', required: 'yes', description: 'Letters, numbers and underscore, up to 20; it cannot repeat.', note: 'It cannot be changed if the type already has declarations.' },
      { label: 'Name', required: 'yes', description: 'Up to 80 characters.' },
      { label: 'Frequency', required: 'yes', description: 'Monthly, quarterly, semiannual or yearly; periods follow the calendar year.' },
      { label: 'Due day', required: 'yes', description: 'From 1 to 31; if the month does not have that day, it is due on the last one.' },
      { label: 'Months after the period', required: 'yes', description: 'From 0 to 12; 1 means the month after the period ends.' },
      { label: 'Draft from', required: 'yes', description: 'Sales and purchases books (VAT), withholding receipts or no draft.' },
      { label: 'Warn (days ahead)', required: 'yes', description: 'From 0 to 365; the warning starts that many days before the due date (7 by default).' },
      { label: 'Status', required: 'no', description: 'Active or Inactive; only active ones are generated and warned.' },
      { label: 'Responsible', required: 'no', description: 'Who receives the warning. Without one, everyone with access to Tax Declarations sees it.' },
      { label: 'Notes', required: 'no', description: 'Up to 300 characters.' }
    ],
    tips: [
      'Due dates are set by the tax authority and change: check them with Accounting before generating a year.',
      'Changing a type does not modify declarations already generated; it only affects the ones generated afterwards.',
      'The initial types are monthly VAT and Withholdings (active) and Income tax advance payments (inactive, until its calendar is set).'
    ]
  }
};
