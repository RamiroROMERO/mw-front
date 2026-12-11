// Ayuda de Facturación > Ajustes > Formas de pago. Reglas de paymentMethodRules.js y del back (AdminPaymentTypeDTO / PaymentTypeDetailsDTO / PaymentTypeDetailsService).
export default {
  es: {
    title: 'Formas de pago',
    purpose: 'Catálogo de formas de pago (efectivo, tarjeta, crédito, cheques...). Cada forma tiene uno o varios renglones de cuentas ("Detalle") que indican a qué cuenta contable va el dinero, la comisión que cobra el banco y si la venta genera una cuenta por cobrar.',
    steps: [
      'Escriba el nombre, elija el criterio de uso y el tipo de uso.',
      'Marque Predeterminado para el pago si será la forma que se propone por defecto, y pulse Guardar.',
      'Con la forma guardada pulse Detalle para agregar sus cuentas: descripción, cuenta contable, % de comisión y, si aplica, Genera CxC con su cliente.',
      'En el detalle pulse Nuevo para otro renglón o Guardar para registrarlo.',
      'Para dejar de usar una forma de pago desmarque Activo; con Eliminar se da de baja si no está en uso.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre de la forma de pago.', note: 'Máximo 40 caracteres.' },
      { label: 'Criterios de Uso', required: 'yes', description: 'Qué clase de pago es: Efectivo, Tarjeta de Credito, Cuentas por Cobrar, Uso de Aseguradoras, Cheques o Cuentas por Pagar.', note: 'Debe elegir una de las seis opciones.' },
      { label: 'Tipo de Uso', required: 'yes', description: 'Dónde se puede usar: Clientes, Proveedores o Ambos Casos.', note: 'Debe elegir una de las tres opciones.' },
      { label: 'Predeterminado para el pago', required: 'no', description: 'Marca la forma de pago que se propone por defecto.', note: 'Solo puede haber una predeterminada; si ya existe otra el sistema lo rechaza.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado la forma de pago ya no se ofrece al cobrar o pagar.' },
      { label: 'Descripción', required: 'yes', description: 'Detalle: nombre del renglón de cuentas (por ejemplo "POS BAC").', note: 'Máximo 50 caracteres.' },
      { label: 'Cuenta Contable', required: 'yes', description: 'Detalle: cuenta donde se registra el dinero de ese renglón.', note: 'Debe existir, estar activa y ser de movimiento (hasta 10 caracteres). El segundo "Cuenta Contable" es la cuenta de la comisión.' },
      { label: '% Comisión', required: 'no', description: 'Detalle: porcentaje que cobra el banco o procesador de tarjetas sobre la venta.', note: 'De 0 a 100. Si indica cuenta de comisión debe poner un porcentaje mayor que 0.' },
      { label: 'Genera CxC', required: 'no', description: 'Detalle: si se marca, el cobro con esta forma crea una cuenta por cobrar al cliente indicado.' },
      { label: 'Cliente', required: 'conditional', description: 'Detalle: cliente al que se carga la cuenta por cobrar.', note: 'Obligatorio solo si marca Genera CxC; debe ser un cliente activo.' },
    ],
    tips: [
      'Una forma de pago usada en documentos (facturas, compras, cierres, etc.) no se puede eliminar; desactívela.',
      'Un renglón de cuentas que ya está en documentos tampoco se puede borrar.',
      'Si una forma de pago antigua no cumple estas reglas, deberá corregirla antes de poder guardarla otra vez.',
    ],
  },
  en: {
    title: 'Payment methods',
    purpose: 'Catalog of payment methods (cash, card, credit, checks...). Each one has one or more account lines ("Detail") that state which ledger account the money goes to, the commission charged by the bank and whether the sale creates an account receivable.',
    steps: [
      'Enter the name and choose the usage criteria and the type of use.',
      'Tick Predeterminded for Payment if it will be the default method, and press Save.',
      'With the method saved press Detail to add its accounts: description, ledger account, % commission and, if it applies, Generate CxC with its customer.',
      'In the detail press New for another line or Save to record it.',
      'To stop using a payment method uncheck Active; Delete removes it only if it is not in use.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the payment method.', note: 'Maximum 40 characters.' },
      { label: 'Crit Usage', required: 'yes', description: 'Kind of payment: Cash Payment, Credit Card Payment, Accounts Receivable, Use Of Insurance, Checks or Accounts Payable.', note: 'One of the six options must be chosen.' },
      { label: 'Tipe of Use', required: 'yes', description: 'Where it can be used: Customers, Providers or Both Cases.', note: 'One of the three options must be chosen.' },
      { label: 'Predeterminded for Payment', required: 'no', description: 'Marks the payment method offered by default.', note: 'Only one can be the default; if another already exists the system rejects it.' },
      { label: 'Active', required: 'no', description: 'When unchecked the payment method is no longer offered when collecting or paying.' },
      { label: 'Description', required: 'yes', description: 'Detail: name of the account line (for example "POS BAC").', note: 'Maximum 50 characters.' },
      { label: 'Account', required: 'yes', description: 'Detail: account where the money of that line is posted.', note: 'Must exist, be active and be a posting account (up to 10 characters). The second "Account" is the commission account.' },
      { label: '% Commission', required: 'no', description: 'Detail: percentage the bank or card processor charges on the sale.', note: 'From 0 to 100. If you set a commission account the percentage must be greater than 0.' },
      { label: 'Generate CxC', required: 'no', description: 'Detail: when ticked, collecting with this method creates an account receivable for the customer indicated.' },
      { label: 'Customer', required: 'conditional', description: 'Detail: customer charged with the account receivable.', note: 'Only required if Generate CxC is ticked; must be an active customer.' },
    ],
    tips: [
      'A payment method used in documents (invoices, purchases, closings, etc.) cannot be deleted; deactivate it.',
      'An account line already used in documents cannot be deleted either.',
      'If an old payment method does not meet these rules, correct it before saving it again.',
    ],
  },
};
