import { describe, expect, test } from 'vitest';
import { BANKS_ACCESS_CODE, hasBanksAccess, buildFlowBars, percentChange, deltaTone, buildBalanceBars, coverageLevel, coverageWidth, buildAlerts, DOCUMENT_ROUTES, SHORTCUTS } from './bankDashboardRules';

describe('bankDashboardRules', () => {
  test('el acceso es la pantalla Libro de Bancos asignada Y activa', () => {
    expect(BANKS_ACCESS_CODE).toBe('05.03.002');
    expect(hasBanksAccess({ '05.03.002': { active: 1 } })).toBe(true);
    expect(hasBanksAccess({ '05.03.002': { active: '1' } })).toBe(true);
    expect(hasBanksAccess({ '05.03.002': { active: 0 } })).toBe(false);
    expect(hasBanksAccess({ '05.02.003': { active: 1 } })).toBe(false);
    expect(hasBanksAccess(null)).toBe(false);
  });

  test('buildFlowBars: ingresos y egresos con la misma escala y mínimo visible', () => {
    const bars = buildFlowBars([{ month: '2026-10', income: 100, expense: 50, net: 50 }, { month: '2026-11', income: 0, expense: 200, net: -200 }]);
    expect(bars.map((b) => [b.incomeHeight, b.expenseHeight])).toEqual([[50, 25], [2, 100]]);
    expect(buildFlowBars([{ month: 'x', income: 0, expense: 0, net: 0 }])[0]).toMatchObject({ incomeHeight: 2, expenseHeight: 2 });
    expect(buildFlowBars()).toEqual([]);
  });

  test.each([[110, 100, 10], [90, 100, -10], [5, 0, null], [0, 0, null]])('percentChange(%s, %s) = %s', (a, b, e) => expect(percentChange(a, b)).toBe(e));

  test.each([[10, false, 'up'], [-10, false, 'down'], [10, true, 'down'], [-10, true, 'up'], [0, false, 'neutral'], [null, false, 'neutral']])('deltaTone(%s, inverse %s) = %s', (c, inverse, tone) => {
    expect(deltaTone(c, { inverse })).toBe(tone);
  });

  test('buildBalanceBars: ancho relativo al mayor saldo positivo y raya para saldos en cero o negativos', () => {
    const rows = buildBalanceBars([{ code: 'A', balance: 1000 }, { code: 'B', balance: '250' }, { code: 'C', balance: -40 }, { code: 'D', balance: 0 }]);
    expect(rows.map((r) => r.width)).toEqual([100, 25, 2, 2]);
    expect(buildBalanceBars([{ code: 'A', balance: -5 }])[0].width).toBe(2);
  });

  test.each([[0.2, 'low'], [0.99, 'low'], [1, 'medium'], [1.49, 'medium'], [1.5, 'good'], [3.85, 'good'], [null, 'none'], [undefined, 'none']])('coverageLevel(%s) = %s', (c, level) => {
    expect(coverageLevel(c)).toBe(level);
  });

  test.each([[2, 100], [3.85, 100], [1, 50], [0.2, 10], [0, 2], [null, 100]])('coverageWidth(%s) = %s', (c, w) => expect(coverageWidth(c)).toBe(w));

  test('buildAlerts ordena por importancia y omite secciones con error o sin problemas', () => {
    const data = {
      accounts: { overdrawn: 2 }, liquidity: { coverage: 0.2 }, pending: { total: 14 }, reconciliation: { behind: 7 },
      period: { closeControl: true, period: { name: 'Noviembre', open: false } }
    };
    expect(buildAlerts(data).map((a) => a.id)).toEqual(['overdrawn', 'coverageLow', 'pending', 'reconciliation', 'periodClosed']);
    expect(buildAlerts({ liquidity: { coverage: 1.2 } }).map((a) => a.id)).toEqual(['coverageMedium']);
    expect(buildAlerts({ accounts: { error: true }, liquidity: { coverage: 3 }, pending: { total: 0 }, reconciliation: { behind: 0 }, period: { closeControl: false, period: null } })).toEqual([]);
    expect(buildAlerts({ period: { closeControl: true, period: null } }).map((a) => a.id)).toEqual(['noPeriod']);
    expect(buildAlerts(undefined)).toEqual([]);
  });

  test('rutas de documentos y accesos rápidos completos y sin repetir', () => {
    expect(Object.keys(DOCUMENT_ROUTES)).toEqual(['check', 'transfer', 'deposit', 'cashOut', 'debitNote']);
    SHORTCUTS.forEach((s) => expect(s.id && s.icon && s.to).toBeTruthy());
    expect(new Set(SHORTCUTS.map((s) => s.id)).size).toBe(SHORTCUTS.length);
  });
});
