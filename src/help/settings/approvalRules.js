// Ayuda de Ajustes > Reglas de Aprobación. Reglas de approvalRules.js del back (modules/inventory/approvals, ERP-CRM-18) y de useApprovalRules.jsx.
export default {
  es: {
    title: 'Reglas de Aprobación',
    purpose: 'Define quién debe aprobar las órdenes de compra, las órdenes de combustible y las boletas de compra según su monto. Cada fila es un nivel de aprobación para un rango de montos.',
    steps: [
      'Elija arriba el tipo de documento: Orden de compra, Orden de combustible, Boleta de compra, Cotización, Orden de compra de cliente, Anticipo de empleado o Solicitud de pago.',
      'Pulse Agregar nivel para añadir una fila.',
      'Indique Monto desde, Monto hasta (excluido) (déjelo vacío para Sin tope), el Nivel y el Aprobador.',
      'Revise el Resumen por monto que aparece abajo.',
      'Pulse Guardar reglas.',
      'Para quitar un nivel, use el ícono de papelera de su fila y guarde.',
    ],
    fields: [
      { label: 'Monto desde', required: 'yes', description: 'Monto mínimo (incluido) al que aplica el nivel.', note: 'Hasta 2 decimales.' },
      { label: 'Monto hasta (excluido)', required: 'no', description: 'Monto máximo (excluido) al que aplica el nivel; vacío significa Sin tope.', note: 'Hasta 2 decimales y mayor que el Monto desde.' },
      { label: 'Nivel', required: 'yes', description: 'Orden de aprobación: el nivel 1 aprueba primero, luego el 2, etc.', note: 'Entre 1 y 5. Para cada rango de montos los niveles deben ser 1, 2, 3... sin repetir ni saltar.' },
      { label: 'Aprobador', required: 'yes', description: 'Usuario que aprueba en ese nivel.', note: 'Debe ser un usuario activo.' },
    ],
    tips: [
      'Un tipo de documento sin reglas no exige aprobación; un monto que ninguna fila cubre se aprueba solo.',
      'Máximo 50 reglas por tipo de documento.',
      'Quien creó o pidió la aprobación de un documento no puede aprobarlo.',
      'Si el monto de un documento cambia después de aprobarse, hay que pedir la aprobación otra vez.',
    ],
  },
  en: {
    title: 'Approval Rules',
    purpose: 'Defines who must approve purchase orders, fuel orders and purchase tickets according to their amount. Each row is an approval level for a range of amounts.',
    steps: [
      'Choose the document type at the top: Purchase order, Fuel order, Purchase ticket, Quote, Customer purchase order, Employee advance or Payment request.',
      'Press Add level to add a row.',
      'Enter Amount from, Amount up to (excluded) (leave empty for No limit), the Level and the Approver.',
      'Review the Summary by amount shown below.',
      'Press Save rules.',
      'To remove a level, use the trash icon on its row and save.',
    ],
    fields: [
      { label: 'Amount from', required: 'yes', description: 'Minimum amount (included) the level applies to.', note: 'Up to 2 decimals.' },
      { label: 'Amount up to (excluded)', required: 'no', description: 'Maximum amount (excluded) the level applies to; empty means No limit.', note: 'Up to 2 decimals and greater than Amount from.' },
      { label: 'Level', required: 'yes', description: 'Approval order: level 1 approves first, then 2, etc.', note: 'Between 1 and 5. For each amount range the levels must be 1, 2, 3... without repeating or skipping.' },
      { label: 'Approver', required: 'yes', description: 'User who approves at that level.', note: 'Must be an active user.' },
    ],
    tips: [
      'A document type with no rules does not require approval; an amount no row covers is approved automatically.',
      'Maximum 50 rules per document type.',
      'The person who created or requested the approval of a document cannot approve it.',
      'If a document amount changes after approval, approval must be requested again.',
    ],
  },
};
