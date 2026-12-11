// Ayuda de Contabilidad > Reportes > Rastreo de Cuentas por Pagar. Reglas de cxpReportsRules.js (validateSearch) y de cxpReports del back.
export default {
  es: {
    title: 'Rastreo de Cuentas por Pagar',
    purpose: 'Busca facturas por pagar por proveedor o por parte de su número, y permite ver el rastro completo de una: valores, pagos aplicados, notas de crédito y de débito y saldo pendiente.',
    steps: [
      'Escriba parte del número en Documento y/o elija un Proveedor.',
      'Pulse Buscar para ver los documentos que coinciden.',
      'Pulse Ver Rastreo en un documento para abrir su detalle.',
    ],
    fields: [
      { label: 'Documento', required: 'conditional', description: 'Número o parte del número de la factura.', note: 'Si no elige un proveedor es obligatorio y debe tener al menos 3 caracteres.' },
      { label: 'Proveedor', required: 'conditional', description: 'Proveedor dueño del documento.', note: 'Obligatorio si no escribe parte del documento.' },
    ],
    tips: ['El texto del documento se busca como fragmento. Solo muestra información.'],
  },
  en: {
    title: 'Accounts Payable Trace',
    purpose: 'Searches payable invoices by provider or part of their number, and lets you see the full trace of one: values, applied payments, credit and debit notes and pending balance.',
    steps: [
      'Type part of the number in Document and/or choose a Provider.',
      'Press Search to see matching documents.',
      'Press View Trace on a document to open its detail.',
    ],
    fields: [
      { label: 'Document', required: 'conditional', description: 'Invoice number or part of it.', note: 'If you do not choose a provider it is required and must have at least 3 characters.' },
      { label: 'Provider', required: 'conditional', description: 'Provider that owns the document.', note: 'Required if you do not type part of the document.' },
    ],
    tips: ['The document text is searched as a fragment. It only shows information.'],
  },
};
