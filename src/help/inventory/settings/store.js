// Ayuda de Inventario > Ajustes > Almacenes. Reglas de storeRules.js y de StoreDTO / StoreService del back.
export default {
  es: {
    title: 'Almacenes',
    purpose: 'Es el catálogo de almacenes y centros de destino de la empresa. Un almacén guarda existencias; un centro de destino es el lugar al que se envían o cargan consumos (por ejemplo un departamento).',
    steps: [
      'Escriba el nombre, elija el tipo y, si lo desea, una descripción.',
      'Si la empresa lleva Contabilidad, elija las cuentas contables del almacén.',
      'Pulse Guardar. El almacén aparece en la tabla de la derecha.',
      'Para cambiar uno, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Para dejar de usar uno sin eliminarlo, desmarque Activo.',
      'Pulse Limpiar para empezar un registro nuevo; el ícono de eliminar da de baja el almacén.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre del almacén o centro de destino.', note: 'Máximo 50 caracteres.' },
      { label: 'Tipo', required: 'yes', description: 'Define si es Almacén, Centro de Destino o Ambos.', note: 'Debe elegir una opción; no tiene valor por defecto.' },
      { label: 'Descripción', required: 'no', description: 'Texto libre para identificar mejor el lugar.', note: 'Máximo 500 caracteres.' },
      { label: 'Crédito Fertilizantes', required: 'no', description: 'Marca si el almacén maneja crédito de fertilizantes.', note: 'Solo aparece si la empresa tiene control de café.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado el almacén sigue existiendo pero ya no se ofrece en las demás pantallas.' },
      { label: 'Cuenta de Almacen', required: 'conditional', description: 'Cuenta contable de inventario del almacén.', note: 'Solo se muestra si la empresa tiene Contabilidad activa y es obligatoria cuando el tipo no es Centro de Destino. Debe ser una cuenta de movimiento, activa.' },
      { label: 'Cuenta de Costo', required: 'no', description: 'Cuenta contable de costo asociada al almacén.' },
      { label: 'Cuenta de Gasto', required: 'no', description: 'Cuenta contable de gasto asociada al almacén (se usa, por ejemplo, al cargar consumos).' },
    ],
    tips: [
      'Un almacén que ya tiene movimientos o documentos no se puede eliminar; desactívelo con Activo.',
      'Las cuentas contables deben existir, estar activas y ser de movimiento.',
    ],
  },
  en: {
    title: 'Warehouses',
    purpose: 'Catalog of the company warehouses and destination centers. A warehouse holds stock; a destination center is where consumption is sent or charged (for example a department).',
    steps: [
      'Enter the name, choose the type and, if you wish, a description.',
      'If the company uses Accounting, choose the warehouse ledger accounts.',
      'Press Save. The warehouse shows in the table on the right.',
      'To change one, press the pencil on its row, edit and save again.',
      'To stop using one without deleting it, uncheck Active.',
      'Press Clear to start a new record; the delete icon removes the warehouse.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the warehouse or destination center.', note: 'Maximum 50 characters.' },
      { label: 'Type', required: 'yes', description: 'Defines whether it is a Warehouse, Destination Center or Both.', note: 'You must pick an option; there is no default.' },
      { label: 'Description', required: 'no', description: 'Free text to better identify the place.', note: 'Maximum 500 characters.' },
      { label: 'Fertilizer Credit', required: 'no', description: 'Marks whether the warehouse handles fertilizer credit.', note: 'Only shown when the company has coffee control.' },
      { label: 'Active', required: 'no', description: 'When unchecked the warehouse still exists but is no longer offered in other screens.' },
      { label: 'Warehouse Account', required: 'conditional', description: 'Inventory ledger account of the warehouse.', note: 'Only shown when the company has Accounting active and required when the type is not Destination Center. Must be an active posting account.' },
      { label: 'Cost Account', required: 'no', description: 'Cost ledger account associated with the warehouse.' },
      { label: 'Expense Account', required: 'no', description: 'Expense ledger account associated with the warehouse (used, for example, when charging consumption).' },
    ],
    tips: [
      'A warehouse that already has movements or documents cannot be deleted; deactivate it with Active.',
      'Ledger accounts must exist, be active and be posting accounts.',
    ],
  },
};
