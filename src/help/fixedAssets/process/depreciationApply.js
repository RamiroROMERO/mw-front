// Ayuda de Activos Fijos > Proceso > Aplicar Depreciación. Las reglas son las de depreciationApplyRules.js y las del back (DepreciationApplyService, SPEC v2-34-sr y v2-145-sr).
export default {
  es: {
    title: 'Aplicar Depreciación',
    purpose: 'Aplica la depreciación mensual de los activos: genera una sola partida contable con un débito (cuenta de gasto) y un crédito (cuenta acumulada) por cada línea de depreciación pendiente, y marca esas líneas como aplicadas.',
    steps: [
      'Elija el Mes a aplicar. La vista previa muestra por activo la cuenta de gasto, la cuenta acumulada, las líneas y el valor.',
      'Revise los avisos y el resumen (fecha de aplicación, total, activos y líneas).',
      'Pulse Aplicar y confirme. Se crea la partida y el lote queda en Lotes aplicados.',
      'Pulse Actualizar si desea volver a leer lo pendiente.',
      'Para revertir un lote, pulse Desaplicar en su fila de Lotes aplicados y confirme.',
    ],
    fields: [
      { label: 'Mes a aplicar', required: 'yes', description: 'Mes hasta cuyo último día se aplica la depreciación pendiente.', note: 'Se ofrecen los últimos 36 meses; no se puede elegir un mes futuro.' },
    ],
    tips: [
      'Se aplica TODO lo pendiente hasta el último día del mes elegido, incluidos los meses anteriores, en una sola partida.',
      'Si falta la cuenta de gasto o la acumulada de algún activo, o la cuenta no es de movimiento activa, el lote completo se rechaza nombrando los activos.',
      'Una línea con valor 0 se aplica sin generar asiento.',
      'Desaplicar borra la partida y devuelve las líneas a Pendiente; exige un permiso especial (99.20.006).',
      'Aplicar y desaplicar respetan el cierre de períodos de Contabilidad y las cuentas bloqueadas.',
    ],
  },
  en: {
    title: 'Apply Depreciation',
    purpose: 'Applies the monthly depreciation of assets: it creates a single journal entry with one debit (expense account) and one credit (accumulated account) for each pending depreciation line, and marks those lines as applied.',
    steps: [
      'Choose the Month to apply. The preview shows, per asset, the expense account, accumulated account, lines and value.',
      'Review the warnings and the summary (apply date, total, assets and lines).',
      'Press Apply and confirm. The entry is created and the batch appears in Applied batches.',
      'Press Refresh to reload what is pending.',
      'To revert a batch, press Unapply on its row in Applied batches and confirm.',
    ],
    fields: [
      { label: 'Month to apply', required: 'yes', description: 'Month through whose last day the pending depreciation is applied.', note: 'The last 36 months are offered; a future month cannot be chosen.' },
    ],
    tips: [
      'ALL pending depreciation up to the last day of the chosen month is applied, earlier months included, in a single entry.',
      'If an asset lacks the expense or accumulated account, or the account is not an active posting account, the whole batch is rejected naming the assets.',
      'A line with value 0 is applied without creating an entry.',
      'Unapply deletes the entry and returns the lines to Pending; it requires a special privilege (99.20.006).',
      'Applying and unapplying respect Accounting period closing and blocked accounts.',
    ],
  },
};
