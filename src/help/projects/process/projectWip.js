// Ayuda de Proyectos > Proceso > Ajuste de WIP. Las reglas son las de wipRules.js y las del back (ProjectWipService / wipRules, SPEC v2-182-sr y v2-188-sr).
export default {
  es: {
    title: 'Ajuste de WIP',
    purpose: 'Es el ajuste contable mensual de la obra en proceso (WIP) de los proyectos externos. Alinea el ingreso con el avance real del proyecto (costo a costo): la partida lleva, por proyecto, la diferencia entre lo devengado y lo facturado contra lo ya contabilizado.',
    steps: [
      'Elija el Mes a ajustar. La vista previa muestra, por proyecto, costo, devengado, facturado, contabilizado, objetivo y los ajustes de activo, pasivo e ingreso.',
      'Revise los bloqueos y avisos que aparezcan; un bloqueo impide ejecutar.',
      'Pulse Ejecutar ajuste y confirme. Se genera una partida contable y la corrida queda en el historial.',
      'Use Actualizar para volver a leer la vista previa.',
      'En el historial, el botón Ver desglose por rubro muestra el avance por rubro; Deshacer revierte la última corrida activa.',
    ],
    fields: [
      { label: 'Mes a ajustar', required: 'yes', description: 'Mes del ajuste; la fecha contable es el último día del mes (o hoy en el mes en curso).', note: 'Se ofrecen los últimos 36 meses; no se puede elegir un mes futuro.' },
    ],
    tips: [
      'El ajuste es acumulativo: cada mes registra solo la diferencia contra lo ya contabilizado. Solo puede haber una corrida activa por mes y se ejecutan en orden.',
      'Cada proyecto externo vivo debe tener sus cuentas de activo y de pasivo por contrato (WIP) en la pantalla Proyectos; si faltan, la corrida se bloquea.',
      'Deshacer solo aplica a la última corrida activa y exige un permiso especial (99.20.004); borra la partida.',
      'El desglose por rubro es solo informativo: no cambia el devengado ni la partida.',
      'El ajuste respeta el cierre de períodos de Contabilidad y las cuentas bloqueadas.',
    ],
  },
  en: {
    title: 'WIP Adjustment',
    purpose: 'Monthly accounting adjustment of work in progress (WIP) for external projects. It aligns income with the real progress of the project (cost to cost): the entry carries, per project, the difference between earned and billed against what is already booked.',
    steps: [
      'Choose the Month to adjust. The preview shows, per project, cost, earned, billed, booked, target and the asset, liability and income adjustments.',
      'Review any blockers and warnings; a blocker prevents running.',
      'Press Run adjustment and confirm. A journal entry is created and the run appears in the history.',
      'Use Refresh to reload the preview.',
      'In the history, the View breakdown by rubric button shows progress by rubric; Undo reverts the last active run.',
    ],
    fields: [
      { label: 'Month to adjust', required: 'yes', description: 'Month of the adjustment; the accounting date is the last day of the month (or today in the current month).', note: 'The last 36 months are offered; a future month cannot be chosen.' },
    ],
    tips: [
      'The adjustment is cumulative: each month records only the difference against what is already booked. Only one active run per month is allowed and they run in order.',
      'Each live external project must have its contract asset and liability (WIP) accounts set in the Projects screen; if missing, the run is blocked.',
      'Undo only applies to the last active run and requires a special privilege (99.20.004); it deletes the entry.',
      'The breakdown by rubric is informational: it does not change the earned amount or the entry.',
      'The adjustment respects Accounting period closing and blocked accounts.',
    ],
  },
};
