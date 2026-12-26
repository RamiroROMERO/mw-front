import { describe, expect, test } from 'vitest';
import { HR_ACCESS_CODE, hasHrAccess, hasScheduleAccess, buildMovementBars, buildShares, deltaInfo, turnoverLevel, buildAlerts, SHORTCUTS } from './hrDashboardRules';

describe('hrDashboardRules', () => {
  test('el acceso es la pantalla Empleados asignada Y activa', () => {
    expect(HR_ACCESS_CODE).toBe('07.02.001');
    expect(hasHrAccess({ '07.02.001': { active: 1 } })).toBe(true);
    expect(hasHrAccess({ '07.02.001': { active: '1' } })).toBe(true);
    expect(hasHrAccess({ '07.02.001': { active: 0 } })).toBe(false);
    expect(hasHrAccess({ '07.02.004': { active: 1 } })).toBe(false);
    expect(hasHrAccess(null)).toBe(false);
  });

  test('buildMovementBars: altas y bajas con la misma escala y mínimo visible', () => {
    const bars = buildMovementBars([{ month: '2026-10', hires: 10, exits: 5, net: 5 }, { month: '2026-11', hires: 0, exits: 20, net: -20 }]);
    expect(bars.map((b) => [b.hiresHeight, b.exitsHeight])).toEqual([[50, 25], [2, 100]]);
    expect(buildMovementBars([{ month: 'x', hires: 0, exits: 0, net: 0 }])[0]).toMatchObject({ hiresHeight: 2, exitsHeight: 2 });
    expect(buildMovementBars()).toEqual([]);
  });

  test('buildShares: ancho relativo al mayor y participación sobre los activos', () => {
    const rows = buildShares([{ name: 'A', count: 100 }, { name: 'B', count: 25 }, { name: 'C', count: '0' }], 200);
    expect(rows.map((r) => r.width)).toEqual([100, 25, 0 + 2]);
    expect(rows.map((r) => r.share)).toEqual([50, 12.5, 0]);
    expect(buildShares([{ count: 5 }], 0)[0].share).toBe(0);
  });

  test.each([[6, 4, false, 'up'], [3, 5, false, 'down'], [3, 5, true, 'up'], [9, 4, true, 'down'], [4, 4, false, 'neutral']])('deltaInfo(%s, %s, inverse %s) = %s', (c, p, inverse, tone) => {
    expect(deltaInfo(c, p, { inverse }).tone).toBe(tone);
  });

  test.each([[51.6, 'high'], [40, 'high'], [25, 'medium'], [19.9, 'low'], [null, 'neutral'], [undefined, 'neutral']])('turnoverLevel(%s) = %s', (rate, level) => {
    expect(turnoverLevel(rate)).toBe(level);
  });

  test('buildAlerts ordena por importancia y omite secciones con error o sin problemas', () => {
    const data = {
      people: { contracts: [{ expired: true }, { expired: true }, { expired: false }], birthdays: [] },
      dataQuality: { noProject: 2, noSalary: 0, noDni: 1, noPhone: 0 },
      absent: { absences: { count: 3 } },
      admonitions: { last90: 4 }
    };
    expect(buildAlerts(data).map((a) => [a.id, a.count])).toEqual([['contractsExpired', 2], ['contractsSoon', 1], ['noProject', 2], ['noDni', 1], ['absences', 3], ['admonitions', 4]]);
    expect(buildAlerts({ people: { error: true }, dataQuality: { noProject: 0, noSalary: 0, noDni: 0, noPhone: 0 }, absent: { absences: { count: 0 } }, admonitions: { last90: 0 } })).toEqual([]);
    expect(buildAlerts(undefined)).toEqual([]);
  });

  test('accesos rápidos completos y sin repetir', () => {
    SHORTCUTS.forEach((s) => expect(s.id && s.icon && s.to).toBeTruthy());
    expect(new Set(SHORTCUTS.map((s) => s.id)).size).toBe(SHORTCUTS.length);
  });
});

test('los turnos del inicio solo se muestran con Empleados o Proyectos', () => {
  expect(hasScheduleAccess({ '07.02.010': { active: 1 } })).toBe(true);
  expect(hasScheduleAccess({ '07.02.001': { active: '1' } })).toBe(true);
  expect(hasScheduleAccess({ '07.02.010': { active: 0 }, '07.02.004': { active: 1 } })).toBe(false);
  expect(hasScheduleAccess(null)).toBe(false);
});
