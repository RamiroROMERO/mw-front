// Ayuda de Impuestos > Ajustes > Cuentas Fiscales. Reglas de FiscalAccountService (mw-back, SPEC v2-216-sr).
export default {
  es: {
    title: 'Cuentas Fiscales',
    purpose: 'Define qué cuentas contables llevan el ISV de ventas, el ISV de compras y las retenciones por pagar. Declaraciones Fiscales las usa para cuadrar los libros de la SAR contra el mayor contable y contra lo declarado.',
    steps: [
      'En cada concepto (ISV de ventas, ISV de compras, Retenciones por pagar) pulse "Agregar cuenta" y elija la cuenta contable.',
      'Si el sistema ya tiene cuentas de ISV en los proveedores o en las áreas de facturación, aparecen en "Cuentas que ya usa el sistema": revise y pulse "Usar".',
      'Un concepto puede tener varias cuentas; el cuadre suma todas. Para quitar una, pulse "Quitar".',
      'Vea el resultado en Declaraciones Fiscales > Detalle > Cuadre con el mayor.'
    ],
    fields: [
      { label: 'Cuenta contable', required: 'yes', description: 'Cuenta que recibe movimientos; no puede repetirse dentro del mismo concepto.' }
    ],
    tips: [
      'ISV de ventas y Retenciones comparan el haber de la cuenta; ISV de compras compara el debe. El otro lado (pagos, devoluciones) se muestra como referencia.',
      'Es normal usar la misma cuenta para ISV de ventas y de compras (cuenta neta): cada concepto lee solo su lado.',
      'Quitar una cuenta no borra movimientos; solo deja de usarse en el cuadre.'
    ]
  },
  en: {
    title: 'Fiscal Accounts',
    purpose: 'Defines which ledger accounts hold sales VAT, purchases VAT and withholdings payable. Tax Declarations uses them to reconcile the tax books against the general ledger and against what was declared.',
    steps: [
      'For each item (Sales VAT, Purchases VAT, Withholdings payable) press "Add account" and choose the ledger account.',
      'If the system already has VAT accounts on suppliers or billing areas, they appear under "Accounts the system already uses": review and press "Use".',
      'An item can have several accounts; the reconciliation adds them all. To remove one, press "Remove".',
      'See the result in Tax Declarations > Detail > Ledger reconciliation.'
    ],
    fields: [
      { label: 'Ledger account', required: 'yes', description: 'Account that receives postings; it cannot repeat within the same item.' }
    ],
    tips: [
      'Sales VAT and Withholdings compare the account credit; Purchases VAT compares the debit. The other side (payments, returns) is shown for reference.',
      'Using the same account for sales and purchases VAT (a net account) is normal: each item reads only its own side.',
      'Removing an account does not delete postings; it just stops being used in the reconciliation.'
    ]
  }
};
