// Reglas de "Ajuste de WIP" que comparten el hook y la pantalla (SPEC v2-182-sr). Solo peticiones, validación del período y normalización: las fórmulas las calcula el back.

export const PRIVILEGE_SCREEN = '09.02.002'; // Proyectos -> Proceso -> Ajuste de WIP
export const PRIVILEGE_UNDO = '99.20.004'; // deshacer (el back lo exige y falla cerrado)
export const MONTHS_BACK = 36;

const MONTH_REGEX = /^(\d{4})-(0[1-9]|1[0-2])$/;
const pad = (n) => String(n).padStart(2, '0');

export const currentMonth = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
export const isValidMonth = (month) => MONTH_REGEX.test(String(month || '').trim());
// El back rechaza un mes futuro (projectWip.period.invalid): el selector nunca lo ofrece.
export const isFutureMonth = (month, now = new Date()) => isValidMonth(month) && String(month).trim() > currentMonth(now);

// Meses ofrecidos, del más reciente al más antiguo.
export const monthOptions = (now = new Date(), count = MONTHS_BACK) => {
  const options = [];
  let year = now.getFullYear();
  let month = now.getMonth() + 1;
  for (let i = 0; i < count; i += 1) {
    options.push({ value: `${year}-${pad(month)}`, year, month });
    month -= 1;
    if (month === 0) { month = 12; year -= 1; }
  }
  return options;
};

export const formatMonth = (value, monthNames) => {
  const match = MONTH_REGEX.exec(String(value || '').trim());
  if (!match) return String(value || '');
  return `${(monthNames && monthNames[Number(match[2]) - 1]) || match[2]} ${match[1]}`;
};

export const buildPreviewQuery = (period) => ({ period: String(period || '').trim() });
export const buildRunBody = (period) => ({ period: String(period || '').trim() });
export const undoPath = (base, run) => `${base}/${Number(run && run.id)}`;

// Vista previa lista para mostrar: filas por proyecto, rechazos previsibles y resumen. El total sale del back (centavos exactos).
export const previewSummary = (preview) => ({
  period: preview ? preview.period : '',
  date: preview ? preview.date : '',
  total: preview ? Number(preview.total) || 0 : 0,
  projectsCount: ((preview && preview.projects) || []).length,
  blockersCount: ((preview && preview.blockers) || []).length
});

// Textos de los rechazos previsibles (se muestran tal cual, sin repetir).
export const blockerTexts = (preview) => [...new Set(((preview && preview.blockers) || []).map((b) => b && b.description).filter(Boolean))];

// Avisos por proyecto (contrato en pérdida, sin presupuesto), sin repetir.
export const warningTexts = (preview) => [...new Set(((preview && preview.projects) || []).flatMap((p) => p.warnings || []).filter(Boolean))];

// "Ejecutar" solo con algo que ajustar, sin rechazos previsibles y sin una operación en curso.
export const canRun = (preview, busy = false) => !busy && previewSummary(preview).projectsCount > 0 && previewSummary(preview).blockersCount === 0;

// Solo la última corrida activa se puede deshacer; sin 99.20.004 se avisa sin llamar al back.
//   'confirm' -> con permiso; 'forbidden' -> sin permiso; 'none' -> no se puede deshacer (deshecha o no es la última)
export const resolveUndoAction = (run, history, canUndo) => {
  if (!(Number(run && run.id) > 0) || !run.active) return 'none';
  const lastActive = (history || []).filter((r) => r.active).reduce((max, r) => (r.id > max ? r.id : max), 0);
  if (run.id !== lastActive) return 'none';
  return canUndo ? 'confirm' : 'forbidden';
};

export const runRow = (run) => ({
  id: Number(run.id), period: run.period, date: run.date, pdaNumber: Number(run.pdaNumber) || 0, total: Number(run.total) || 0, active: Number(run.status) === 1
});

// Desglose por rubro (SPEC v2-188-sr, informativo): lo arma el back; aquí solo se presenta. No cambia la partida ni las cifras del proyecto.
export const RUBRO_KINDS = Object.freeze({ BUDGETED: 'BUDGETED', NO_BUDGET: 'NO_BUDGET', NO_RUBRO: 'NO_RUBRO' });

// Proyectos con desglose (los de una corrida anterior a la v2-188-sr no lo tienen).
export const projectsWithRubros = (data) => ((data && data.projects) || []).filter((p) => Array.isArray(p.rubros) && p.rubros.length > 0);

// Estado visual de una fila: 'noRubro' (costo sin rubro), 'noBudget' (rubro sin presupuesto), 'over' (más del 100 % de su presupuesto) u 'ok'.
export const rubroRowState = (rubro) => {
  if (!rubro) return 'ok';
  if (rubro.kind === RUBRO_KINDS.NO_RUBRO) return 'noRubro';
  if (rubro.kind === RUBRO_KINDS.NO_BUDGET) return 'noBudget';
  return Number(rubro.percent) > 100 ? 'over' : 'ok';
};

// Totales del desglose de un proyecto en centavos (sin ruido de coma flotante); el costo total coincide con el costo del proyecto.
export const rubroTotals = (rubros) => {
  const cents = (value) => Math.round((Number(value) || 0) * 100);
  const budget = (rubros || []).reduce((sum, r) => sum + cents(r.budget), 0);
  const cost = (rubros || []).reduce((sum, r) => sum + cents(r.cost), 0);
  return { budget: budget / 100, cost: cost / 100, available: (budget - cost) / 100 };
};

export const runDetailPath = (base, run) => `${base}/${Number(run && run.id)}`;
