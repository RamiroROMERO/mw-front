// Ayuda de Impuestos > Ajustes > Tipos de Impuestos (nombres de estadísticas). Reglas de taxStatNameRules.js y TaxStatNameService (mw-back).
export default {
  es: {
    title: 'Tipos de Impuestos',
    purpose: 'Es el catálogo de clasificaciones de documentos fiscales (por ejemplo factura, retención o recibo por honorarios) que se usan en compras, ventas y reportes de impuestos. Cada una indica en qué documentos puede usarse.',
    steps: [
      'Escriba el Nombre y, si aplica, el Código.',
      'Marque Numeración Fiscal si es un documento fiscal y escriba su Código Fiscal.',
      'En "Se usa en" marque los documentos donde esta clasificación debe ofrecerse.',
      'Pulse Guardar. El tipo aparece en la tabla.',
      'Para cambiar uno, pulse Editar en su fila; para dejar de usarlo pulse Eliminar (lo desactiva).',
      'Pulse Nuevo para empezar otro tipo.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre del tipo tal como se verá al clasificar documentos.', note: 'Máximo 50 caracteres; no puede repetirse.' },
      { label: 'Código', required: 'no', description: 'Código numérico de la clasificación.', note: 'Entero de 0 a 99; vacío equivale a 0.' },
      { label: 'Numeración Fiscal', required: 'no', description: 'Indica que el tipo corresponde a un documento fiscal con numeración propia.' },
      { label: 'Código Fiscal', required: 'conditional', description: 'Código del documento fiscal.', note: 'Obligatorio si marca Numeración Fiscal; máximo 5 caracteres.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado el tipo deja de ofrecerse.' },
      { label: 'Se usa en', required: 'no', description: 'Casillas que indican los documentos donde aplica: Compras, Facturas, Notas de crédito y débito de clientes y de proveedores, Retención 1 %, Retención 12.5 %, Retención de sueldos y Usa CAI.' },
    ],
    tips: [
      'Eliminar solo desactiva el tipo; no existe el borrado definitivo.',
      'Compras consulta estos tipos para clasificar los documentos de compra.',
    ],
  },
  en: {
    title: 'Taxes Types',
    purpose: 'Catalog of fiscal document classifications (for example invoice, withholding or fee receipt) used in purchases, sales and tax reports. Each one states in which documents it can be used.',
    steps: [
      'Enter the Name and, if applicable, the Code.',
      'Check Fiscal Numbering if it is a fiscal document and enter its Fiscal Code.',
      'Under "Used in" check the documents where this classification should be offered.',
      'Press Save. The type shows in the table.',
      'To change one, press Edit on its row; to stop using it press Delete (it deactivates it).',
      'Press New to start another type.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the type as it will be seen when classifying documents.', note: 'Maximum 50 characters; it cannot be repeated.' },
      { label: 'Code', required: 'no', description: 'Numeric code of the classification.', note: 'Integer from 0 to 99; empty equals 0.' },
      { label: 'Fiscal Numbering', required: 'no', description: 'Indicates the type is a fiscal document with its own numbering.' },
      { label: 'Fiscal Code', required: 'conditional', description: 'Code of the fiscal document.', note: 'Required if you check Fiscal Numbering; maximum 5 characters.' },
      { label: 'Active', required: 'no', description: 'When unchecked the type is no longer offered.' },
      { label: 'Used in', required: 'no', description: 'Checkboxes that indicate the documents where it applies: Purchases, Invoices, Customer and Provider credit and debit notes, 1 % withholding, 12.5 % withholding, Salary withholding and Uses CAI.' },
    ],
    tips: [
      'Delete only deactivates the type; there is no permanent deletion.',
      'Purchases reads these types to classify purchase documents.',
    ],
  },
};
