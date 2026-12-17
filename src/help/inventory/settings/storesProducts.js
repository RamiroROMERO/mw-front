// Ayuda de Inventario > Ajustes > Almacenes y Productos. Reglas de storesProductsRules.js y de ProductStoreDTO / ProductStoreService del back.
export default {
  es: {
    title: 'Almacenes y Productos',
    purpose: 'Asigna productos a cada almacén y define su ubicación y sus cantidades mínima y máxima. Un producto debe estar asignado a un almacén para poder moverlo o venderlo desde ahí.',
    steps: [
      'Elija el Almacén y el Producto (puede buscarlo por código o nombre).',
      'Elija la Ubicación dentro del almacén, si la usa, y escriba las cantidades mínima y máxima.',
      'Pulse Guardar. La asignación aparece en la tabla de la derecha.',
      'Para cambiar una, pulse el lápiz de su fila; el almacén y el producto ya no se pueden cambiar, solo ubicación, cantidades y estado.',
      'Pulse Ubicaciones para crear una ubicación nueva.',
      'Pulse Lotes para asignar de una sola vez todos los productos de un tipo (o todos) a un almacén; se omiten los ya asignados.',
      'Pulse Actualizar existencias para recalcular la existencia actual desde el kardex.',
    ],
    fields: [
      { label: 'Almacén', required: 'yes', description: 'Almacén al que se asigna el producto.', note: 'Solo almacenes tipo Almacén y activos. No se puede cambiar al editar.' },
      { label: 'Producto', required: 'yes', description: 'Producto que se asigna al almacén.', note: 'No se puede cambiar al editar. Un mismo producto no se puede asignar dos veces al mismo almacén.' },
      { label: 'Ubicación', required: 'no', description: 'Lugar físico dentro del almacén (pasillo, estante...).', note: 'Si no elige, queda en "Ninguna".' },
      { label: 'Existencia Actual', required: 'no', description: 'Existencia del producto en el almacén. Solo se muestra; la calcula el sistema con los movimientos.' },
      { label: 'Cantidad Minima', required: 'no', description: 'Existencia mínima deseada del producto en el almacén.', note: 'Número mayor o igual a 0 con máximo 2 decimales; vacío vale 0.' },
      { label: 'Cantidad Maxima', required: 'no', description: 'Existencia máxima deseada del producto en el almacén.', note: 'Mismo formato; si ambas son mayores que 0, la máxima no puede ser menor que la mínima.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado la asignación sigue existiendo pero el producto no se ofrece en ese almacén.' },
    ],
    tips: [
      'La tabla muestra, además del código y nombre, la Unidad de Entrada y la Unidad de Salida del producto (solo lectura; se cambian en el Catálogo de productos).',
      'No se puede eliminar la asignación de un producto que ya tiene movimientos (kardex) en ese almacén; desactívela con Activo.',
      'La existencia solo cambia con documentos (compras, ventas, traslados, ajustes), no se digita aquí.',
    ],
  },
  en: {
    title: 'Warehouses and Products',
    purpose: 'Assigns products to each warehouse and defines their location and minimum and maximum quantities. A product must be assigned to a warehouse before it can be moved or sold from there.',
    steps: [
      'Choose the Warehouse and the Product (you can search by code or name).',
      'Choose the Location inside the warehouse, if you use one, and enter the minimum and maximum quantities.',
      'Press Save. The assignment shows in the table on the right.',
      'To change one, press the pencil on its row; the warehouse and product can no longer be changed, only location, quantities and status.',
      'Press Locations to create a new location.',
      'Press Lots to assign at once all the products of a type (or all) to a warehouse; those already assigned are skipped.',
      'Press Update stock to recalculate the current stock from the kardex.',
    ],
    fields: [
      { label: 'Warehouse', required: 'yes', description: 'Warehouse the product is assigned to.', note: 'Only active warehouses of type Warehouse. It cannot be changed when editing.' },
      { label: 'Product', required: 'yes', description: 'Product being assigned to the warehouse.', note: 'It cannot be changed when editing. The same product cannot be assigned twice to the same warehouse.' },
      { label: 'Location', required: 'no', description: 'Physical place inside the warehouse (aisle, shelf...).', note: 'If you do not choose, it stays on the default location, which is named "Ninguna" (the name is stored data, it is not translated).' },
      { label: 'Current Existence', required: 'no', description: 'Stock of the product in the warehouse. Display only; the system calculates it from movements.' },
      { label: 'Minimun Qty.', required: 'no', description: 'Desired minimum stock of the product in the warehouse.', note: 'Number greater than or equal to 0 with up to 2 decimals; empty means 0.' },
      { label: 'Maximun Qty.', required: 'no', description: 'Desired maximum stock of the product in the warehouse.', note: 'Same format; if both are greater than 0, the maximum cannot be lower than the minimum.' },
      { label: 'Active', required: 'no', description: 'When unchecked the assignment still exists but the product is not offered in that warehouse.' },
    ],
    tips: [
      'Besides the code and name, the table shows the product\'s Input Unit and Output Unit (read only; they are changed in the Product Catalog).',
      'The assignment of a product that already has movements (kardex) in that warehouse cannot be deleted; deactivate it with Active.',
      'Stock only changes through documents (purchases, sales, transfers, adjustments); it is not typed here.',
    ],
  },
};
