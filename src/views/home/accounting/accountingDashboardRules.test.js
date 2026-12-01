import { describe, expect, test } from 'vitest';
import { ACCOUNTING_ACCESS_CODE, hasAccountingAccess, buildResultBars, deltaTone, buildAccountBars, overduePercent, buildChecks, buildAlerts, SHORTCUTS } from './accountingDashboardRules';

const control = (over = {}) => ({
  unbalancedMonth: { count: 0, total: 0 }, unbalancedYear: { count: 0, total: 0 }, entriesWithoutLines: 0, linesWithoutAccount: 0, futureDatedLines: 0, unknownAccountTypes: 0, lockedAccounts: 0, ...over
});

describe('accountingDashboardRules', () => {
  test('el acceso es la pantalla Partidas de Diario asignada Y activa', () => {
    expect(ACCOUNTING_ACCESS_CODE).toBe('03.02.003');
    expect(hasAccountingAccess({ '03.02.003': { active: 1 } })).toBe(true);
    expect(hasAccountingAccess({ '03.02.003': { active: '1' } })).toBe(true);
    expect(hasAccountingAccess({ '03.02.003': { active: 0 } })).toBe(false);
    expect(hasAccountingAccess({ '03.02.004': { active: 1 } })).toBe(false);
    expect(hasAccountingAccess(null)).toBe(false);
  });

  test('buildResultBars: ingresos y egresos con la misma escala; un valor negativo queda con la altura mínima', () => {
    const bars = buildResultBars([{ month: '2026-10', income: 100, outflow: 50, profit: 50 }, { month: '2026-11', income: 40, outflow: -25, profit: 65 }]);
    expect(bars.map((b) => [b.incomeHeight, b.outflowHeight])).toEqual([[100, 50], [40, 2]]);
    expect(buildResultBars([{ month: 'x', income: 0, outflow: 0, profit: 0 }])[0]).toMatchObject({ incomeHeight: 2, outflowHeight: 2 });
    expect(buildResultBars()).toEqual([]);
  });

  test.each([[10, false, 'up'], [-10, false, 'down'], [10, true, 'down'], [-10, true, 'up'], [0, false, 'neutral'], [null, true, 'neutral']])('deltaTone(%s, inverse %s) = %s', (c, inverse, tone) => {
    expect(deltaTone(c, { inverse })).toBe(tone);
  });

  test('buildAccountBars: ancho relativo a la mayor cuenta', () => {
    expect(buildAccountBars([{ code: 'A', value: 300 }, { code: 'B', value: '75' }, { code: 'C', value: 0 }]).map((r) => r.width)).toEqual([100, 25, 2]);
    expect(buildAccountBars([{ code: 'A', value: 0 }])[0].width).toBe(0);
  });

  test.each([[100, 30, 30], [100, 500, 100], [0, 10, 0], [200, 0, 0]])('overduePercent(%s, %s) = %s', (t, o, e) => expect(overduePercent(t, o)).toBe(e));

  test('buildChecks: cada control con su gravedad solo cuando hay casos y null cuando la base no tiene la información', () => {
    const checks = buildChecks(control({ unbalancedMonth: { count: 2, total: 10 }, linesWithoutAccount: 3, lockedAccounts: null }));
    expect(checks.map((c) => [c.id, c.level, c.ok])).toEqual([
      ['unbalancedMonth', 'danger', false], ['unbalancedYear', 'ok', true], ['linesWithoutAccount', 'danger', false], ['futureDatedLines', 'ok', true],
      ['entriesWithoutLines', 'ok', true], ['unknownAccountTypes', 'ok', true], ['lockedAccounts', 'ok', true]
    ]);
    expect(buildChecks(undefined)).toEqual([]);
    expect(buildChecks({ error: true })).toEqual([]);
  });

  test('buildAlerts ordena por importancia, no repite descuadres y omite secciones con error', () => {
    const data = {
      control: control({ unbalancedMonth: { count: 2, total: 10 }, unbalancedYear: { count: 30, total: 99 }, linesWithoutAccount: 4, futureDatedLines: 1, entriesWithoutLines: 5, unknownAccountTypes: 1 }),
      position: { difference: -1500.5 }, profit: { month: { profit: -300 } },
      periods: { closeControl: true, rows: [{ code: 6, open: false }] },
      receivablesPayables: { receivable: { total: 100, overdue: 80 }, payable: { total: 100, overdue: 10 } }
    };
    expect(buildAlerts(data).map((a) => a.id)).toEqual(['unbalancedMonth', 'linesWithoutAccount', 'futureDatedLines', 'entriesWithoutLines', 'unknownAccountTypes', 'balanceDifference', 'lossMonth', 'periodClosed', 'receivableOverdue']);
    expect(buildAlerts({ control: control({ unbalancedYear: { count: 3, total: 1 } }) }).map((a) => a.id)).toEqual(['unbalancedYear']);
    expect(buildAlerts({ control: { error: true }, position: { difference: 0.5 }, profit: { month: { profit: 10 } }, periods: { closeControl: false, rows: [] }, receivablesPayables: { receivable: { total: 0, overdue: 0 }, payable: { total: 0, overdue: 0 } } })).toEqual([]);
    expect(buildAlerts({ periods: { closeControl: true, rows: [] } }).map((a) => a.id)).toEqual(['noPeriod']);
    expect(buildAlerts(undefined)).toEqual([]);
  });

  test('accesos rápidos completos y sin repetir', () => {
    SHORTCUTS.forEach((s) => expect(s.id && s.icon && s.to).toBeTruthy());
    expect(new Set(SHORTCUTS.map((s) => s.id)).size).toBe(SHORTCUTS.length);
  });
});
