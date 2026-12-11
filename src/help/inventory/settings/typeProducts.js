// Ayuda de Inventario > Ajustes > Tipos de Producto. Reglas de typeProductRules.js y de TypeProductDTO del back.
export default {
  es: {
    title: 'Tipos de Producto',
    purpose: 'Es el catálogo de clasificaciones de productos. Cada tipo tiene un código inicial y un correlativo con los que el sistema genera los códigos de los productos nuevos, y puede llevar sus cuentas contables.',
    steps: [
      'Escriba el nombre, el código inicial y, si lo desea, el correlativo y la descripción.',
      'Elija las cuentas contables (inventario, costo, gasto e ingreso) si las necesita.',
      'Pulse Guardar. El tipo aparece en la tabla de la derecha.',
      'Para cambiar uno, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Pulse Exportar para descargar el listado de tipos en Excel.',
      'Pulse Limpiar para empezar un tipo nuevo.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre del tipo de producto; se guarda en mayúsculas.', note: 'Máximo 50 caracteres.' },
      { label: 'Descripción', required: 'no', description: 'Texto libre para aclarar el tipo.', note: 'Máximo 500 caracteres.' },
      { label: 'Código Inicial', required: 'yes', description: 'Prefijo con el que se arman los códigos de los productos de este tipo (por ejemplo HPL-00001).', note: 'Máximo 4 caracteres, en mayúsculas. No se puede cambiar después de guardar.' },
      { label: 'Correlativo', required: 'no', description: 'Último número usado para generar códigos de este tipo.', note: 'Exactamente 5 dígitos; vacío vale 00000. No se edita después de guardar: avanza solo al generar códigos.' },
      { label: 'Cta. de Inventario', required: 'no', description: 'Cuenta contable de inventario del tipo.' },
      { label: 'Cta. de Costo', required: 'no', description: 'Cuenta contable de costo del tipo.' },
      { label: 'Cta. de Gasto', required: 'no', description: 'Cuenta contable de gasto del tipo.' },
      { label: 'Cta. de Ingreso', required: 'no', description: 'Cuenta contable de ingreso del tipo.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado el tipo sigue existiendo pero ya no se ofrece al crear productos.' },
    ],
    tips: [
      'El código inicial y el correlativo quedan bloqueados una vez guardado el tipo, porque los productos ya creados dependen de ellos.',
      'Las cuentas contables deben existir y estar activas.',
    ],
  },
  en: {
    title: 'Product Types',
    purpose: 'Catalog of product classifications. Each type has an initial code and a sequence used by the system to generate the codes of new products, and it can carry its ledger accounts.',
    steps: [
      'Enter the name, the initial code and, if you wish, the sequence and description.',
      'Choose the ledger accounts (inventory, cost, expense and income) if you need them.',
      'Press Save. The type shows in the table on the right.',
      'To change one, press the pencil on its row, edit and save again.',
      'Press Export to download the list of types in Excel.',
      'Press Clear to start a new type.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the product type; saved in uppercase.', note: 'Maximum 50 characters.' },
      { label: 'Description', required: 'no', description: 'Free text to clarify the type.', note: 'Maximum 500 characters.' },
      { label: 'Initial Code', required: 'yes', description: 'Prefix used to build the codes of products of this type (for example HPL-00001).', note: 'Maximum 4 characters, uppercase. It cannot be changed after saving.' },
      { label: 'Correlative', required: 'no', description: 'Last number used to generate codes of this type.', note: 'Exactly 5 digits; empty means 00000. It is not editable after saving: it advances on its own when codes are generated.' },
      { label: 'Inventory Account', required: 'no', description: 'Inventory ledger account of the type.' },
      { label: 'Cost Account', required: 'no', description: 'Cost ledger account of the type.' },
      { label: 'Expense Account', required: 'no', description: 'Expense ledger account of the type.' },
      { label: 'Income Account', required: 'no', description: 'Income ledger account of the type.' },
      { label: 'Active', required: 'no', description: 'When unchecked the type still exists but is no longer offered when creating products.' },
    ],
    tips: [
      'The initial code and the sequence are locked once the type is saved, because already created products depend on them.',
      'Ledger accounts must exist and be active.',
    ],
  },
};
