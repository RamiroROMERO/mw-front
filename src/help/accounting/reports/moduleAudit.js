// Ayuda de Contabilidad > Reportes > Auditoría de Módulos. Reglas de moduleAuditRules.js y de ModuleAuditService del back.
export default {
  es: {
    title: 'Auditoría de Módulos',
    purpose: 'Compara, documento por documento, el valor que cada módulo (Bancos, Compras, Facturación, etc.) registró contra el valor de su partida contable, para detectar documentos sin partida o con diferencias.',
    steps: [
      'Elija el Módulo y el rango de fechas (Desde y Hasta).',
      'Pulse Buscar. En la pestaña Detalle aparece cada documento con su valor del módulo, valor contable, diferencia y estado.',
      'Use el filtro Todos / Con problemas para ver solo los documentos con inconsistencias; pagine y busque en el servidor.',
      'Pulse Ver Partida en una fila para ver las cuentas, el Debe y el Haber de su partida.',
      'La pestaña Resumen muestra por módulo cuántos documentos hay y cuántos con problemas; use Ver detalle del módulo para saltar a su detalle.',
      'Pulse Exportar XLS para bajar el reporte a Excel.',
    ],
    fields: [
      { label: 'Módulo', required: 'yes', description: 'Módulo del sistema que se audita.', note: 'Debe elegirse uno para consultar el Detalle.' },
      { label: 'Desde', required: 'yes', description: 'Fecha inicial del rango.', note: 'Fecha real y no posterior a Hasta; por defecto el primer día del mes.' },
      { label: 'Hasta', required: 'yes', description: 'Fecha final del rango (incluida).', note: 'Fecha real; por defecto hoy.' },
    ],
    tips: [
      'Estados: Sin Partida (el documento no tiene número de partida), Partida Inexistente (el número no tiene líneas), Descuadre (el valor del módulo no coincide con el de la partida) y OK.',
      'Algunos módulos, como Facturación, Ajustes y Depósitos, guardan un valor distinto del que lleva su partida (por ejemplo, el costo de ventas); un Descuadre allí no siempre es un error.',
      'Solo muestra información: no corrige nada. Para reparar partidas use Cuadre de Asientos.',
    ],
  },
  en: {
    title: 'Module Audit',
    purpose: 'Compares, document by document, the value each module (Banks, Purchases, Invoicing, etc.) recorded against the value of its journal entry, to detect documents without an entry or with differences.',
    steps: [
      'Choose the Module and the date range (From and To).',
      'Press Search. On the Detail tab each document appears with its module value, accounting value, difference and status.',
      'Use the All / With issues filter to see only documents with inconsistencies; page and search on the server.',
      'Press View Entry on a row to see the accounts, Debit and Credit of its entry.',
      'The Summary tab shows per module how many documents there are and how many have issues; use View module detail to jump to its detail.',
      'Press Export XLS to download the report to Excel.',
    ],
    fields: [
      { label: 'Module', required: 'yes', description: 'System module being audited.', note: 'One must be chosen to query the Detail.' },
      { label: 'From', required: 'yes', description: 'Start date of the range.', note: 'Real date and not later than To; defaults to the first day of the month.' },
      { label: 'To', required: 'yes', description: 'End date of the range (included).', note: 'Real date; defaults to today.' },
    ],
    tips: [
      'Statuses: No Entry (the document has no entry number), Missing Entry (the number has no lines), Mismatch (the module value differs from the entry value) and OK.',
      'Some modules, such as Invoicing, Adjustments and Deposits, store a value different from the one in their entry (for example cost of sales); a Mismatch there is not always an error.',
      'It only shows information: it fixes nothing. To repair entries use Entry Balancing.',
    ],
  },
};
