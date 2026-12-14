import { describe, it, expect } from 'vitest';
import * as rules from './restaurantStockAlertRules';

const row = (level, over = {}) => ({ storeId: 1, storeName: 'Cocina', productCode: 'X', name: 'Leche', stock: 1, min: 0, avgDaily: 0, daysLeft: null, level, ...over });

describe('restaurantStockAlertRules', () => {
  it('normaliza la respuesta y cuenta por nivel', () => {
    const a = rules.normalizeAlerts({ rows: [row('OUT'), row('LOW'), row('SOON'), row('SOON'), row('RARO')], coverageDays: '3', windowDays: 30 });
    expect(a.summary).toEqual({ out: 1, low: 1, soon: 2, total: 4 });
    expect(a.coverageDays).toBe(3);
  });

  it('cualquier forma rara es "sin alertas"', () => {
    for (const bad of [undefined, null, {}, { rows: 'x' }]) expect(rules.normalizeAlerts(bad).summary.total).toBe(0);
    expect(rules.normalizeAlerts(null).windowDays).toBe(30);
  });

  it('filtra por nivel y null devuelve todas', () => {
    const rows = [row('OUT'), row('LOW'), row('LOW')];
    expect(rules.filterRows(rows, 'LOW')).toHaveLength(2);
    expect(rules.filterRows(rows, null)).toHaveLength(3);
  });

  it('el botón toma el color de lo más grave y sin alertas queda neutro', () => {
    expect(rules.buttonColor({ out: 1, low: 2, soon: 3 })).toBe('danger');
    expect(rules.buttonColor({ out: 0, low: 2, soon: 3 })).toBe('warning');
    expect(rules.buttonColor({ out: 0, low: 0, soon: 3 })).toBe('info');
    expect(rules.buttonColor({ out: 0, low: 0, soon: 0 })).toBe('secondary');
  });

  it('textos y colores por nivel', () => {
    expect(rules.levelKey('OUT')).toBe('page.restaurant.stockAlerts.level.OUT');
    expect(rules.levelColor('SOON')).toBe('info');
    expect(rules.daysText(null)).toBe('');
    expect(rules.daysText(2.5)).toBe('2.5');
    expect(rules.STOCK_ALERTS_PATH).toBe('restaurant/process/restaurant/stockAlerts');
  });
});
