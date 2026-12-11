// Ayuda de Ajustes > Tipos de Moneda. Reglas de CurrencyDTO / CurrencyService (v2-161-sr) y de useCurrency.js.
export default {
  es: {
    title: 'Tipos de Moneda',
    purpose: 'Catálogo de monedas que usa la empresa, con su sufijo, símbolo y la forma de escribir los números. Debe existir una moneda marcada como nacional.',
    steps: [
      'Escriba el Nombre, el Sufijo y el Simbolo de la moneda.',
      'Elija el Simbolo Decimal y el Separador de Miles.',
      'Marque Moneda Nacional solo si es la moneda base de la empresa.',
      'Pulse Guardar. La moneda aparece en la tabla.',
      'Para modificar una, use el lápiz de su fila; para eliminarla, el ícono de eliminar. Pulse Nuevo para empezar otra.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre de la moneda.', note: 'Hasta 50 caracteres. No puede repetirse.' },
      { label: 'Sufijo', required: 'yes', description: 'Código corto de la moneda (por ejemplo HNL).', note: 'De 1 a 5 caracteres. No puede repetirse.' },
      { label: 'Simbolo', required: 'yes', description: 'Símbolo que se muestra junto a los montos.', note: 'De 1 a 5 caracteres.' },
      { label: 'Simbolo Decimal', required: 'yes', description: 'Carácter que separa los decimales.', note: 'Un solo carácter, distinto del separador de miles.' },
      { label: 'Separador de Miles', required: 'yes', description: 'Carácter que separa los miles.', note: 'Un solo carácter, distinto del símbolo decimal.' },
      { label: 'Moneda Nacional', required: 'no', description: 'Marca la moneda base de la empresa.', note: 'Solo puede haber una. Para cambiarla, marque la nueva moneda en lugar de desmarcar la actual.' },
      { label: 'Activo', required: 'no', description: 'Si lo desmarca, la moneda deja de ofrecerse.', note: 'La moneda nacional no se puede desactivar.' },
    ],
    tips: [
      'La moneda nacional no se puede eliminar ni desactivar.',
      'Una moneda que ya está en uso no se puede eliminar; desactívela con Activo.',
    ],
  },
  en: {
    title: 'Currency Types',
    purpose: 'Catalog of the currencies the company uses, with their suffix, symbol and how numbers are written. One currency must be marked as national.',
    steps: [
      'Enter the Name, Suffix and Symbol of the currency.',
      'Choose the Decimal Symbol and the Thousand Separator.',
      'Check National Currency only if it is the company base currency.',
      'Press Save. The currency appears in the table.',
      'To edit one, use the pencil on its row; to delete it, use the delete icon. Press New to start another.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the currency.', note: 'Up to 50 characters. It cannot be repeated.' },
      { label: 'Suffix', required: 'yes', description: 'Short currency code (for example HNL).', note: '1 to 5 characters. It cannot be repeated.' },
      { label: 'Symbol', required: 'yes', description: 'Symbol shown next to amounts.', note: '1 to 5 characters.' },
      { label: 'Decimal Symbol', required: 'yes', description: 'Character that separates decimals.', note: 'A single character, different from the thousand separator.' },
      { label: 'Thousand Separator', required: 'yes', description: 'Character that separates thousands.', note: 'A single character, different from the decimal symbol.' },
      { label: 'National Currency', required: 'no', description: 'Marks the company base currency.', note: 'Only one is allowed. To change it, check the new currency instead of unchecking the current one.' },
      { label: 'Active', required: 'no', description: 'If unchecked, the currency is no longer offered.', note: 'The national currency cannot be deactivated.' },
    ],
    tips: [
      'The national currency cannot be deleted or deactivated.',
      'A currency already in use cannot be deleted; deactivate it with Active.',
    ],
  },
};
