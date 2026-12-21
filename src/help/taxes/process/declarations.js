// Ayuda de Impuestos > Proceso > Declaraciones Fiscales. Reglas de declarationRules.js y DeclarationService (mw-back, SPEC v2-215-sr).
export default {
  es: {
    title: 'Declaraciones Fiscales',
    purpose: 'Calendario de las declaraciones fiscales de la empresa (ISV, retenciones, pagos a cuenta y otras): una por tipo y período, con su vencimiento, el borrador que sale de los libros, lo que se declaró, el acuse y el pago. Avisa por la campana y por correo cada mañana.',
    steps: [
      'Antes de empezar, revise en Ajustes > Tipos de Declaración Fiscal que los vencimientos de cada tipo sean los vigentes.',
      'Pulse "Generar el año", indique el año y elija un tipo (o todos): se crea una declaración pendiente por cada período. Generar de nuevo no duplica.',
      'Las tarjetas de arriba filtran por situación; la pestaña Calendario muestra los vencimientos del mes.',
      'Cuando llegue el momento, pulse "Presentar": use "Usar el borrador de los libros" para traer las cifras, corríjalas con lo que realmente declaró y registre la fecha, el número de acuse y el monto a pagar.',
      'Si hay que pagar, pulse "Pagar" y registre la fecha y el monto pagado.',
      'En "Detalle" compare lo declarado con los libros del período y, si configuró Ajustes > Cuentas Fiscales, vea el "Cuadre con el mayor" (libros, mayor y declarado); adjunte el acuse y el comprobante de pago.',
      '"Reabrir" devuelve una declaración presentada o pagada a pendiente (se borran la fecha, el acuse y el pago).'
    ],
    fields: [
      { label: 'Declaración', required: 'yes', description: 'Tipo de declaración, del catálogo de Ajustes.' },
      { label: 'Inicio del período', required: 'yes', description: 'Primer día del período declarado.' },
      { label: 'Fin del período', required: 'yes', description: 'Último día; no puede ser menor que el inicio.' },
      { label: 'Vencimiento', required: 'yes', description: 'Fecha límite de presentación; al generar el año se calcula con la configuración del tipo.' },
      { label: 'Notas', required: 'no', description: 'Hasta 500 caracteres.' },
      { label: 'Año', required: 'yes', description: 'Al generar: de 2000 a 2100.' },
      { label: 'Fecha de presentación', required: 'no', description: 'Al presentar; por defecto hoy y no puede ser futura.' },
      { label: 'Número de acuse', required: 'no', description: 'Hasta 40 caracteres.' },
      { label: 'Monto a pagar', required: 'no', description: 'Lo que resultó a pagar en la declaración; mayor o igual a cero.' },
      { label: 'ISV de ventas', required: 'no', description: 'Cifras declaradas del ISV (ventas y compras gravadas, exentas e ISV); mayores o iguales a cero. Quedan vacías si no se digitan.' },
      { label: 'Total retenido', required: 'no', description: 'En las declaraciones de retenciones: total retenido en el período.' },
      { label: 'Fecha de pago', required: 'no', description: 'Al pagar; por defecto hoy, no futura ni anterior a la presentación.' },
      { label: 'Monto pagado', required: 'yes', description: 'Al pagar; es obligatorio y puede ser cero.' }
    ],
    tips: [
      'El borrador se calcula en el momento con los libros de la SAR (ventas, compras y retenciones); la diferencia es libros menos declarado.',
      'El cuadre compara el haber (ISV de ventas, retenciones) o el debe (ISV de compras) de las cuentas fiscales con los libros; una diferencia suele ser un asiento manual, una factura sin contabilizar o un período mal cerrado.',
      'Una declaración presentada o pagada solo permite cambiar las notas y las cifras; para cambiar el período o el vencimiento hay que reabrirla.',
      'Solo se elimina una declaración pendiente. Cada tipo y período existe una sola vez.',
      'El correo diario sale a las 7:00 por defecto; la hora se cambia en Ajustes > Tareas Programadas (tarea TAX_DECLARATIONS).'
    ]
  },
  en: {
    title: 'Tax Declarations',
    purpose: 'Calendar of the company tax declarations (VAT, withholdings, income tax advance payments and others): one per type and period, with its due date, the draft taken from the books, what was declared, the receipt and the payment. It warns through the bell and by email every morning.',
    steps: [
      'Before starting, check in Settings > Tax Declaration Types that each type due dates are the current ones.',
      'Press "Generate the year", enter the year and choose a type (or all): one pending declaration is created for each period. Generating again does not duplicate.',
      'The cards at the top filter by situation; the Calendar tab shows the due dates of the month.',
      'When the time comes, press "File": use "Use the books draft" to bring the figures, correct them with what was really declared and record the date, the receipt number and the amount payable.',
      'If there is something to pay, press "Pay" and record the date and the amount paid.',
      'In "Detail" compare what was declared with the period books and, if you set up Settings > Fiscal Accounts, see the "Ledger reconciliation" (books, ledger and declared); attach the receipt and the payment proof.',
      '"Reopen" returns a filed or paid declaration to pending (the date, receipt and payment are cleared).'
    ],
    fields: [
      { label: 'Declaration', required: 'yes', description: 'Declaration type, from the Settings catalog.' },
      { label: 'Period start', required: 'yes', description: 'First day of the declared period.' },
      { label: 'Period end', required: 'yes', description: 'Last day; it cannot be before the start.' },
      { label: 'Due date', required: 'yes', description: 'Filing deadline; when generating the year it is calculated from the type setup.' },
      { label: 'Notes', required: 'no', description: 'Up to 500 characters.' },
      { label: 'Year', required: 'yes', description: 'When generating: from 2000 to 2100.' },
      { label: 'Filing date', required: 'no', description: 'When filing; today by default and it cannot be in the future.' },
      { label: 'Receipt number', required: 'no', description: 'Up to 40 characters.' },
      { label: 'Amount payable', required: 'no', description: 'What came out payable in the declaration; greater than or equal to zero.' },
      { label: 'VAT on sales', required: 'no', description: 'Declared VAT figures (taxed and exempt sales and purchases, and VAT); greater than or equal to zero. They stay empty if not entered.' },
      { label: 'Total withheld', required: 'no', description: 'In withholding declarations: total withheld in the period.' },
      { label: 'Payment date', required: 'no', description: 'When paying; today by default, not in the future nor before the filing.' },
      { label: 'Amount paid', required: 'yes', description: 'When paying; it is required and can be zero.' }
    ],
    tips: [
      'The draft is calculated on the spot from the tax books (sales, purchases and withholdings); the difference is books minus declared.',
      'The reconciliation compares the credit (sales VAT, withholdings) or the debit (purchases VAT) of the fiscal accounts with the books; a difference is usually a manual entry, an unposted invoice or a badly closed period.',
      'A filed or paid declaration only allows changing the notes and figures; to change the period or the due date it must be reopened.',
      'Only a pending declaration can be deleted. Each type and period exists only once.',
      'The daily email goes out at 7:00 by default; change the time in Settings > Scheduled Tasks (task TAX_DECLARATIONS).'
    ]
  }
};
