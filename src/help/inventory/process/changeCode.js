// Ayuda de Inventario > Proceso > Cambiar Código a Productos. Reglas de changeCodeRules.js y de ProductCodeChangeService del back.
export default {
  es: {
    title: 'Cambiar Código a Productos',
    purpose: 'Cambia el código, el nombre o la descripción de un producto y actualiza de una sola vez todos los documentos y registros que lo usan (kardex, compras, ventas, cotizaciones, etc.). El cambio queda registrado en una bitácora.',
    steps: [
      'Busque y elija el Producto; se muestran su código, nombre y descripción actuales.',
      'Escriba el Código nuevo (si lo deja vacío se mantiene el actual) y, si lo desea, un Nombre nuevo y una Descripción nueva.',
      'Pulse Cambiar. El sistema muestra una vista previa con las tablas y la cantidad de filas que se van a actualizar.',
      'Confirme en la ventana. Al terminar verá el resumen por tabla del cambio realizado.',
    ],
    fields: [
      { label: 'Producto', required: 'yes', description: 'Producto al que se le cambia el código, nombre o descripción.', note: 'Se busca por código o nombre.' },
      { label: 'Código actual', required: 'no', description: 'Código con que está hoy el producto. Solo se muestra.' },
      { label: 'Nombre actual', required: 'no', description: 'Nombre actual del producto. Solo se muestra.' },
      { label: 'Descripción actual', required: 'no', description: 'Descripción actual del producto. Solo se muestra.' },
      { label: 'Código nuevo', required: 'no', description: 'Código que tendrá el producto.', note: 'Máximo 20 caracteres, sin espacios; se guarda en mayúsculas. Vacío mantiene el actual. No puede ser un código que ya exista, ni siquiera de un producto eliminado.' },
      { label: 'Nombre nuevo', required: 'yes', description: 'Nombre que tendrá el producto.', note: 'Máximo 120 caracteres. Viene precargado con el nombre actual.' },
      { label: 'Descripción nueva', required: 'no', description: 'Descripción que tendrá el producto.', note: 'Máximo 120 caracteres.' },
    ],
    tips: [
      'El cambio se hace en una sola transacción: si algo falla no se cambia nada.',
      'Un producto con muchos movimientos puede tardar unos segundos; conviene hacerlo fuera de horas de mucho uso.',
      'Los códigos de barras, el POS y otros sistemas externos que guardan el código viejo no se actualizan.',
      'Los nombres copiados en documentos históricos no cambian.',
    ],
  },
  en: {
    title: 'Change Code to Products',
    purpose: 'Changes the code, name or description of a product and updates in one go every document and record that uses it (kardex, purchases, sales, quotes, etc.). The change is recorded in a log.',
    steps: [
      'Search and choose the Product; its current code, name and description are shown.',
      'Type the New code (if left empty the current one is kept) and, if you wish, a New name and a New description.',
      'Press Change. The system shows a preview with the tables and the number of rows to be updated.',
      'Confirm in the window. When finished you will see the per-table summary of the change made.',
    ],
    fields: [
      { label: 'Product', required: 'yes', description: 'Product whose code, name or description is changed.', note: 'Searched by code or name.' },
      { label: 'Current code', required: 'no', description: 'Code the product has today. Display only.' },
      { label: 'Current name', required: 'no', description: 'Current name of the product. Display only.' },
      { label: 'Current description', required: 'no', description: 'Current description of the product. Display only.' },
      { label: 'New code', required: 'no', description: 'Code the product will have.', note: 'Maximum 20 characters, no spaces; saved in uppercase. Empty keeps the current one. It cannot be a code that already exists, not even of a deleted product.' },
      { label: 'New name', required: 'yes', description: 'Name the product will have.', note: 'Maximum 120 characters. Preloaded with the current name.' },
      { label: 'New description', required: 'no', description: 'Description the product will have.', note: 'Maximum 120 characters.' },
    ],
    tips: [
      'The change is done in a single transaction: if something fails nothing is changed.',
      'A product with many movements may take a few seconds; it is better to do it outside peak hours.',
      'Barcodes, the POS and other external systems that store the old code are not updated.',
      'Names copied into historical documents do not change.',
    ],
  },
};
