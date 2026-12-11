// Ayuda de Facturación > Ajustes > Descuentos. Las reglas son las de discountRules.js y las del back (AdminDiscountDTO / AdminDiscountService).
export default {
  es: {
    title: 'Descuentos',
    purpose: 'Es el catálogo de descuentos que se pueden aplicar al facturar. Cada descuento tiene un nombre, un porcentaje y, si la empresa lleva Contabilidad, la cuenta contable donde se registra lo descontado.',
    steps: [
      'Escriba la descripción y el porcentaje; elija la cuenta contable si se le pide.',
      'Pulse Guardar. El descuento aparece en la tabla de la derecha.',
      'Para cambiar uno, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Para dejar de usar uno sin eliminarlo, desmarque Activo.',
      'Pulse Limpiar para empezar un descuento nuevo.',
    ],
    fields: [
      { label: 'Descripción', required: 'yes', description: 'Nombre del descuento tal como lo verá el usuario al facturar.', note: 'De 5 a 50 caracteres.' },
      { label: 'Cantidad %', required: 'yes', description: 'Porcentaje que se descuenta del valor.', note: 'Mayor que 0 y hasta 100, con máximo 2 decimales (por ejemplo 12.5).' },
      { label: 'Cuenta', required: 'conditional', description: 'Cuenta contable donde se carga el descuento otorgado.', note: 'Solo es obligatoria si la empresa tiene Contabilidad activa. Debe ser una cuenta de movimiento, activa.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado el descuento sigue existiendo pero ya no se ofrece al facturar.' },
    ],
    tips: [
      'Un descuento que ya se usó en facturas no se puede eliminar; desactívelo con Activo.',
      'Las facturas ya emitidas no cambian si luego modifica el porcentaje.',
    ],
  },
  en: {
    title: 'Discounts',
    purpose: 'Catalog of discounts that can be applied when invoicing. Each discount has a name, a percentage and, if the company uses Accounting, the ledger account where the discount is recorded.',
    steps: [
      'Enter the description and percentage; choose the ledger account if requested.',
      'Press Save. The discount shows in the table on the right.',
      'To change one, press the pencil on its row, edit and save again.',
      'To stop using one without deleting it, uncheck Active.',
      'Press Clear to start a new discount.',
    ],
    fields: [
      { label: 'Description', required: 'yes', description: 'Name of the discount as the user will see it when invoicing.', note: '5 to 50 characters.' },
      { label: 'Amount %', required: 'yes', description: 'Percentage taken off the value.', note: 'Greater than 0 and up to 100, max 2 decimals (e.g. 12.5).' },
      { label: 'Account', required: 'conditional', description: 'Ledger account charged with the discount granted.', note: 'Only required when the company has Accounting active. Must be an active posting account.' },
      { label: 'Active', required: 'no', description: 'When unchecked the discount still exists but is no longer offered when invoicing.' },
    ],
    tips: [
      'A discount already used in invoices cannot be deleted; deactivate it with Active.',
      'Invoices already issued do not change if the percentage is edited later.',
    ],
  },
};
