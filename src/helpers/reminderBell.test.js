import { describe, expect, test } from 'vitest';
import { REFRESH_MS, bellCount, hasProjectAlerts, hasReminderNotice, normalizeBellSummary, normalizeProjectAlerts, reminderNavigation } from './reminderBell';

describe('campana de recordatorios', () => {
  test('lectura segura del resumen', () => {
    expect(normalizeBellSummary(undefined)).toEqual({ overdue: 0, today: 0 });
    expect(normalizeBellSummary({ overdue: '2', today: 1 })).toEqual({ overdue: 2, today: 1 });
    expect(normalizeBellSummary({ overdue: -3, today: 'x' })).toEqual({ overdue: 0, today: 0 });
  });
  test('el contador suma vencidos, de hoy y lo que ya traía la campana', () => {
    expect(bellCount({ overdue: 2, today: 1 }, 4)).toBe(7);
    expect(bellCount({ overdue: 0, today: 0 })).toBe(0);
    expect(bellCount({ overdue: 0, today: 0 }, 3)).toBe(3);
    expect(bellCount({ overdue: 1, today: 1 }, 1, 4)).toBe(7);
    expect(bellCount({ overdue: 0, today: 0 }, 0, 'x')).toBe(0);
  });
  test('solo hay aviso con vencidos o de hoy', () => {
    expect(hasReminderNotice({ overdue: 0, today: 0 })).toBe(false);
    expect(hasReminderNotice({ overdue: 0, today: 1 })).toBe(true);
    expect(hasReminderNotice({ overdue: 2, today: 0 })).toBe(true);
  });
  test('abre el pipeline en la pestaña de recordatorios y se refresca cada 5 minutos', () => {
    expect(reminderNavigation()).toEqual({ state: { tab: 'reminders' } });
    expect(REFRESH_MS).toBe(300000);
  });
});

describe('alertas de presupuesto en la campana (SPEC v2-177-sr)', () => {
  test('suman al contador y lectura segura', () => {
    expect(bellCount({ overdue: 1, today: 0 }, 0, 0, 3)).toBe(4);
    expect(bellCount({ overdue: 0, today: 0 }, 0, 0, 'x')).toBe(0);
    expect(normalizeProjectAlerts(undefined)).toEqual({ unread: 0, alerts: [] });
    expect(normalizeProjectAlerts({ unread: '2', alerts: [{ id: 1, projectName: 'Obra', scope: 'RUBRO', rubroName: 'Mat', level: 'EXCEDIDO', percent: '110.5' }, { id: 2, level: 'otro', scope: 'x' }] }))
      .toEqual({ unread: 2, alerts: [{ id: 1, projectName: 'Obra', scope: 'RUBRO', rubroName: 'Mat', level: 'EXCEDIDO', percent: 110.5 }, { id: 2, projectName: '', scope: 'TOTAL', rubroName: '', level: 'ALERTA', percent: 0 }] });
  });
  test('solo hay aviso con alertas sin leer', () => {
    expect(hasProjectAlerts({ unread: 0 })).toBe(false);
    expect(hasProjectAlerts({ unread: 1 })).toBe(true);
    expect(hasProjectAlerts(undefined)).toBe(false);
  });
});
