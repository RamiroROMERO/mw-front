// Ayuda de Contabilidad > Reportes > Rastreo de Cuentas por Cobrar. Reglas de cxcReportsRules.js (validateSearch) y de cxcReports del back.
export default {
  es: {
    title: 'Rastreo de Cuentas por Cobrar',
    purpose: 'Busca documentos por cobrar por cliente o por parte de su número, y permite ver el rastro completo de uno: sus valores, los pagos aplicados con su forma de pago y referencia, las notas de crédito y de débito, y el saldo pendiente.',
    steps: [
      'Escriba parte del número en Documento y/o elija un Cliente.',
      'Pulse Buscar para ver la lista de documentos que coinciden.',
      'Pulse Ver Rastreo en un documento para abrir su detalle: subtotal, descuento, impuesto, total, Pagos Aplicados, notas y Saldo por Pagar.',
    ],
    fields: [
      { label: 'Documento', required: 'conditional', description: 'Número o parte del número del documento.', note: 'Si no elige un cliente es obligatorio y debe tener al menos 3 caracteres.' },
      { label: 'Cliente', required: 'conditional', description: 'Cliente dueño del documento.', note: 'Obligatorio si no escribe parte del documento.' },
    ],
    tips: [
      'El texto del documento se busca como fragmento: no hace falta escribir el número completo.',
      'Solo muestra información.',
    ],
  },
  en: {
    title: 'Accounts Receivable Trace',
    purpose: 'Searches receivable documents by customer or part of their number, and lets you see the full trace of one: its values, applied payments with payment method and reference, credit and debit notes, and the pending balance.',
    steps: [
      'Type part of the number in Document and/or choose a Customer.',
      'Press Search to see the list of matching documents.',
      'Press View Trace on a document to open its detail: subtotal, discount, tax, total, Applied Payments, notes and Balance Due.',
    ],
    fields: [
      { label: 'Document', required: 'conditional', description: 'Document number or part of it.', note: 'If you do not choose a customer it is required and must have at least 3 characters.' },
      { label: 'Customer', required: 'conditional', description: 'Customer that owns the document.', note: 'Required if you do not type part of the document.' },
    ],
    tips: [
      'The document text is searched as a fragment: you do not need to type the full number.',
      'It only shows information.',
    ],
  },
};
