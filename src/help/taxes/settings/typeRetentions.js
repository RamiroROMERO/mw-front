// Ayuda de Impuestos > Ajustes > Tipos de Retención. Reglas de withholdingTypeRules.js y WithholdingTypeDTO / WithholdingTypeService (mw-back).
export default {
  es: {
    title: 'Tipos de Retención',
    purpose: 'Es el catálogo de retenciones de impuestos que la empresa aplica a sus proveedores (por ejemplo ISV 12.5 % o ISR 1 %). Cada tipo tiene su porcentaje, su código SAR y la cuenta contable donde se registra la retención; se usa luego en el Comprobante de Retención.',
    steps: [
      'Escriba la Descripcion y el Porcentaje.',
      'Escriba el Codigo SAR y elija la Cuenta Contable donde se registra la retención.',
      'Si lo necesita, elija el Tipo de Reporte con que aparece en los reportes de impuestos.',
      'Deje marcado Activo y pulse Guardar. El tipo aparece en la tabla.',
      'Para cambiar uno, pulse Editar en su fila, modifique y guarde.',
      'Para dejar de usar uno, pulse Desactivar en su fila y confirme.',
    ],
    fields: [
      { label: 'Descripcion', required: 'yes', description: 'Nombre de la retención tal como se verá al emitir comprobantes.', note: 'Máximo 80 caracteres.' },
      { label: 'Porcentaje', required: 'yes', description: 'Porcentaje que se retiene.', note: 'Mayor que 0 y hasta 100, con máximo 2 decimales.' },
      { label: 'Cuenta Contable', required: 'yes', description: 'Cuenta contable a la que se acredita la retención.', note: 'Debe existir y ser una cuenta válida del catálogo; se valida siempre al guardar, salvo si solo se cambia el estado.' },
      { label: 'Codigo SAR', required: 'yes', description: 'Código con el que la SAR identifica este tipo de retención.', note: 'Número entero mayor que 0.' },
      { label: 'Tipo de Reporte', required: 'no', description: 'Clasificación con la que aparece en los reportes de impuestos; puede quedar sin reporte.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado el tipo ya no se ofrece al emitir comprobantes.' },
    ],
    tips: [
      'No se borra un tipo de retención: la única baja es desactivarlo.',
      'Cambiar el porcentaje no modifica los comprobantes ya emitidos.',
    ],
  },
  en: {
    title: 'Retention Types',
    purpose: 'Catalog of tax withholdings the company applies to its providers (for example 12.5% VAT or 1% income tax). Each type has its percentage, its SAR code and the ledger account where the withholding is recorded; it is later used in the Withholding Receipt.',
    steps: [
      'Enter the Description and the Percentage.',
      'Enter the SAR Code and choose the Ledger Account where the withholding is recorded.',
      'If needed, choose the Report Type under which it appears in the tax reports.',
      'Leave Active checked and press Save. The type shows in the table.',
      'To change one, press Edit on its row, modify and save.',
      'To stop using one, press Disable on its row and confirm.',
    ],
    fields: [
      { label: 'Description', required: 'yes', description: 'Name of the withholding as it will be seen when issuing receipts.', note: 'Maximum 80 characters.' },
      { label: 'Porcentage', required: 'yes', description: 'Percentage withheld.', note: 'Greater than 0 and up to 100, with at most 2 decimals.' },
      { label: 'Ledger Account', required: 'yes', description: 'Ledger account the withholding is credited to.', note: 'It must exist and be a valid catalog account; it is always validated when saving, except when only the status changes.' },
      { label: 'Code SAR', required: 'yes', description: 'Code the SAR uses to identify this type of withholding.', note: 'Integer greater than 0.' },
      { label: 'Report Type', required: 'no', description: 'Classification under which it appears in the tax reports; it can be left without a report.' },
      { label: 'Active', required: 'no', description: 'When unchecked the type is no longer offered when issuing receipts.' },
    ],
    tips: [
      'A retention type is never deleted: the only way to remove it is to deactivate it.',
      'Changing the percentage does not modify receipts already issued.',
    ],
  },
};
