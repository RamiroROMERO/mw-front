// Ayuda de Contabilidad > Reportes > Cierres Contables. Reglas de accountingClosureRules.js y de AccountingClosureService del back.
export default {
  es: {
    title: 'Cierres Contables',
    purpose: 'Ejecuta el cierre contable a una fecha: traslada el resultado del período a las cuentas de utilidad configuradas y genera las partidas de cierre y apertura. También lista los cierres ya hechos y permite eliminar el último.',
    steps: [
      'Pulse Ajustes y elija las tres cuentas de cierre: Cuenta de Resultado del Periodo, Cuenta de Utilidad o Pérdida del Periodo y Cuenta de Utilidad Acumulada; pulse Aceptar.',
      'Escriba la fecha en Ingrese Fecha para Cierre.',
      'Pulse Vista Previa Estado de Resultados para ver el movimiento del periodo, el acumulado del año y la utilidad que usará el cierre, con sus avisos.',
      'Pulse Ejecutar Cierre y confirme. Se generan partidas contables reales.',
      'En la tabla de cierres use Ver Partida para revisar las partidas y Eliminar para borrar el último cierre (con confirmación).',
    ],
    fields: [
      { label: 'Ingrese Fecha para Cierre', required: 'yes', description: 'Fecha a la que se hace el cierre.', note: 'Debe ser una fecha real y no futura; además debe estar en un período abierto de Contabilidad.' },
      { label: 'Cuenta de Resultado del Periodo', required: 'yes', description: 'Cuenta donde se acumula el resultado del período durante el cierre.', note: 'Debe existir, estar activa y ser de movimiento.' },
      { label: 'Cuenta de Utilidad o Pérdida del Periodo', required: 'yes', description: 'Cuenta que recibe la utilidad o pérdida del periodo.', note: 'Mismas reglas que la anterior.' },
      { label: 'Cuenta de Utilidad Acumulada', required: 'yes', description: 'Cuenta de utilidades acumuladas.', note: 'Mismas reglas que la anterior.' },
    ],
    tips: [
      'El cierre no se revierte fácilmente: revise primero la vista previa y los avisos (diferencias contra la Estructura de Estado de Resultado o cuentas con tipo no reconocido, que hacen que el cierre se rechace).',
      'Las cuentas que se cierran son las de movimiento de resultados; cada partida generada debe cuadrar al centavo o el cierre se rechaza.',
      'Solo se puede eliminar el último cierre, y requiere un permiso especial de eliminación; queda registro en la bitácora.',
      'No se puede cerrar con dos cierres simultáneos: el sistema bloquea el proceso mientras se ejecuta uno.',
    ],
  },
  en: {
    title: 'Accounting Closures',
    purpose: 'Runs the accounting closing at a date: transfers the period result to the configured profit accounts and generates the closing and opening entries. It also lists closings already done and lets you delete the last one.',
    steps: [
      'Press Settings and choose the three closing accounts: Period Result Account, Period Profit or Loss Account and Accumulated Earnings Account; press Accept.',
      'Type the date in Enter Closing Date.',
      'Press Preview Income Statement to see the period movement, the year to date and the profit the closing will use, with its warnings.',
      'Press Execute Closing and confirm. Real journal entries are generated.',
      'In the closings table use View Entry to review the entries and Delete to remove the last closing (with confirmation).',
    ],
    fields: [
      { label: 'Enter Closing Date', required: 'yes', description: 'Date at which the closing is made.', note: 'Must be a real, non-future date and must fall in an open Accounting period.' },
      { label: 'Period Result Account', required: 'yes', description: 'Account where the period result is accumulated during the closing.', note: 'It must exist, be active and be a posting account.' },
      { label: 'Period Profit or Loss Account', required: 'yes', description: 'Account receiving the period profit or loss.', note: 'Same rules as above.' },
      { label: 'Accumulated Earnings Account', required: 'yes', description: 'Retained earnings account.', note: 'Same rules as above.' },
    ],
    tips: [
      'The closing is not easily reverted: review the preview and warnings first (differences against the Income Statement Structure or accounts with unrecognized type, which make the closing be rejected).',
      'The accounts closed are the posting accounts of results; each generated entry must balance to the cent or the closing is rejected.',
      'Only the last closing can be deleted, and it requires a special delete permission; it is recorded in the log.',
      'Two closings cannot run at the same time: the system blocks the process while one is running.',
    ],
  },
};
