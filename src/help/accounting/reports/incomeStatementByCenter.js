// Ayuda de Contabilidad > Reportes > Estado de Resultado por Centro de Costo. Reglas de incomeStatementByCenterRules.js y del back (incomeStatementByCenter).
export default {
  es: {
    title: 'Estado de Resultado por Centro de Costo',
    purpose: 'Es el Estado de Resultado con una columna por cada centro de costo de la dimensión que usted elija, más una columna "Sin centro" y el Total. Sirve para ver qué centro (sucursal, departamento, proyecto) genera cada ingreso, costo y gasto.',
    steps: [
      'Elija las fechas Desde y Hasta.',
      'Elija el Nivel de detalle de las cuentas.',
      'Elija la Dimensión (columnas): cada centro de esa dimensión será una columna.',
      'Marque Solo Resumen si no quiere ver las cuentas, solo los grupos.',
      'Pulse Buscar para ver el reporte; Imprimir abre el PDF en el visor y Exportar XLS lo baja a Excel.',
    ],
    fields: [
      { label: 'Desde', required: 'yes', description: 'Fecha inicial del reporte.', note: 'Fecha real y no posterior a Hasta.' },
      { label: 'Hasta', required: 'yes', description: 'Fecha final del reporte (incluida).' },
      { label: 'Nivel', required: 'yes', description: 'Nivel de cuenta hasta el que se muestra el detalle.' },
      { label: 'Dimensión (columnas)', required: 'yes', description: 'Dimensión de centros de costo cuyas columnas se muestran.', note: 'Es obligatoria: sin dimensión no se arma el reporte.' },
      { label: 'Solo Resumen', required: 'no', description: 'Muestra solo los totales de cada grupo, sin las cuentas.' },
    ],
    tips: [
      'La columna Total coincide con el Estado de Resultado normal del mismo rango.',
      'La columna "Sin centro" reúne el movimiento que no tiene un centro de esa dimensión asignado.',
      'Si en el rango no hay movimiento de resultados para la dimensión, la pantalla lo avisa.',
      'Usa la misma Estructura de Estado de Resultado de Ajustes y excluye las partidas de cierre.',
    ],
  },
  en: {
    title: 'Income Statement by Cost Center',
    purpose: 'It is the Income Statement with one column for each cost center of the dimension you choose, plus a "No center" column and the Total. It helps you see which center (branch, department, project) generates each income, cost and expense.',
    steps: [
      'Choose the From and To dates.',
      'Choose the account Level of detail.',
      'Choose the Dimension (columns): each center of that dimension becomes a column.',
      'Check Summary Only if you do not want to see the accounts, only the groups.',
      'Press Search to see the report; Print opens the PDF in the viewer and Export XLS downloads it to Excel.',
    ],
    fields: [
      { label: 'From', required: 'yes', description: 'Start date of the report.', note: 'Real date and not later than To.' },
      { label: 'To', required: 'yes', description: 'End date of the report (included).' },
      { label: 'Level', required: 'yes', description: 'Account level down to which detail is shown.' },
      { label: 'Dimension (columns)', required: 'yes', description: 'Cost center dimension whose columns are shown.', note: 'Required: without a dimension the report is not built.' },
      { label: 'Summary Only', required: 'no', description: 'Shows only the totals of each group, without accounts.' },
    ],
    tips: [
      'The Total column matches the regular Income Statement for the same range.',
      'The "No center" column gathers movement that has no center of that dimension assigned.',
      'If there is no results movement in the range for the dimension, the screen says so.',
      'It uses the same Income Statement Structure from Settings and excludes closing entries.',
    ],
  },
};
