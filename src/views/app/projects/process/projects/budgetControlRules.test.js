import { describe, expect, test } from 'vitest';
import { BUDGET_ALERTS_PATH, BUDGET_STATUS_PATH, LEVEL_COLOR, normalizeBudgetAlerts, normalizeBudgetStatus, validateAlertPercent } from './budgetControlRules';

describe('control de presupuesto (SPEC v2-183-sr)', () => {
  test('rutas', () => {
    expect(BUDGET_STATUS_PATH(4)).toBe('accounting/process/projects/4/budgetStatus');
    expect(BUDGET_ALERTS_PATH(4)).toBe('accounting/process/projects/4/budgetAlerts');
  });
  test.each([['80', null], ['0', null], ['100', null], ['', null], ['101', 'invalid'], ['-1', 'invalid'], ['8.5', 'invalid'], ['abc', 'invalid']])('porcentaje de alerta %j', (value, error) => {
    const r = validateAlertPercent(value);
    if (error) expect(r).toMatch(/invalid/); else expect(r).toBeNull();
  });
  test('normaliza el estado: nombra los rubros, rotula el total aparte y usa 80 % por defecto', () => {
    const s = normalizeBudgetStatus({ control: true, level: 'ALERTA', entries: [{ scope: 'RUBRO', rubroId: 3, budget: 1000, projected: 850, percent: 85, level: 'ALERTA' }, { scope: 'TOTAL', rubroId: 0, budget: 1500, projected: 950, percent: 63.33, level: 'OK' }] }, { 3: 'Materiales' });
    expect(s).toMatchObject({ alertPercent: 80, control: true, level: 'ALERTA' });
    expect(s.rows[0]).toMatchObject({ name: 'Materiales', percent: 85, level: 'ALERTA' });
    expect(s.rows[1]).toMatchObject({ scope: 'TOTAL', name: '' });
    expect(normalizeBudgetStatus().rows).toEqual([]);
    expect(normalizeBudgetStatus({ entries: [{ scope: 'RUBRO', rubroId: 9 }] }).rows[0].name).toBe('#9');
  });
  test('normaliza las alertas y colorea los niveles', () => {
    expect(normalizeBudgetAlerts([{ id: '2', scope: 'RUBRO', rubroId: '3', level: 'EXCEDIDO', percent: '120.5', date: '2026-12-08T10:00:00Z', documentCode: 'CPA', documentId: 9 }])).toEqual([
      { id: 2, scope: 'RUBRO', rubroId: 3, level: 'EXCEDIDO', percent: 120.5, budget: 0, projected: 0, documentCode: 'CPA', documentId: 9, date: '2026-12-08' }]);
    expect(normalizeBudgetAlerts(null)).toEqual([]);
    expect(LEVEL_COLOR.EXCEDIDO).toBe('danger');
  });
});
