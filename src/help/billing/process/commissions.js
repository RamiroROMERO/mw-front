// Ayuda de Facturación > Proceso > Comisiones de Vendedores. Reglas del back (modules/billing/commissions).
export default {
  es: {
    title: 'Comisiones de Vendedores',
    purpose: 'Calcula cada mes la comisión de los vendedores sobre lo facturado (restando devoluciones), con el porcentaje de su tipo de precio y escalas por meta de ventas. La liquidación se aprueba y se paga: al pagar se crea la cuenta por pagar de cada vendedor y la partida contable.',
    steps: [
      'Elija el Período (mes) y pulse Vista previa para ver cuánto le corresponde a cada vendedor.',
      'Pulse Generar liquidación para guardarla en Borrador.',
      'Abra la liquidación, revise el detalle y pulse Aprobar.',
      'Con la liquidación aprobada pulse Pagar: se crea una cuenta por pagar por vendedor (contra su proveedor) y una partida al gasto de comisiones.',
      'Al abrir una liquidación, use PDF o Excel en la fila de cada vendedor para su estado de cuenta (el PDF se abre en un visor; quien solo ve lo suyo tiene un botón general con su propio estado).',
      'Una liquidación en Borrador o Aprobada se puede Deshacer; una Pagada ya no.',
    ],
    fields: [
      { label: 'Período', required: 'yes', description: 'Mes que se liquida.', note: 'Formato AAAA-MM; no puede ser futuro.' },
      { label: 'Cuenta de gasto de comisiones', required: 'yes', description: 'Cuenta de gasto a la que se carga la comisión al pagar.', note: 'Solo cuentas de movimiento.' },
      { label: 'Vendedor (vacío = general)', required: 'no', description: 'Vendedor al que aplica la escala; vacío aplica a todos.' },
      { label: 'Ventas desde', required: 'yes', description: 'Ventas del mes desde las que aplica el porcentaje adicional.', note: 'Mayor o igual a 0.' },
      { label: '% adicional', required: 'yes', description: 'Porcentaje adicional sobre las ventas del vendedor al alcanzar la meta.', note: 'Mayor que 0 y hasta 100.' },
      { label: 'Proveedor para pagar', required: 'yes', description: 'Proveedor al que se le crea la cuenta por pagar de la comisión.', note: 'Si no existe, use Crear proveedor.' },
      { label: 'RTN / DNI', required: 'yes', description: 'RTN o identidad del proveedor nuevo.', note: 'Al menos 13 caracteres.' },
      { label: 'Tipo de proveedor', required: 'yes', description: 'Tipo de proveedor; de él se toman las cuentas contables.' },
    ],
    tips: [
      'Solo comisionan los productos marcados para pagar comisión y el porcentaje sale del tipo de precio de cada línea.',
      'Aprobar, pagar y deshacer exigen un permiso especial; el estado de cuenta de todos los vendedores también.',
      'Las liquidaciones se hacen en orden: no se liquida un mes si ya hay uno posterior.',
      'Cada código de vendedor debe ser de un solo usuario: si dos vendedores comparten código, la vista previa lo avisa y no se puede liquidar hasta corregirlo en Usuarios.',
    ],
  },
  en: {
    title: 'Seller Commissions',
    purpose: 'Calculates each month the sellers commission on invoiced sales (minus returns), using the percent of their price type and sales goal tiers. The settlement is approved and paid: paying creates each seller payable and the journal entry.',
    steps: [
      'Choose the Period (month) and press Preview to see what each seller earns.',
      'Press Generate settlement to save it as Draft.',
      'Open the settlement, review the detail and press Approve.',
      'With the settlement approved press Pay: one payable per seller (against their provider) and one entry to the commissions expense are created.',
      'When you open a settlement, use PDF or Excel on each seller row for their statement (the PDF opens in a viewer; a user who only sees their own has one general button with their own statement).',
      'A Draft or Approved settlement can be undone; a Paid one cannot.',
    ],
    fields: [
      { label: 'Period', required: 'yes', description: 'Month being settled.', note: 'YYYY-MM format; cannot be in the future.' },
      { label: 'Commissions expense account', required: 'yes', description: 'Expense account charged when paying.', note: 'Posting accounts only.' },
      { label: 'Seller (empty = general)', required: 'no', description: 'Seller the tier applies to; empty applies to all.' },
      { label: 'Sales from', required: 'yes', description: 'Monthly sales from which the extra percent applies.', note: 'Greater than or equal to 0.' },
      { label: 'Extra %', required: 'yes', description: 'Extra percent on the seller sales when the goal is reached.', note: 'Greater than 0 and up to 100.' },
      { label: 'Provider to pay', required: 'yes', description: 'Provider that receives the commission payable.', note: 'If none exists, use Create provider.' },
      { label: 'Tax ID', required: 'yes', description: 'Tax ID of the new provider.', note: 'At least 13 characters.' },
      { label: 'Provider type', required: 'yes', description: 'Provider type; the accounts are taken from it.' },
    ],
    tips: [
      'Only products flagged to pay commission count and the percent comes from each line price type.',
      'Approve, pay and undo need a special permission; so does the statement of all sellers.',
      'Settlements are done in order: a month cannot be settled if a later one exists.',
      'Each seller code must belong to one user: if two sellers share a code, the preview warns and the settlement is blocked until it is fixed in Users.',
    ],
  },
};
