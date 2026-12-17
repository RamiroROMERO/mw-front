// Ayuda de Facturación > Ajustes > Política de Descuentos (SPEC v2-208-sr).
export default {
  es: {
    title: 'Política de Descuentos',
    purpose: 'Define el descuento máximo que se puede dar sin aprobación. Un descuento mayor exige aprobación en cotizaciones y órdenes de compra de clientes, y un permiso de excepción al facturar o cobrar en el punto de venta.',
    steps: [
      'Elija "Todos los vendedores (global)" o un vendedor.',
      'Escriba el descuento máximo sin aprobación y pulse Guardar.',
      'Para cambiar un límite, pulse el lápiz de su fila; para quitarlo, el bote.',
    ],
    fields: [
      { label: 'Vendedor', required: 'no', description: 'Vendedor al que aplica el límite; "global" aplica a todos.', note: 'El límite de un vendedor reemplaza al global.' },
      { label: 'Descuento máximo sin aprobación (%)', required: 'yes', description: 'Porcentaje de descuento por línea que no requiere aprobación.', note: 'Entre 0 y 100, máximo 2 decimales.' },
    ],
    tips: ['Sin ningún límite configurado no se exige aprobación por descuento.'],
  },
  en: {
    title: 'Discount Policy',
    purpose: 'Sets the maximum discount that can be given without approval. A larger discount requires approval on quotes and customer purchase orders, and an exception privilege when invoicing or charging at the point of sale.',
    steps: [
      'Choose "All sellers (global)" or a seller.',
      'Enter the maximum discount without approval and press Save.',
      'To change a limit, press the pencil on its row; to remove it, the trash can.',
    ],
    fields: [
      { label: 'Seller', required: 'no', description: 'Seller the limit applies to; "global" applies to everyone.', note: 'A seller limit replaces the global one.' },
      { label: 'Maximum discount without approval (%)', required: 'yes', description: 'Per-line discount percentage that needs no approval.', note: 'Between 0 and 100, up to 2 decimals.' },
    ],
    tips: ['With no limit configured, no approval is required for discounts.'],
  },
};
