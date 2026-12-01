import { describe, expect, test } from 'vitest';
import { sectionState, isAdminUser, changeInfo, overduePercent, buildBars, monthIndex, buildAlerts, visibleShortcuts, SHORTCUTS } from './adminDashboardRules';

describe('adminDashboardRules', () => {
  test('sectionState distingue sección oculta, con error y lista', () => {
    expect(sectionState(null)).toBe('hidden');
    expect(sectionState(undefined)).toBe('hidden');
    expect(sectionState({ error: true })).toBe('error');
    expect(sectionState({ total: 0 })).toBe('ready');
  });

  test('isAdminUser solo acepta isSystemAdmin = 1 (también como texto)', () => {
    expect(isAdminUser({ isSystemAdmin: 1 })).toBe(true);
    expect(isAdminUser({ isSystemAdmin: '1' })).toBe(true);
    expect(isAdminUser({ isSystemAdmin: 0 })).toBe(false);
    expect(isAdminUser(null)).toBe(false);
  });

  test.each([[50, 'up', '+50%'], [-36.4, 'down', '-36.4%'], [0, 'neutral', '0%'], [null, 'neutral', ''], [undefined, 'neutral', '']])('changeInfo(%s)', (value, tone, text) => {
    expect(changeInfo(value)).toMatchObject({ tone, text });
  });

  test('overduePercent: sin saldo es 0 y nunca pasa de 100', () => {
    expect(overduePercent(0, 10)).toBe(0);
    expect(overduePercent(200, 50)).toBe(25);
    expect(overduePercent(100, 500)).toBe(100);
    expect(overduePercent('100', '33.4')).toBe(33);
  });

  test('buildBars: alturas relativas al mes más alto y mínimo visible', () => {
    const bars = buildBars([{ month: '2026-09', total: 100, count: 1 }, { month: '2026-10', total: 50, count: 1 }, { month: '2026-11', total: 0, count: 0 }]);
    expect(bars.map((b) => b.height)).toEqual([100, 50, 2]);
    expect(buildBars([{ month: '2026-11', total: 0, count: 0 }])[0].height).toBe(2);
    expect(buildBars()).toEqual([]);
  });

  test('monthIndex lee el mes sin zona horaria', () => {
    expect(monthIndex('2026-01')).toBe(0);
    expect(monthIndex('2026-12')).toBe(11);
  });

  test('buildAlerts ordena por importancia y omite secciones ocultas o con error', () => {
    const data = {
      fiscal: { alertCount: 2, alerts: [{ name: 'Factura', level: 'expired' }, { name: 'Recibo', level: 'warning' }] },
      accounting: { period: { name: 'Noviembre', open: false }, unbalancedEntries: 3 },
      inventory: { negativeStock: 2, belowMinimum: 5 },
      receivables: { total: 100, overdue: 80 },
      banks: { error: true }
    };
    expect(buildAlerts(data).map((a) => a.id)).toEqual(['fiscalExpired', 'unbalancedEntries', 'periodClosed', 'negativeStock', 'belowMinimum', 'receivablesOverdue']);
    expect(buildAlerts({ fiscal: { error: true }, inventory: null })).toEqual([]);
    expect(buildAlerts(undefined)).toEqual([]);
  });

  test('buildAlerts: solo por vencer es una advertencia y sin período abierto se avisa', () => {
    const data = { fiscal: { alertCount: 1, alerts: [{ name: 'Recibo', level: 'warning' }] }, accounting: { period: null, unbalancedEntries: 0 } };
    expect(buildAlerts(data)).toMatchObject([{ id: 'fiscalWarning', level: 'warning' }, { id: 'noPeriod' }]);
  });

  test('visibleShortcuts respeta los módulos activos y, sin información, muestra todos', () => {
    const ids = (list) => list.map((s) => s.id);
    expect(ids(visibleShortcuts({ billing: true, inventory: false, accounting: false, banks: false }))).toEqual(['pointSales', 'invoicing', 'quotes', 'users', 'taxDocuments']);
    expect(visibleShortcuts(null)).toHaveLength(SHORTCUTS.length);
  });

  test('cada acceso rápido tiene id, icono y ruta, y los id no se repiten', () => {
    SHORTCUTS.forEach((s) => { expect(s.id && s.icon && s.to).toBeTruthy(); });
    expect(new Set(SHORTCUTS.map((s) => s.id)).size).toBe(SHORTCUTS.length);
  });
});
