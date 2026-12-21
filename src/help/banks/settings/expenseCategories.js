// Ayuda de Bancos > Ajustes > Categorías de Gasto de Anticipos (SPEC v2-218-sr).
export default {
  es: {
    title: 'Categorías de Gasto de Anticipos',
    purpose: 'Define la cuenta de anticipos a empleados y las categorías de gasto (alimentación, transporte, hospedaje...) con su cuenta contable. Son la base de Anticipos y Viáticos: cada gasto que el empleado justifica se carga a la cuenta de su categoría.',
    steps: [
      'En Cuenta de anticipos, elija la cuenta de activo donde queda el anticipo pendiente de liquidar y pulse Guardar cuenta.',
      'Pulse Nueva categoría, escriba el Nombre, elija la Cuenta de gasto y marque si Exige número de comprobante en cada gasto. Pulse Guardar.',
      'Para cambiar una categoría pulse Editar; para quitarla, el icono de eliminar (no se puede si ya tiene gastos registrados).',
    ],
    fields: [
      { label: 'Cuenta de anticipos a empleados', required: 'yes', description: 'Cuenta contable de movimiento donde queda el anticipo hasta liquidarse.', note: 'Los cheques y transferencias de anticipos llevan una línea de gastos contra esta cuenta.' },
      { label: 'Nombre', required: 'yes', description: 'Nombre de la categoría.', note: 'De 2 a 80 caracteres; no se repite entre categorías activas.' },
      { label: 'Cuenta de gasto', required: 'yes', description: 'Cuenta contable donde se carga el gasto de esta categoría.', note: 'Debe ser de movimiento y activa, sin detalle de cliente o proveedor.' },
      { label: 'Exige número de comprobante en cada gasto', required: 'no', description: 'Si está marcada, no se puede guardar un gasto de la categoría sin número de comprobante.' },
    ],
    tips: [
      'Sin la cuenta de anticipos configurada no se pueden vincular pagos ni liquidar.',
      'Varias categorías pueden compartir la misma cuenta de gasto.',
      'Estas opciones las administra Contabilidad: requieren el privilegio de ajustes de anticipos.',
    ],
  },
  en: {
    title: 'Advance Expense Categories',
    purpose: 'Defines the employee advances account and the expense categories (meals, transport, lodging...) with their account. They are the basis of Advances and Per Diems: each expense the employee justifies is charged to the account of its category.',
    steps: [
      'Under Advances account, choose the asset account where the advance pending settlement stays and press Save account.',
      'Press New category, type the Name, choose the Expense account and mark whether it Requires a receipt number on each expense. Press Save.',
      'To change a category press Edit; to remove it, the delete icon (not possible if it already has recorded expenses).',
    ],
    fields: [
      { label: 'Employee advances account', required: 'yes', description: 'Posting account where the advance stays until it is settled.', note: 'Advance checks and transfers carry an expense line against this account.' },
      { label: 'Name', required: 'yes', description: 'Name of the category.', note: '2 to 80 characters; not repeated among active categories.' },
      { label: 'Expense account', required: 'yes', description: 'Account where the expense of this category is charged.', note: 'It must be an active posting account with no customer or provider detail.' },
      { label: 'Requires a receipt number on each expense', required: 'no', description: 'If checked, an expense of the category cannot be saved without a receipt number.' },
    ],
    tips: [
      'Without the advances account configured, payments cannot be linked nor advances settled.',
      'Several categories can share the same expense account.',
      'Accounting manages these options: they need the advances settings privilege.',
    ],
  },
};
