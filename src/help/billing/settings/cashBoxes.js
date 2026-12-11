// Ayuda de Facturación > Ajustes > Cajas de cobro. Reglas de cashBoxRules.js y del back (FacSetCashDTO / FacSetCashService).
export default {
  es: {
    title: 'Cajas de cobro',
    purpose: 'Catálogo de las cajas donde se cobra (por ejemplo "Caja principal"). Cada caja indica la cuenta contable del efectivo, la cuenta donde se deposita lo cobrado y, si quiere, el área de facturación con la que trabaja.',
    steps: [
      'Escriba el nombre de la caja.',
      'Elija la Cuenta de Efectivo y la Cuenta de Depósito (ambas obligatorias) y, si lo desea, el Área de Facturación.',
      'Pulse Guardar. La caja aparece en la tabla.',
      'Para modificar una, selecciónela en la tabla, cambie lo necesario y guarde de nuevo.',
      'Para dejar de usar una caja sin eliminarla, desmarque Activo; con Eliminar se da de baja si nunca se ha usado.',
      'Pulse Nuevo para empezar una caja distinta.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre de la caja de cobro.', note: 'De 5 a 40 caracteres.' },
      { label: 'Cuenta de Efectivo', required: 'yes', description: 'Cuenta contable en la que se registra el efectivo que entra a la caja.', note: 'Debe ser una cuenta de movimiento, activa y existente (hasta 20 caracteres).' },
      { label: 'Cuenta de Depósito', required: 'yes', description: 'Cuenta contable donde se registra lo que se deposita de esa caja.', note: 'Debe ser una cuenta de movimiento, activa y existente (hasta 20 caracteres).' },
      { label: 'Area de Facturacion', required: 'no', description: 'Área de facturación con la que trabaja la caja.', note: 'Si lo deja vacío la caja queda sin área. Si elige una, debe ser un área de facturación activa.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado la caja sigue existiendo pero ya no se ofrece al cobrar.' },
    ],
    tips: [
      'Una caja que ya tiene facturas, cierres, cancelaciones o movimientos no se puede eliminar; desactívela.',
      'Las cajas no se borran físicamente: al eliminarlas solo se dan de baja.',
    ],
  },
  en: {
    title: 'Cash registers',
    purpose: 'Catalog of the cash registers where payments are collected (for example "Main register"). Each one states the ledger account for cash, the account where collections are deposited and, optionally, the billing area it works with.',
    steps: [
      'Enter the name of the register.',
      'Choose the Cash Account and the Deposit Account (both required) and, if you wish, the Billing Area.',
      'Press Save. The register shows in the table.',
      'To change one, select it in the table, edit and save again.',
      'To stop using a register without deleting it, uncheck Active; Delete removes it only if it was never used.',
      'Press New to start another register.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the cash register.', note: '5 to 40 characters.' },
      { label: 'Cash Account', required: 'yes', description: 'Ledger account where the cash entering the register is posted.', note: 'Must be an existing, active posting account (up to 20 characters).' },
      { label: 'Deposit Account', required: 'yes', description: 'Ledger account where what is deposited from that register is posted.', note: 'Must be an existing, active posting account (up to 20 characters).' },
      { label: 'Default Billing Area', required: 'no', description: 'Billing area the register works with.', note: 'If left empty the register has no area. If chosen, it must be an active billing area.' },
      { label: 'Active', required: 'no', description: 'When unchecked the register still exists but is no longer offered when collecting.' },
    ],
    tips: [
      'A register that already has invoices, closings, cancellations or movements cannot be deleted; deactivate it.',
      'Registers are never physically removed: deleting only deactivates them.',
    ],
  },
};
