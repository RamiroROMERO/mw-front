// Ayuda de Ajustes > Tipos de Proveedor. Reglas de AccountTypeDTO / AccountTypeService (v2-159-sr) y de useProviderTypes.js.
export default {
  es: {
    title: 'Tipos de Proveedor',
    purpose: 'Clasifica a los proveedores y define las cuentas contables por defecto que se copian a cada proveedor nuevo del tipo (cuenta por pagar, descuento, impuesto y otras).',
    steps: [
      'Escriba el Nombre y, si quiere, la Descripcion.',
      'Elija la Cta. por pagar, la Cta. Descuento y la Cta. Impuesto; las demás cuentas son opcionales.',
      'Marque Incluir en Flujo de Caja si los proveedores de este tipo deben aparecer en ese reporte.',
      'Pulse Guardar. El tipo aparece en la tabla.',
      'Para modificar uno, use el lápiz de su fila; para eliminarlo, el ícono de eliminar. Pulse Nuevo para empezar otro.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre del tipo de proveedor.', note: 'Más de 5 y hasta 100 caracteres. No puede repetirse.' },
      { label: 'Descripcion', required: 'no', description: 'Detalle del tipo.', note: 'Hasta 250 caracteres.' },
      { label: 'Cta. por pagar', required: 'yes', description: 'Cuenta contable de la cuenta por pagar del proveedor.', note: 'Debe ser una cuenta activa de movimiento.' },
      { label: 'Cta. Descuento', required: 'yes', description: 'Cuenta contable de los descuentos.', note: 'Debe ser una cuenta activa de movimiento.' },
      { label: 'Cta. Impuesto', required: 'yes', description: 'Cuenta contable del impuesto.', note: 'Debe ser una cuenta activa de movimiento.' },
      { label: 'Cta. Flete', required: 'no', description: 'Cuenta contable del flete.', note: 'Si la elige, debe ser una cuenta activa de movimiento.' },
      { label: 'Cta. Bonificacion', required: 'no', description: 'Cuenta contable de las bonificaciones.', note: 'Si la elige, debe ser una cuenta activa de movimiento.' },
      { label: 'Cta. Otras', required: 'no', description: 'Cuenta contable de otros recargos.', note: 'Si la elige, debe ser una cuenta activa de movimiento.' },
      { label: 'Incluir en Flujo de Caja', required: 'no', description: 'Incluye a los proveedores de este tipo en el flujo de efectivo.' },
      { label: 'Activo', required: 'no', description: 'Si lo desmarca, el tipo deja de ofrecerse.' },
    ],
    tips: [
      'Las cuentas se copian a los proveedores nuevos; los ya creados no cambian solos.',
      'Un tipo que ya usan proveedores no se puede eliminar; desactívelo con Activo.',
      'Las cuentas obligatorias solo se exigen mientras el tipo está activo.',
    ],
  },
  en: {
    title: 'Provider Types',
    purpose: 'Classifies providers and defines the default ledger accounts copied to each new provider of the type (accounts payable, discount, tax and others).',
    steps: [
      'Enter the Name and, if you wish, the Description.',
      'Choose Acct. Payable, Acct. Discount and Acct. Tax; the other accounts are optional.',
      'Check Include in Cash Flow if providers of this type should appear in that report.',
      'Press Save. The type appears in the table.',
      'To edit one, use the pencil on its row; to delete it, use the delete icon. Press New to start another.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the provider type.', note: 'More than 5 and up to 100 characters. It cannot be repeated.' },
      { label: 'Description', required: 'no', description: 'Detail of the type.', note: 'Up to 250 characters.' },
      { label: 'Acct. Payable', required: 'yes', description: 'Ledger account for the provider accounts payable.', note: 'Must be an active posting account.' },
      { label: 'Acct. Discount', required: 'yes', description: 'Ledger account for discounts.', note: 'Must be an active posting account.' },
      { label: 'Acct. Tax', required: 'yes', description: 'Ledger account for tax.', note: 'Must be an active posting account.' },
      { label: 'Acct. Freight', required: 'no', description: 'Ledger account for freight.', note: 'If chosen, it must be an active posting account.' },
      { label: 'Acct. Bonification', required: 'no', description: 'Ledger account for bonuses.', note: 'If chosen, it must be an active posting account.' },
      { label: 'Acct. Other', required: 'no', description: 'Ledger account for other charges.', note: 'If chosen, it must be an active posting account.' },
      { label: 'Include in Cash Flow', required: 'no', description: 'Includes providers of this type in the cash flow.' },
      { label: 'Active', required: 'no', description: 'If unchecked, the type is no longer offered.' },
    ],
    tips: [
      'Accounts are copied to new providers; existing ones do not change by themselves.',
      'A type already used by providers cannot be deleted; deactivate it with Active.',
      'Required accounts are only demanded while the type is active.',
    ],
  },
};
