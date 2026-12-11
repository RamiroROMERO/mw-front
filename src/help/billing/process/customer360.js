// Ayuda de Facturación > Proceso > Vista 360. Pantalla de solo lectura: reglas de customer360Rules.js y del back (modules/billing/customer360).
export default {
  es: {
    title: 'Vista 360 de cliente',
    purpose: 'Muestra en una sola pantalla la situación de un cliente: sus datos, su crédito, lo que debe (con antigüedad), sus ventas, sus oportunidades y cotizaciones y sus movimientos recientes. Solo sirve para consultar; no modifica nada.',
    steps: [
      'Escriba el nombre o el RTN del cliente en el buscador y elíjalo de la lista (también puede llegar desde Clientes o Cuentas por Cobrar con el botón Vista 360).',
      'Si lo necesita, cambie la Fecha de corte para ver el saldo y la antigüedad a esa fecha.',
      'Revise las alertas de arriba (cliente eliminado, sobre el límite de crédito, cartera vencida o sin compras en mucho tiempo).',
      'Consulte las tarjetas de Crédito, Cuentas por cobrar, Ventas, Oportunidades y cotizaciones, Cotizaciones y Movimientos recientes.',
      'Si el cliente tiene documentos vencidos y usted tiene permiso, pulse Cobranza para ir a gestionar el cobro de ese cliente.',
    ],
    fields: [
      { label: 'Cliente (nombre o RTN)', required: 'yes', description: 'Cliente que se quiere consultar. Hasta que elija uno no se muestra información.', note: 'Se busca en el servidor mientras escribe.' },
      { label: 'Fecha de corte', required: 'no', description: 'Fecha a la que se calcula el saldo por cobrar y su antigüedad.', note: 'Por defecto es hoy; no puede ser una fecha futura.' },
    ],
    tips: [
      'El saldo y la antigüedad usan la misma fórmula que Cuentas por Cobrar.',
      'Las ventas del cliente se muestran en Lempiras, con los últimos 12 meses, el año actual contra el anterior y el ticket promedio.',
      'Para ver esta pantalla se necesita su permiso propio; el botón Cobranza solo aparece si también tiene permiso de Cobranza.',
    ],
  },
  en: {
    title: '360 customer view',
    purpose: 'Shows in a single screen the situation of a customer: their data, credit, what they owe (with aging), sales, opportunities and quotes and recent activity. It is for consulting only; it changes nothing.',
    steps: [
      'Type the name or the RTN of the customer in the search box and choose it from the list (you can also arrive from Customers or Accounts Receivable with the 360 View button).',
      'If needed, change the Cutoff date to see the balance and aging at that date.',
      'Review the alerts at the top (removed customer, over credit limit, overdue receivables or no purchases for a long time).',
      'Check the Credit, Accounts receivable, Sales, Opportunities and quotes, Quotes and Recent activity cards.',
      'If the customer has overdue documents and you have permission, press Collection to go and manage that customer\'s collection.',
    ],
    fields: [
      { label: 'Customer (name or tax ID)', required: 'yes', description: 'Customer to be consulted. No information is shown until one is chosen.', note: 'It is searched on the server as you type.' },
      { label: 'Cutoff date', required: 'no', description: 'Date at which the receivable balance and its aging are calculated.', note: 'Defaults to today; it cannot be a future date.' },
    ],
    tips: [
      'Balance and aging use the same formula as Accounts Receivable.',
      'Customer sales are shown in Lempiras, with the last 12 months, the current year against the previous one and the average ticket.',
      'Viewing this screen requires its own permission; the Collection button only appears if you also have the Collections permission.',
    ],
  },
};
