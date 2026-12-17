// Ayuda de Inventario > Ajustes > Simulador de Precios (SPEC v2-208-sr). Reglas de priceSimulatorRules.js y del back (simulatorRules).
export default {
  es: {
    title: 'Simulador de Precios',
    purpose: 'Calcula cuánto cambiarían los precios de venta si se aumentan por un porcentaje o se ajustan a un margen objetivo, sin modificar nada. Cuando el resultado convence, se aplica con un motivo y queda en el historial.',
    steps: [
      'Filtre por clasificación, marca o código de producto (vacío = todos).',
      'Elija si calcula por porcentaje de aumento o por margen objetivo y escriba el valor.',
      'Marque los niveles de precio que quiere cambiar y pulse Simular.',
      'Revise costo, precio actual y nuevo, y margen de cada producto; marque la casilla de los que no quiere cambiar.',
      'Escriba el motivo y pulse Aplicar precios; confirme.',
    ],
    fields: [
      { label: 'Clasificación', required: 'no', description: 'Limita la simulación a una clasificación de producto.' },
      { label: 'Marca', required: 'no', description: 'Limita la simulación a una marca.' },
      { label: 'Código de producto', required: 'no', description: 'Limita la simulación a un solo producto.' },
      { label: 'Calcular por', required: 'yes', description: 'Porcentaje de aumento sobre el precio actual, o margen objetivo sobre el costo.' },
      { label: 'Porcentaje (%)', required: 'conditional', description: 'Aumento (o rebaja si es negativo) aplicado al precio actual.', note: 'Entre -90 y 500.' },
      { label: 'Margen objetivo (%)', required: 'conditional', description: 'Margen que debe quedar sobre el costo.', note: 'Mayor que 0 y menor que 100.' },
      { label: 'Niveles de precio', required: 'yes', description: 'Precios 1, 2 y/o 3 que se recalculan.' },
      { label: 'Motivo del cambio', required: 'yes', description: 'Razón del cambio de precios; se guarda en el historial.', note: 'De 3 a 200 caracteres.' },
    ],
    tips: [
      'Simular nunca cambia precios; solo Aplicar precios los cambia.',
      'Los productos sin costo no se pueden calcular por margen.',
      'Aplicar exige un permiso especial; sin él el sistema lo rechaza.',
    ],
  },
  en: {
    title: 'Price Simulator',
    purpose: 'Calculates how selling prices would change if raised by a percentage or set to a target margin, without changing anything. When the result is right, apply it with a reason and it is recorded in the history.',
    steps: [
      'Filter by classification, brand or product code (empty = all).',
      'Choose percentage increase or target margin and enter the value.',
      'Check the price levels you want to change and press Simulate.',
      'Review cost, current and new price, and margin per product; check the box of those you do not want to change.',
      'Enter the reason and press Apply prices; confirm.',
    ],
    fields: [
      { label: 'Classification', required: 'no', description: 'Limits the simulation to a product classification.' },
      { label: 'Brand', required: 'no', description: 'Limits the simulation to a brand.' },
      { label: 'Product code', required: 'no', description: 'Limits the simulation to a single product.' },
      { label: 'Calculate by', required: 'yes', description: 'Percentage increase over the current price, or target margin over cost.' },
      { label: 'Percentage (%)', required: 'conditional', description: 'Increase (or decrease if negative) applied to the current price.', note: 'Between -90 and 500.' },
      { label: 'Target margin (%)', required: 'conditional', description: 'Margin that must remain over cost.', note: 'Greater than 0 and less than 100.' },
      { label: 'Price levels', required: 'yes', description: 'Prices 1, 2 and/or 3 that are recalculated.' },
      { label: 'Reason for the change', required: 'yes', description: 'Why prices are changing; saved in the history.', note: '3 to 200 characters.' },
    ],
    tips: [
      'Simulating never changes prices; only Apply prices does.',
      'Products without cost cannot be calculated by margin.',
      'Applying requires a special privilege; without it the system rejects it.',
    ],
  },
};
