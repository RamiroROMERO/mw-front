// Marcas "conciliado en banco" que vienen de un estado de cuenta importado (SPEC ERP-CRM-20). Puro: sin React ni DOM.
// El estado de cuenta solo MARCA lo que ya cruzó con el banco: nunca desmarca ni toca lo que el usuario ya tenía; guardar sigue siendo suyo.

/**
 * lines: las filas de la conciliación en pantalla (`id` = id de bco_book). bookIds: ids del libro cruzados con el estado de cuenta.
 * Devuelve las filas nuevas (las mismas referencias si nada cambió), cuántas se marcaron, cuántas ya estaban marcadas y cuántos ids no
 * están en la pantalla (por ejemplo, de otro período que aún no se cargó).
 */
export const applyStatementMarks = (lines, bookIds) => {
  const wanted = new Set((Array.isArray(bookIds) ? bookIds : []).map(Number));
  let marked = 0;
  let alreadyMarked = 0;
  const present = new Set();
  const next = lines.map((line) => {
    if (!wanted.has(Number(line.id))) return line;
    present.add(Number(line.id));
    if (line.isConBank) {
      alreadyMarked += 1;
      return line;
    }
    marked += 1;
    return { ...line, isConBank: true };
  });
  return { lines: marked > 0 ? next : lines, marked, alreadyMarked, notInGrid: wanted.size - present.size };
};

// Mensaje a mostrar tras aplicar: clave de traducción y valores.
export const statementMarksMessage = ({ statements, marked, alreadyMarked, notInGrid }) => {
  if (!statements) return { type: 'warning', id: 'page.bankConciliation.statement.none', values: {} };
  if (marked === 0 && alreadyMarked === 0 && notInGrid === 0) return { type: 'info', id: 'page.bankConciliation.statement.nothing', values: {} };
  return { type: 'success', id: 'page.bankConciliation.statement.applied', values: { marked, alreadyMarked, notInGrid } };
};
