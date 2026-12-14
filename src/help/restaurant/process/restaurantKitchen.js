// Ayuda de Facturación > Proceso > Pantalla de Barra (restaurante). Reglas de restaurantKitchenRules.js y del back (modules/billing/restaurant/kitchen).
export default {
  es: {
    title: 'Pantalla de Barra',
    purpose: 'Pantalla para la cocina o la barra del restaurante: muestra los pedidos que se enviaron como comanda, con el tiempo que llevan esperando, para marcar cada línea como lista y luego despachar el pedido. Solo sigue la preparación; no cobra ni mueve inventario.',
    steps: [
      'Elija arriba la estación que le corresponde (por ejemplo Barra o Cocina) o Todas.',
      'Cada tarjeta es un pedido (mesa o turno) con su mesero y el tiempo de espera; el color pasa de verde a amarillo y rojo conforme se demora.',
      'Toque una línea cuando esté preparada: pasa de Nueva a Lista; un segundo toque la marca Despachada.',
      'Las líneas Canceladas por el mesero aparecen tachadas para que no se preparen.',
      'Cuando todas las líneas estén listas, pulse Despachar pedido para quitar la tarjeta de la pantalla.',
    ],
    fields: [
      { label: 'Todas', required: 'no', description: 'Muestra los pedidos de todas las estaciones.' },
      { label: 'Barra', required: 'no', description: 'Botones de estación (con el nombre de cada estación configurada): filtran los pedidos para que solo vea los de la suya.' },
      { label: 'Despachar pedido', required: 'no', description: 'Marca todo el pedido como despachado.', note: 'Solo se habilita cuando todas las líneas están Listas o Canceladas.' },
    ],
    tips: [
      'La pantalla se actualiza sola cada pocos segundos; si pierde conexión muestra un aviso y reintenta.',
      'Solo ven una estación los pedidos con líneas ya enviadas como comanda.',
      'Marcar líneas exige el permiso de actualizar de esta pantalla.',
      'Puede abrirse en una pestaña aparte con el botón Pantalla de barra del Restaurante.',
    ],
  },
  en: {
    title: 'Bar Screen',
    purpose: 'Screen for the restaurant kitchen or bar: it shows the orders that were sent as an order ticket, with the time they have been waiting, so each line can be marked ready and then the order dispatched. It only follows preparation; it does not charge or move inventory.',
    steps: [
      'Choose at the top the station that corresponds to you (for example Bar or Kitchen) or All.',
      'Each card is an order (table or turn) with its waiter and the waiting time; the color goes from green to yellow and red as it takes longer.',
      'Tap a line when it is prepared: it goes from New to Ready; a second tap marks it Dispatched.',
      'Lines Cancelled by the waiter appear crossed out so they are not prepared.',
      'When all lines are ready, press Dispatch order to remove the card from the screen.',
    ],
    fields: [
      { label: 'All', required: 'no', description: 'Shows the orders of all stations.' },
      { label: 'Bar', required: 'no', description: 'Station buttons (with the name of each configured station): they filter the orders so you only see those of yours.' },
      { label: 'Dispatch order', required: 'no', description: 'Marks the whole order as dispatched.', note: 'Only enabled when all lines are Ready or Cancelled.' },
    ],
    tips: [
      'The screen refreshes by itself every few seconds; if it loses connection it shows a notice and retries.',
      'Only orders with lines already sent as an order ticket are shown.',
      'Marking lines requires the update permission of this screen.',
      'It can be opened in a separate tab with the Bar screen button of the Restaurant.',
    ],
  },
};
