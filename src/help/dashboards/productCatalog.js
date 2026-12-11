// Ayuda de Dashboards > Catálogo de productos. Fuente: views/app/dashboards/productCatalog (Content.jsx, useContent.js, ModalDetails.jsx) y GET inventory/settings/products/dashboard.
export default {
  es: {
    title: 'Catálogo de productos (tablero)',
    purpose: 'Es una vitrina de consulta de los productos: cada tarjeta muestra el nombre, la marca, la imagen y la existencia total. Desde ahí puede abrir el detalle de un producto con sus precios y su existencia por almacén. No modifica datos.',
    steps: [
      'Escriba el nombre o el código del producto en el campo Buscar y pulse el botón Buscar.',
      'Revise las tarjetas: la etiqueta verde indica que hay existencia y la roja que no hay.',
      'Pulse Detalle en una tarjeta para ver código, nombre, marca, precios por unidad y existencia por almacén.',
      'Use la paginación de abajo para pasar a las siguientes páginas (12 productos por página).',
    ],
    fields: [
      { label: 'Buscar', required: 'no', description: 'Texto a buscar entre los productos. Deje vacío y pulse Buscar para ver todos.', note: 'La búsqueda se aplica al pulsar el botón, no mientras escribe.' },
      { label: 'Existencia', required: 'no', description: 'Informativo. Etiqueta de cada tarjeta con la suma de la existencia en todos los almacenes; verde si es mayor que 0 y roja si no.' },
      { label: 'Detalle', required: 'no', description: 'Abre una ventana con el código, el nombre, la marca, los precios (máximo, medio y mínimo por unidad) y la existencia por almacén.' },
      { label: 'Paginación', required: 'no', description: 'Cambia de página de resultados; al buscar vuelve a la primera.' },
    ],
    tips: [
      'Si no hay resultados verá el aviso "No se Encontraron Productos".',
      'Es solo de consulta: para cambiar precios, costos o datos del producto use el Catálogo de productos en Inventarios > Ajustes.',
      'Los productos eliminados no aparecen en la lista.',
    ],
  },
  en: {
    title: 'Product catalog (dashboard)',
    purpose: 'A lookup showcase of the products: each card shows the name, brand, image and total stock. From there you can open a product detail with its prices and its stock by store. It does not change any data.',
    steps: [
      'Type the product name or code in the Search field and press the Search button.',
      'Review the cards: a green tag means there is stock and a red one means there is none.',
      'Press Detail on a card to see code, name, brand, prices by unit and stock by store.',
      'Use the pagination below to move to the next pages (12 products per page).',
    ],
    fields: [
      { label: 'Search', required: 'no', description: 'Text to look for among the products. Leave it empty and press Search to see all of them.', note: 'The search is applied when you press the button, not while typing.' },
      { label: 'Stock', required: 'no', description: 'Informational. Tag on each card with the sum of stock across all stores; green if above 0 and red otherwise.' },
      { label: 'Detail', required: 'no', description: 'Opens a window with the code, name, brand, prices (maximum, medium and minimum per unit) and stock by store.' },
      { label: 'Pagination', required: 'no', description: 'Moves between result pages; searching returns to the first one.' },
    ],
    tips: [
      'If there are no results you will see the notice "Products not Found!".',
      'It is lookup only: to change prices, costs or product data use the Product catalog under Inventory > Settings.',
      'Deleted products do not appear in the list.',
    ],
  },
};
