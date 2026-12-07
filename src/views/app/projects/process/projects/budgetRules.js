// Presupuesto por rubro de un proyecto (SPEC v2-177-sr parte D): mismas reglas que valida el back (budgetRules). Cada mensaje es la CLAVE de traducción.
export const MAX_LINES = 200;
export const MAX_AMOUNT = 99999999999.99;

const toCents = (value) => {
  const t = String(value ?? '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return NaN;
  const [i, d = ''] = t.split('.');
  return Number(i) * 100 + Number(d.padEnd(2, '0'));
};

// Línea del editor: { rubroId, amount } con el monto como texto digitado.
export const emptyLine = () => ({ rubroId: 0, amount: '' });

export const linesFromBudget = (budget) => (Array.isArray(budget?.lines) ? budget.lines : []).map((l) => ({ rubroId: Number(l.rubroId), amount: String(l.amount) }));

// Devuelve { lineas: [mensaje por índice], general: clave } con lo que está mal; vacío = válido.
export const validateBudgetLines = (lines = []) => {
  const byIndex = {};
  let general = '';
  if (lines.length > MAX_LINES) general = 'page.accProjects.budget.error.tooMany';
  const seen = new Set();
  lines.forEach((line, index) => {
    if (!(Number(line.rubroId) > 0)) byIndex[index] = 'page.accProjects.budget.error.rubro';
    else if (seen.has(Number(line.rubroId))) byIndex[index] = 'page.accProjects.budget.error.duplicated';
    else {
      seen.add(Number(line.rubroId));
      const cents = toCents(line.amount);
      if (Number.isNaN(cents) || cents <= 0 || cents > MAX_AMOUNT * 100) byIndex[index] = 'page.accProjects.budget.error.amount';
    }
  });
  return { lines: byIndex, general };
};

export const hasErrors = (result) => result.general !== '' || Object.keys(result.lines).length > 0;

export const totalOfLines = (lines = []) => lines.reduce((sum, l) => { const c = toCents(l.amount); return Number.isNaN(c) ? sum : sum + c; }, 0) / 100;

// Cuerpo del PUT: solo rubro y monto. Las líneas sin rubro ni monto (renglón en blanco) se omiten.
export const buildBudgetPayload = (lines = []) => ({
  lines: lines.filter((l) => Number(l.rubroId) > 0 || String(l.amount ?? '').trim() !== '').map((l) => ({ rubroId: Number(l.rubroId), amount: Number(l.amount) }))
});

// Un rubro ya elegido en otra línea no se ofrece de nuevo.
export const availableRubros = (rubros = [], lines = [], index = -1) => {
  const taken = new Set(lines.filter((_, i) => i !== index).map((l) => Number(l.rubroId)));
  return rubros.filter((r) => !taken.has(Number(r.value)));
};

// El presupuesto se edita mientras el proyecto está abierto o en ejecución y no esté congelado.
export const canEditBudget = (phase, frozen, canWrite = true) => canWrite && !frozen && (phase === 'ABIERTO' || phase === 'EJECUCION' || phase === 'SUSPENDIDO');
