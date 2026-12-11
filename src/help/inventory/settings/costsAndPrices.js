// Ayuda de Inventario > Ajustes > Costos y Precios. Reglas de costsAndPricesRules.js y de CostsAndPricesRowsDTO / CostsAndPricesService del back.
export default {
  es: {
    title: 'Costos y Precios',
    purpose: 'Permite revisar y cambiar en una sola tabla el costo de los productos y los seis precios de venta de cada presentación. Es una edición rápida: el resto de los datos del producto se cambia en el Catálogo de productos.',
    steps: [
      'Use el campo Buscar para encontrar productos por código o nombre.',
      'Modifique directamente en la tabla el Costo / Und o los precios que necesite.',
      'Pulse Guardar para aplicar todos los cambios hechos.',
      'Pulse Exportar para descargar la tabla en Excel.',
    ],
    fields: [
      { label: 'Buscar', required: 'no', description: 'Filtra la tabla por código o nombre del producto.' },
      { label: 'Código', required: 'no', description: 'Código del producto. Solo se muestra.' },
      { label: 'Nombre del Producto', required: 'no', description: 'Nombre del producto. Solo se muestra; se cambia en el Catálogo de productos.' },
      { label: 'Und. Salida', required: 'no', description: 'Unidad de salida (presentación) a la que corresponden los precios. Solo se muestra.' },
      { label: 'Costo / Und', required: 'conditional', description: 'Costo del producto por unidad.', note: 'Solo lo puede editar quien tenga el permiso "Editar Costos Promedio" (99.02.005); sin él la columna es de solo lectura. Si lo cambia debe ser mayor a 0 para un producto, y solo un servicio puede tener costo 0. Máximo 5 decimales.' },
      { label: 'Precio 1', required: 'yes', description: 'Precio de venta local mínimo de la presentación.', note: 'Número mayor o igual a 0, hasta 2 decimales.' },
      { label: 'Precio 2', required: 'yes', description: 'Precio de venta local medio.', note: 'Número mayor o igual a 0, hasta 2 decimales.' },
      { label: 'Precio 3', required: 'yes', description: 'Precio de venta local máximo.', note: 'Número mayor o igual a 0, hasta 2 decimales.' },
      { label: 'Precio 1 Foráneo', required: 'yes', description: 'Precio foráneo mínimo.', note: 'Número mayor o igual a 0.' },
      { label: 'Precio 2 Foráneo', required: 'yes', description: 'Precio foráneo medio.', note: 'Número mayor o igual a 0.' },
      { label: 'Precio 3 Foráneo', required: 'yes', description: 'Precio foráneo máximo.', note: 'Número mayor o igual a 0.' },
    ],
    tips: [
      'Esta pantalla solo edita costo y precios; nombre, marca, empaque, impuesto y unidades se cambian en el Catálogo de productos.',
      'Si una fila tiene un error, el guardado se rechaza y se indica la columna a corregir.',
      'Cambiar el costo o un precio no modifica los documentos ya emitidos.',
    ],
  },
  en: {
    title: 'Costs and Prices',
    purpose: 'Lets you review and change in a single table the cost of products and the six sale prices of each presentation. It is a quick edit: the rest of the product data is changed in the Product Catalog.',
    steps: [
      'Use the Search field to find products by code or name.',
      'Edit directly in the table the Cost / Unit or the prices you need.',
      'Press Save to apply all the changes made.',
      'Press Export to download the table in Excel.',
    ],
    fields: [
      { label: 'Search', required: 'no', description: 'Filters the table by product code or name.' },
      { label: 'Code', required: 'no', description: 'Product code. Display only.' },
      { label: 'Product Name', required: 'no', description: 'Product name. Display only; changed in the Product Catalog.' },
      { label: 'Output Unit', required: 'no', description: 'Output unit (presentation) the prices belong to. Display only.' },
      { label: 'Cost / Unit', required: 'conditional', description: 'Cost of the product per unit.', note: 'Only users with the "Edit Average Costs" permission (99.02.005) can edit it; otherwise the column is read-only. If changed it must be greater than 0 for a product, and only a service may have cost 0. Maximum 5 decimals.' },
      { label: 'Price 1', required: 'yes', description: 'Minimum local sale price of the presentation.', note: 'Number greater than or equal to 0, up to 2 decimals.' },
      { label: 'Price 2', required: 'yes', description: 'Medium local sale price.', note: 'Number greater than or equal to 0, up to 2 decimals.' },
      { label: 'Price 3', required: 'yes', description: 'Maximum local sale price.', note: 'Number greater than or equal to 0, up to 2 decimals.' },
      { label: 'Price 1 Foreign', required: 'yes', description: 'Minimum foreign price.', note: 'Number greater than or equal to 0.' },
      { label: 'Price 2 Foreign', required: 'yes', description: 'Medium foreign price.', note: 'Number greater than or equal to 0.' },
      { label: 'Price 3 Foreign', required: 'yes', description: 'Maximum foreign price.', note: 'Number greater than or equal to 0.' },
    ],
    tips: [
      'This screen only edits cost and prices; name, brand, packaging, tax and units are changed in the Product Catalog.',
      'If a row has an error, saving is rejected and the column to fix is indicated.',
      'Changing a cost or a price does not modify documents already issued.',
    ],
  },
};
