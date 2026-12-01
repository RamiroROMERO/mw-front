import { describe, expect, test } from 'vitest';
import { hasRowActions } from './tableRules';

describe('hasRowActions', () => {
  test('con una acción por fila hay columna de acciones', () => {
    expect(hasRowActions([{ icon: 'pencil' }])).toBe(true);
    expect(hasRowActions([{ icon: 'x', isFreeAction: true }, { icon: 'pencil', isFreeAction: false }])).toBe(true);
  });

  test('solo con acciones libres (Exportar, Imprimir) no hay columna', () => {
    expect(hasRowActions([{ icon: 'excel', isFreeAction: true }, { icon: 'printer', isFreeAction: true }])).toBe(false);
  });

  test('sin acciones, nulas o vacías no hay columna', () => {
    expect(hasRowActions([])).toBe(false);
    expect(hasRowActions()).toBe(false);
    expect(hasRowActions(null)).toBe(false);
    expect(hasRowActions([null, undefined])).toBe(false);
  });
});
