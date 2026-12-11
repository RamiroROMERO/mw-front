// Ayuda de Inventario > Ajustes > Factores de Conversión. Reglas de conversionFactorRules.js y de ConversionFactorDTO / ConversionFactorsService del back.
export default {
  es: {
    title: 'Factores de Conversión',
    purpose: 'Define cuántas unidades de salida equivalen a una unidad de entrada (por ejemplo, 1 caja = 12 unidades). Estas equivalencias se usan para convertir cantidades entre unidades de medida.',
    steps: [
      'Elija la Unidad de Entrada y la Unidad de Salida.',
      'Escriba el Factor de Conversión.',
      'Pulse Guardar. La conversión aparece en la tabla de la derecha.',
      'Para cambiar una, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Pulse Agregar Todas para crear automáticamente la conversión 1 a 1 de cada unidad activa que todavía no la tenga.',
      'Pulse Limpiar para empezar una conversión nueva.',
    ],
    fields: [
      { label: 'Unidad de Entrada', required: 'yes', description: 'Unidad desde la que se convierte.', note: 'Debe ser una unidad de medida existente.' },
      { label: 'Unidad de Salida', required: 'yes', description: 'Unidad a la que se convierte.', note: 'Debe ser una unidad de medida existente. El par entrada/salida no puede repetirse.' },
      { label: 'Factor de Conversión', required: 'yes', description: 'Cuántas unidades de salida hay en una de entrada.', note: 'Mayor que 0, con hasta 15 enteros y 5 decimales.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado la conversión sigue existiendo pero ya no se usa.' },
    ],
    tips: [
      'Agregar Todas no duplica: solo crea las conversiones 1 a 1 que faltan.',
      'Las unidades se crean y mantienen en la pantalla Unidades de Medida.',
    ],
  },
  en: {
    title: 'Conversion Factors',
    purpose: 'Defines how many output units equal one input unit (for example, 1 box = 12 units). These equivalences are used to convert quantities between units of measure.',
    steps: [
      'Choose the Input Unit and the Output Unit.',
      'Enter the Conversion Factor.',
      'Press Save. The conversion shows in the table on the right.',
      'To change one, press the pencil on its row, edit and save again.',
      'Press Add All to automatically create the 1-to-1 conversion of every active unit that does not have it yet.',
      'Press Clear to start a new conversion.',
    ],
    fields: [
      { label: 'Input Unit', required: 'yes', description: 'Unit being converted from.', note: 'Must be an existing unit of measure.' },
      { label: 'Output Unit', required: 'yes', description: 'Unit being converted to.', note: 'Must be an existing unit of measure. The input/output pair cannot be repeated.' },
      { label: 'Conversion Factor', required: 'yes', description: 'How many output units there are in one input unit.', note: 'Greater than 0, with up to 15 integer digits and 5 decimals.' },
      { label: 'Active', required: 'no', description: 'When unchecked the conversion still exists but is no longer used.' },
    ],
    tips: [
      'Add All does not duplicate: it only creates the missing 1-to-1 conversions.',
      'Units are created and maintained in the Units of Measure screen.',
    ],
  },
};
