import { describe, expect, test } from 'vitest';
import { HOSPITAL_ACCESS_CODE, hasHospitalAccess, buildActivityBars, buildBillingBars, occupancyTone, deltaTone, buildShareBars, buildAlerts, buildChecks, SHORTCUTS } from './hospitalDashboardRules';

const control = (over = {}) => ({ futureEvents: 0, noRoom: 0, staleOpen: 0, longStays: 0, overdueAppointments: 0, closedUnbilled: 0, ...over });
const hosp = (over = {}) => ({ rooms: { total: 3, occupied: 1, free: 2, occupancy: 33, overbooked: 0, rows: [] }, count: 1, ...over });

describe('hospitalDashboardRules', () => {
  test('el acceso es la pantalla Eventos asignada Y activa', () => {
    expect(HOSPITAL_ACCESS_CODE).toBe('13.02.002');
    expect(hasHospitalAccess({ '13.02.002': { active: 1 } })).toBe(true);
    expect(hasHospitalAccess({ '13.02.002': { active: '1' } })).toBe(true);
    expect(hasHospitalAccess({ '13.02.002': { active: 0 } })).toBe(false);
    expect(hasHospitalAccess({ '13.02.003': { active: 1 } })).toBe(false);
    expect(hasHospitalAccess(undefined)).toBe(false);
  });

  test('buildActivityBars: misma escala; un mes sin atenciones queda en 0', () => {
    const bars = buildActivityBars([{ month: 'a', events: 80, hospitalizations: 20, total: 100 }, { month: 'b', events: 40, hospitalizations: 0, total: 40 }, { month: 'c', events: 0, hospitalizations: 0, total: 0 }]);
    expect(bars.map((b) => [b.eventsHeight, b.hospitalizationsHeight])).toEqual([[80, 20], [40, 0], [0, 0]]);
    expect(buildActivityBars()).toEqual([]);
    expect(buildActivityBars([{ month: 'z', events: 1, hospitalizations: 0, total: 1000 }])[0].eventsHeight).toBe(2);
  });

  test('buildBillingBars: relativo al mayor mes con mínimo de 2 %', () => {
    expect(buildBillingBars([{ month: 'a', total: 200, count: 2 }, { month: 'b', total: 50, count: 1 }, { month: 'c', total: 0, count: 0 }]).map((b) => b.height)).toEqual([100, 25, 2]);
    expect(buildBillingBars([{ month: 'a', total: 0, count: 0 }])[0].height).toBe(2);
  });

  test.each([[{ total: 3, free: 0, occupancy: 100 }, 'danger'], [{ total: 10, free: 3, occupancy: 70 }, 'warning'], [{ total: 10, free: 8, occupancy: 20 }, 'ok'], [{ total: 0, free: 0, occupancy: 0 }, 'neutral'], [null, 'neutral']])('occupancyTone(%j) = %s', (rooms, tone) => {
    expect(occupancyTone(rooms)).toBe(tone);
  });

  test.each([[5, 'up'], [-5, 'down'], [0, 'neutral'], [null, 'neutral']])('deltaTone(%s) = %s', (c, t) => expect(deltaTone(c)).toBe(t));

  test('buildShareBars: la mayor ocupa 100 %', () => {
    expect(buildShareBars([{ n: 'a', total: 300 }, { n: 'b', total: 75 }, { n: 'c', total: 0 }], 'total').map((r) => r.width)).toEqual([100, 25, 2]);
    expect(buildShareBars([{ total: 0 }], 'total')[0].width).toBe(0);
  });

  test('buildChecks: gravedad solo con casos', () => {
    const checks = buildChecks(control({ futureEvents: 1, staleOpen: 5 }));
    expect(checks.map((c) => [c.id, c.level, c.ok])).toEqual([
      ['futureEvents', 'danger', false], ['noRoom', 'ok', true], ['longStays', 'ok', true], ['staleOpen', 'warning', false], ['closedUnbilled', 'ok', true], ['overdueAppointments', 'ok', true]
    ]);
    expect(buildChecks(undefined)).toEqual([]);
    expect(buildChecks({ error: true })).toEqual([]);
  });

  test('buildAlerts ordena por importancia y omite secciones con error', () => {
    const data = {
      hospitalized: hosp({ rooms: { total: 3, free: 0, occupancy: 100, overbooked: 2, occupied: 3, rows: [] } }),
      control: control({ noRoom: 1, longStays: 2, staleOpen: 3, overdueAppointments: 4, closedUnbilled: 5, futureEvents: 6 }),
      pending: { aging: { over30: { count: 7 } } }, agenda: { doctors: { count: 0 } }
    };
    expect(buildAlerts(data).map((a) => a.id)).toEqual(['noFreeRooms', 'overbooked', 'noRoom', 'longStays', 'staleOpen', 'overdueAppointments', 'closedUnbilled', 'futureEvents', 'pendingOld', 'noDoctors']);
    expect(buildAlerts({ hospitalized: { error: true }, control: { error: true }, pending: { error: true }, agenda: { error: true } })).toEqual([]);
    expect(buildAlerts({ hospitalized: hosp(), control: control(), pending: { aging: { over30: { count: 0 } } }, agenda: { doctors: { count: 2 } } })).toEqual([]);
    expect(buildAlerts(undefined)).toEqual([]);
  });

  test('accesos rápidos completos y sin repetir', () => {
    SHORTCUTS.forEach((s) => expect(s.id && s.icon && s.to).toBeTruthy());
    expect(new Set(SHORTCUTS.map((s) => s.id)).size).toBe(SHORTCUTS.length);
  });
});
