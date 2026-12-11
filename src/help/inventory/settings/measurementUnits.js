// Ayuda de Inventario > Ajustes > Unidades de Medida. Reglas de measurementUnitRules.js y de MeasurementUnitDTO / MeasurementUnitsService del back.
export default {
  es: {
    title: 'Unidades de Medida',
    purpose: 'Es el catálogo de unidades con las que se compran, almacenan y venden los productos (unidad, caja, libra, etc.). Las unidades de empaque se marcan como presentación.',
    steps: [
      'Escriba el código y el nombre de la unidad.',
      'Marque Presentación de Empaque si la unidad es una caja, bulto o similar.',
      'Pulse Guardar. La unidad aparece en la tabla de la derecha.',
      'Para cambiar una, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Para dejar de usar una sin eliminarla, desmarque Activo.',
      'Pulse Limpiar para empezar una nueva; el ícono de eliminar da de baja la unidad.',
    ],
    fields: [
      { label: 'Código', required: 'yes', description: 'Código corto de la unidad; se guarda en mayúsculas.', note: 'Máximo 5 caracteres, único entre las unidades. Una vez guardada no se puede cambiar, porque las conversiones lo usan.' },
      { label: 'Nombre', required: 'yes', description: 'Nombre de la unidad.', note: 'Máximo 25 caracteres.' },
      { label: 'Descripción', required: 'no', description: 'Texto libre para aclarar la unidad.', note: 'Máximo 500 caracteres.' },
      { label: 'Conversión en Base 1', required: 'no', description: 'Equivalencia informativa de la unidad contra la base; solo se guarda y se muestra.', note: 'Número entero mayor o igual a 0; vacío vale 0.' },
      { label: 'Presentación de Empaque', required: 'no', description: 'Marca la unidad como presentación de empaque (caja, bulto...). Es la que se usa al distribuir y fijar precios de venta de un producto.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado la unidad sigue existiendo pero ya no se ofrece en las demás pantallas.' },
    ],
    tips: [
      'Una unidad que ya se usa en productos, cotizaciones, facturas o conversiones no se puede eliminar; desactívela con Activo.',
      'El código no se puede modificar después de guardar.',
    ],
  },
  en: {
    title: 'Units of Measure',
    purpose: 'Catalog of the units in which products are bought, stored and sold (unit, box, pound, etc.). Packaging units are marked as presentation.',
    steps: [
      'Enter the code and name of the unit.',
      'Check Packaging Presentation if the unit is a box, bundle or similar.',
      'Press Save. The unit shows in the table on the right.',
      'To change one, press the pencil on its row, edit and save again.',
      'To stop using one without deleting it, uncheck Active.',
      'Press Clear to start a new one; the delete icon removes the unit.',
    ],
    fields: [
      { label: 'Code', required: 'yes', description: 'Short code of the unit; saved in uppercase.', note: 'Maximum 5 characters, unique among units. Once saved it cannot be changed because conversions use it.' },
      { label: 'Name', required: 'yes', description: 'Name of the unit.', note: 'Maximum 25 characters.' },
      { label: 'Description', required: 'no', description: 'Free text to clarify the unit.', note: 'Maximum 500 characters.' },
      { label: 'Base 1 Conversion', required: 'no', description: 'Informational equivalence of the unit against the base; it is only saved and shown.', note: 'Whole number greater than or equal to 0; empty means 0.' },
      { label: 'Packaging Presentation', required: 'no', description: 'Marks the unit as a packaging presentation (box, bundle...). It is the one used when distributing a product and setting its sale prices.' },
      { label: 'Active', required: 'no', description: 'When unchecked the unit still exists but is no longer offered in other screens.' },
    ],
    tips: [
      'A unit already used in products, quotes, invoices or conversions cannot be deleted; deactivate it with Active.',
      'The code cannot be changed after saving.',
    ],
  },
};
