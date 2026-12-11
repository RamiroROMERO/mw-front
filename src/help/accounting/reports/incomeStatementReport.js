// Ayuda de Contabilidad > Reportes > Estado de Resultado. Reglas de incomeStatementRules.js y de IncomeStatementReport del back.
export default {
  es: {
    title: 'Estado de Resultado',
    purpose: 'Presenta el estado de resultados (ingresos, costo de ventas, gastos, utilidad bruta y neta) de un rango de fechas, armado según la Estructura de Estado de Resultado configurada y con el nivel de detalle que usted elija.',
    steps: [
      'Elija las fechas Desde y Hasta.',
      'Elija el Nivel de detalle de las cuentas; si lo desea, un centro de costo para filtrar.',
      'Marque Solo Resumen si no quiere ver las cuentas, solo los grupos.',
      'Pulse Buscar para ver el estado en pantalla.',
      'Pulse Imprimir para obtener el PDF en el visor, o Exportar XLS para bajarlo a Excel.',
    ],
    fields: [
      { label: 'Desde', required: 'yes', description: 'Fecha inicial del estado.', note: 'Fecha real y no posterior a Hasta.' },
      { label: 'Hasta', required: 'yes', description: 'Fecha final del estado (incluida).' },
      { label: 'Nivel', required: 'yes', description: 'Nivel de cuenta hasta el que se muestra el detalle.', note: 'Los niveles disponibles salen del formato de cuentas de la empresa.' },
      { label: 'Solo Resumen', required: 'no', description: 'Muestra solo los totales de cada grupo, sin las cuentas.' },
    ],
    tips: [
      'Cada cuenta cuenta una sola vez, en el grupo de prefijo más largo de la estructura.',
      'Se excluyen las partidas de cierre contable. Al pie se avisa de cuentas contadas cuyo tipo no es de resultados.',
      'Si el filtro por centro de costo está activo, aparece en el encabezado del PDF y del Excel.',
      'Si falta configurar la estructura, use Ajustes > Estructura de Estado de Resultado.',
    ],
  },
  en: {
    title: 'Income Statement',
    purpose: 'Presents the income statement (income, cost of sales, expenses, gross and net profit) for a date range, built from the configured Income Statement Structure and with the level of detail you choose.',
    steps: [
      'Choose the From and To dates.',
      'Choose the account Level of detail; optionally a cost center to filter.',
      'Check Summary Only if you do not want to see the accounts, only the groups.',
      'Press Search to see the statement on screen.',
      'Press Print to get the PDF in the viewer, or Export XLS to download it to Excel.',
    ],
    fields: [
      { label: 'From', required: 'yes', description: 'Start date of the statement.', note: 'Real date and not later than To.' },
      { label: 'To', required: 'yes', description: 'End date of the statement (included).' },
      { label: 'Level', required: 'yes', description: 'Account level down to which detail is shown.', note: 'Available levels come from the company account format.' },
      { label: 'Summary Only', required: 'no', description: 'Shows only the totals of each group, without accounts.' },
    ],
    tips: [
      'Each account counts only once, in the group with the longest prefix in the structure.',
      'Accounting closing entries are excluded. At the bottom it warns about counted accounts whose type is not a results type.',
      'If the cost center filter is active, it appears in the header of the PDF and Excel.',
      'If the structure is not configured, use Settings > Income Statement Structure.',
    ],
  },
};
