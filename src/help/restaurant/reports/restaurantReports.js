// Ayuda de Facturación > Reportes > Reportes de Restaurante. Reglas de restaurantReportRules.js y del back (validateRestaurantReportQuery).
export default {
  es: {
    title: 'Reportes de Restaurante',
    purpose: 'Reportes de las ventas del restaurante en un rango de fechas: por producto, por categoría, por hora, por mesero y los tiempos de preparación de cada estación. Se ven en pantalla y se pueden imprimir en PDF o exportar a Excel.',
    steps: [
      'Elija el Reporte que necesita.',
      'Escriba la fecha de inicio y la fecha final del rango.',
      'Pulse Buscar para ver el resultado en la tabla con su total.',
      'Pulse Imprimir para ver el PDF en pantalla o Exportar para bajar el Excel.',
    ],
    fields: [
      { label: 'Reporte', required: 'yes', description: 'Ventas por producto, ventas por categoría, ventas por hora, ventas por mesero o tiempos de preparación.' },
      { label: 'Fecha Inicio', required: 'yes', description: 'Primera fecha incluida.', note: 'Fecha real.' },
      { label: 'Hasta', required: 'yes', description: 'Última fecha incluida.', note: 'Fecha real, no anterior a la inicial; el rango no puede pasar de 366 días.' },
    ],
    tips: [
      'Cuentan como ventas los tickets cobrados o facturados después y las facturas directas del restaurante; los tickets y facturas anulados no cuentan.',
      'Los valores son los cobrados, después de impuesto.',
      'Costo y margen por producto: Venta neta (sin impuesto y ya con descuentos) menos el Costo al momento de vender (con la receta si está activa); el Margen % es margen sobre venta neta. Un producto sin costo en el catálogo sale con margen 100 %: complete su costo o su receta. Los tickets cobrados antes de activar el costo del ticket no lo traen.',
      'Ventas por día, por tipo de servicio (mesa, para llevar, domicilio) y por mesa traen el número de pedidos y el ticket promedio (venta entre pedidos). Un pedido cobrado en partes cuenta una sola vez dentro de cada fila.',
      'Descuentos y cortesías: lo que se dejó de cobrar en las líneas vendidas (venta sin descuento menos lo cobrado), por tipo (promoción automática, cortesía al 100 % o descuento manual), motivo y quién lo autorizó.',
      'Puntos de clientes: por cliente, los puntos ganados, canjeados y vencidos dentro del rango, el saldo vigente de hoy y lo que vence en 30 días. El saldo es el del libro: las ventas anuladas y los vencimientos se concilian cuando se consulta o se mueve al cliente.',
      'Mejores clientes: los clientes identificados con más compras dentro del rango, con sus visitas (un pedido cobrado es una visita, aunque se cobre en partes), compras, ticket promedio y última visita. Las ventas sin identificar al cliente y las del consumidor final no entran.',
      'Clientes que dejaron de venir: clientes con compras antes de la fecha inicial y ninguna desde entonces; por ejemplo, con el rango de los últimos 60 días salen los que no vinieron en ese tiempo. Se ordenan por lo que compraron en total y muestran su última visita y los días sin venir hasta la fecha final.',
      'Propinas por mesero: monto de las propinas del rango, con lo ya pagado y lo pendiente de pagar; las propinas de tickets anulados no cuentan.',
      'Tiempos de preparación: va desde que se envió la comanda hasta que la línea se marcó lista, por estación, con promedio, máximo y líneas de más de 10 minutos.',
      'Máximo 20,000 filas por consulta. Esta pantalla solo existe si la empresa tiene activada el Restaurante.',
    ],
  },
  en: {
    title: 'Restaurant Reports',
    purpose: 'Reports of restaurant sales in a date range: by product, by category, by hour, by waiter and the preparation times of each station. They are shown on screen and can be printed as PDF or exported to Excel.',
    steps: [
      'Choose the Report you need.',
      'Enter the start and end dates of the range.',
      'Press Search to see the result in the table with its total.',
      'Press Print to see the PDF on screen or Export to download the Excel.',
    ],
    fields: [
      { label: 'Report', required: 'yes', description: 'Sales by product, sales by category, sales by hour, sales by waiter or preparation times.' },
      { label: 'Start Date', required: 'yes', description: 'First date included.', note: 'A real date.' },
      { label: 'End Date', required: 'yes', description: 'Last date included.', note: 'A real date, not before the start date; the range cannot exceed 366 days.' },
    ],
    tips: [
      'Sales are tickets paid or invoiced later and direct restaurant invoices; voided tickets and invoices do not count.',
      'Values are those collected, after tax.',
      'Cost and margin by product: Net sales (before tax and after discounts) minus the Cost at the time of sale (with the recipe when active); Margin % is margin over net sales. A product without a cost in the catalog shows a 100% margin: complete its cost or recipe. Tickets charged before the ticket cost was enabled do not carry it.',
      'Sales by day, by service type (table, takeout, delivery) and by table show the number of orders and the average ticket (sales divided by orders). An order charged in parts counts only once within each row.',
      'Discounts and complimentary items: what was left uncharged on the lines sold (sales before discount minus what was charged), by type (automatic promotion, 100% complimentary or manual discount), reason and who authorized it.',
      'Customer points: per customer, the points earned, redeemed and expired within the range, today\'s valid balance and what expires in 30 days. The balance is the ledger one: voided sales and expirations are reconciled when the customer is consulted or moved.',
      'Top customers: identified customers with the most purchases in the range, with their visits (a charged order is one visit, even if paid in parts), purchases, average ticket and last visit. Sales without an identified customer and the generic walk-in customer do not count.',
      'Customers who stopped coming: customers with purchases before the start date and none since; for example, with the last 60 days as the range, those who did not come in that time. They are sorted by total purchases and show their last visit and the days away up to the end date.',
      'Tips by waiter: amount of the tips in the range, with what was already paid and what is pending; tips from voided tickets do not count.',
      'Preparation times: from when the order ticket was sent until the line was marked ready, by station, with average, maximum and lines over 10 minutes.',
      'At most 20,000 rows per query. This screen only exists if the company has Restaurant enabled.',
    ],
  },
};
