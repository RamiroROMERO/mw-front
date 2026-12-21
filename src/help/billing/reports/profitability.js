// Ayuda de Facturación > Reportes > Rentabilidad por Capas (SPEC v2-220-sr).
export default {
  es: {
    title: 'Rentabilidad por Capas',
    purpose: 'Muestra cuánto deja cada cliente o producto, capa por capa: ventas brutas y netas, margen bruto (después del costo), contribución (después de comisiones y gastos de venta) y margen neto (después de gastos operativos).',
    steps: [
      'Elija Ver por Cliente o Producto y el rango Desde y Hasta (hasta 366 días). Pulse Consultar.',
      'La tabla viene ordenada de mayor a menor margen neto, con una fila TOTAL. Un margen negativo se muestra en rojo.',
      'Pulse Imprimir para ver el PDF en pantalla (y desde ahí imprimirlo o descargarlo) o Excel para descargar la hoja.',
      'Con el privilegio de ajustes, pulse Cuentas de gasto, elija las cuentas de gastos de venta (fletes y similares) y las de gastos operativos y pulse Guardar. La consulta se vuelve a calcular.',
    ],
    fields: [
      { label: 'Ver por', required: 'yes', description: 'Agrupa el reporte por cliente o por producto.' },
      { label: 'Desde', required: 'yes', description: 'Fecha inicial de las ventas.' },
      { label: 'Hasta', required: 'yes', description: 'Fecha final.', note: 'No puede ser anterior a Desde ni pasar de 366 días.' },
      { label: 'Gastos de venta (fletes y similares)', required: 'no', description: 'Cuentas cuyo saldo del período se resta antes de la contribución.' },
      { label: 'Gastos operativos', required: 'no', description: 'Cuentas cuyo saldo del período se resta antes del margen neto.' },
    ],
    tips: [
      'Ventas netas = ventas brutas menos descuentos, devoluciones y otras notas de crédito. Por producto, las notas de crédito que no son devoluciones se reparten según las ventas.',
      'Los gastos (est.) no son de cada venta: se reparten en proporción a las ventas netas. Sirven para ver tendencias, no como costo exacto de un producto.',
      'La comisión usa el porcentaje actual del vendedor y solo los productos que pagan comisión, sin escalones; puede no coincidir al centavo con lo liquidado.',
      'Sin cuentas de gasto configuradas, la contribución resta solo comisiones y el margen neto es igual a la contribución.',
    ],
  },
  en: {
    title: 'Layered Profitability',
    purpose: 'Shows how much each customer or product leaves, layer by layer: gross and net sales, gross margin (after cost), contribution (after commissions and selling expenses) and net margin (after operating expenses).',
    steps: [
      'Choose View by Customer or Product and the From and To range (up to 366 days). Press Search.',
      'The table is sorted from highest to lowest net margin, with a TOTAL row. A negative margin is shown in red.',
      'Press Print to see the PDF on screen (print or download it from there) or Excel to download the sheet.',
      'With the settings privilege, press Expense accounts, choose the selling expense accounts (freight and similar) and the operating ones and press Save. The query is recalculated.',
    ],
    fields: [
      { label: 'View by', required: 'yes', description: 'Groups the report by customer or product.' },
      { label: 'From', required: 'yes', description: 'Start date of the sales.' },
      { label: 'To', required: 'yes', description: 'End date.', note: 'It cannot be before From nor exceed 366 days.' },
      { label: 'Selling expenses (freight and similar)', required: 'no', description: 'Accounts whose period balance is subtracted before the contribution.' },
      { label: 'Operating expenses', required: 'no', description: 'Accounts whose period balance is subtracted before the net margin.' },
    ],
    tips: [
      'Net sales = gross sales minus discounts, returns and other credit notes. By product, credit notes that are not returns are spread according to sales.',
      'The (est.) expenses do not belong to each sale: they are spread in proportion to net sales. Use them to see trends, not as the exact cost of a product.',
      'Commission uses the current seller percentage and only the products that pay commission, without tiers; it may not match the settled amount to the cent.',
      'With no expense accounts configured, contribution subtracts only commissions and net margin equals contribution.',
    ],
  },
};
