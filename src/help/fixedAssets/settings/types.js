// Ayuda de Activos Fijos > Ajustes > Tipos de Activo. Las reglas son las de typeRules.js y las del back (TypeDTO / TypeService, SPEC v2-140-sr).
export default {
  es: {
    title: 'Tipos de Activo',
    purpose: 'Es el catálogo de clases de activos fijos (mobiliario, vehículos, equipo, etc.). Cada tipo define la vida útil, el porcentaje residual y las cuentas contables que se usarán al depreciar los activos de ese tipo.',
    steps: [
      'Escriba el código, el nombre, la vida útil y el valor residual.',
      'Elija la cuenta de activo y la cuenta de costo.',
      'Pulse Guardar. El tipo aparece en la tabla.',
      'Para cambiar uno, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Pulse Nuevo para empezar otro tipo.',
    ],
    fields: [
      { label: 'Código', required: 'yes', description: 'Código corto del tipo de activo.', note: 'De 1 a 4 caracteres; se guarda en mayúsculas. Es único y no se puede cambiar una vez guardado el tipo.' },
      { label: 'Correlativo', required: 'no', description: 'Último número usado para codificar los activos de este tipo. Solo se muestra; lo asigna el sistema.' },
      { label: 'Activo', required: 'no', description: 'Si se desmarca, el tipo ya no se ofrece al registrar activos nuevos.' },
      { label: 'Nombre', required: 'yes', description: 'Nombre del tipo de activo.', note: 'De 5 a 50 caracteres.' },
      { label: 'Vida útil', required: 'yes', description: 'Años de vida útil con que se depreciarán los activos de este tipo.', note: 'Número entero de 1 a 99.' },
      { label: 'Valor residual (%)', required: 'yes', description: 'Porcentaje del valor del activo que se espera conservar al final de su vida útil.', note: 'Número entero de 1 a 100.' },
      { label: 'Tipo de Depreciación', required: 'yes', description: 'Método de depreciación. Hoy solo existe Línea recta.' },
      { label: 'Cuenta de Activo', required: 'yes', description: 'Cuenta contable usada en la depreciación de este tipo de activo.', note: 'Debe ser una cuenta de movimiento, activa.' },
      { label: 'Cuenta de Costo', required: 'yes', description: 'Cuenta contable de costo/gasto de la depreciación de este tipo.', note: 'Debe ser una cuenta de movimiento, activa. Se usa cuando el activo no tiene un área con cuenta de gasto propia.' },
    ],
    tips: [
      'Un tipo que ya tiene activos registrados no se puede eliminar; desmárquelo como Activo para dejar de usarlo.',
      'El código no se puede modificar después de guardar.',
    ],
  },
  en: {
    title: 'Asset Types',
    purpose: 'Catalog of fixed asset classes (furniture, vehicles, equipment, etc.). Each type defines the useful life, the residual percentage and the ledger accounts used when depreciating assets of that type.',
    steps: [
      'Enter the code, name, useful life and residual value.',
      'Choose the asset account and the cost account.',
      'Press Save. The type shows in the table.',
      'To change one, press the pencil on its row, edit and save again.',
      'Press New to start another type.',
    ],
    fields: [
      { label: 'Code', required: 'yes', description: 'Short code of the asset type.', note: '1 to 4 characters; saved in uppercase. It is unique and cannot be changed once the type is saved.' },
      { label: 'Correlative', required: 'no', description: 'Last number used to code the assets of this type. Display only; assigned by the system.' },
      { label: 'Active', required: 'no', description: 'When unchecked the type is no longer offered when registering new assets.' },
      { label: 'Name', required: 'yes', description: 'Name of the asset type.', note: '5 to 50 characters.' },
      { label: 'Useful Life', required: 'yes', description: 'Years of useful life used to depreciate assets of this type.', note: 'Whole number from 1 to 99.' },
      { label: 'Residual Value (%)', required: 'yes', description: 'Percentage of the asset value expected to remain at the end of its useful life.', note: 'Whole number from 1 to 100.' },
      { label: 'Depreciation type', required: 'yes', description: 'Depreciation method. Currently only Straight line exists.' },
      { label: 'Asset Account', required: 'yes', description: 'Ledger account used in the depreciation of this asset type.', note: 'Must be an active posting account.' },
      { label: 'Cost Account', required: 'yes', description: 'Cost/expense ledger account for the depreciation of this type.', note: 'Must be an active posting account. Used when the asset has no area with its own expense account.' },
    ],
    tips: [
      'A type that already has registered assets cannot be deleted; uncheck Active to stop using it.',
      'The code cannot be changed after saving.',
    ],
  },
};
