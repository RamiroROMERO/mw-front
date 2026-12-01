import { describe, expect, test } from 'vitest';
import { presetRange, validateRange, deltaInfo, buildTrendChart, axisLabels, bucketKind, dayLabel, monthIndex, buildWeekdayBars, rankingWidths, salesInsight, PRESETS } from './salesDashboardRules';

const today = new Date(2026, 10, 30, 12, 0, 0); // 30/11/2026

describe('presetRange', () => {
  test.each([
    ['thisMonth', '2026-11-01', '2026-11-30'],
    ['lastMonth', '2026-10-01', '2026-10-31'],
    ['last30', '2026-11-01', '2026-11-30'],
    ['thisYear', '2026-01-01', '2026-11-30'],
    ['lastYear', '2025-01-01', '2025-12-31']
  ])('%s', (preset, startDate, endDate) => {
    expect(presetRange(preset, today)).toEqual({ startDate, endDate });
  });

  test('el mes anterior cruza el año y respeta febrero bisiesto', () => {
    expect(presetRange('lastMonth', new Date(2026, 0, 15))).toEqual({ startDate: '2025-12-01', endDate: '2025-12-31' });
    expect(presetRange('lastMonth', new Date(2028, 2, 10))).toEqual({ startDate: '2028-02-01', endDate: '2028-02-29' });
  });

  test('los últimos 30 días incluyen hoy (30 días en total)', () => {
    expect(presetRange('last30', new Date(2026, 2, 5))).toEqual({ startDate: '2026-02-04', endDate: '2026-03-05' });
  });

  test('custom no tiene rango propio y la lista de atajos incluye todos', () => {
    expect(presetRange('custom', today)).toBeNull();
    expect(PRESETS).toEqual(['thisMonth', 'lastMonth', 'last30', 'thisYear', 'lastYear', 'custom']);
  });
});

describe('validateRange', () => {
  test('un rango válido no tiene errores', () => {
    expect(validateRange({ startDate: '2026-01-01', endDate: '2026-12-31' })).toEqual({});
  });
  test.each([
    [{ startDate: '', endDate: '2026-01-01' }, 'startDate'], [{ startDate: '2026-01-01', endDate: '' }, 'endDate'],
    [{ startDate: '2026-02-01', endDate: '2026-01-01' }, 'endDate'], [{ startDate: '2025-01-01', endDate: '2026-02-05' }, 'endDate']
  ])('%j marca %s', (range, field) => {
    expect(Object.keys(validateRange(range))).toEqual([field]);
  });
});

describe('deltaInfo', () => {
  test.each([[12.5, false, 'up', '+12.5%'], [-3, false, 'down', '-3%'], [0, false, 'neutral', '0%'], [null, false, 'neutral', ''], [-10, true, 'up', '-10%'], [10, true, 'down', '+10%']])('(%s, inverse %s)', (v, inverse, tone, text) => {
    expect(deltaInfo(v, { inverse })).toMatchObject({ tone, text });
  });
});

describe('gráfica de tendencia', () => {
  const trend = [
    { bucket: '2026-11-01', total: 0, previousTotal: 100 },
    { bucket: '2026-11-02', total: 100, previousTotal: 50 },
    { bucket: '2026-11-03', total: 50, previousTotal: 0 }
  ];

  test('usa la misma escala para el período y el anterior', () => {
    const chart = buildTrendChart(trend, { width: 100, height: 100, padding: { top: 0, right: 0, bottom: 0, left: 0 } });
    expect(chart.max).toBe(100);
    expect(chart.points.map((p) => p.y)).toEqual([100, 0, 50]); // total 100 queda arriba, 0 abajo
    expect(chart.current).toBe('M0.0 100.0 L50.0 0.0 L100.0 50.0');
    expect(chart.previous).toBe('M0.0 0.0 L50.0 50.0 L100.0 100.0');
    expect(chart.area.endsWith('Z')).toBe(true);
  });

  test('sin ventas la línea queda plana abajo y un solo punto no divide por cero', () => {
    const flat = buildTrendChart([{ bucket: 'a', total: 0, previousTotal: 0 }, { bucket: 'b', total: 0, previousTotal: 0 }], { width: 100, height: 100, padding: { top: 0, right: 0, bottom: 0, left: 0 } });
    expect(flat.points.map((p) => p.y)).toEqual([100, 100]);
    const one = buildTrendChart([{ bucket: 'a', total: 5, previousTotal: 0 }]);
    expect(Number.isFinite(one.points[0].x)).toBe(true);
    expect(buildTrendChart([]).current).toBe('');
  });

  test('etiquetas del eje: todas si son pocas, cinco si son muchas', () => {
    expect(axisLabels(trend)).toHaveLength(3);
    const long = Array.from({ length: 30 }, (_, i) => ({ bucket: `2026-11-${String(i + 1).padStart(2, '0')}` }));
    expect(axisLabels(long).map((l) => l.index)).toEqual([0, 7, 15, 22, 29]);
    expect(axisLabels([])).toEqual([]);
  });

  test('formato de etiquetas por tipo de punto', () => {
    expect(bucketKind('2026-11-05')).toBe('day');
    expect(bucketKind('2026-11')).toBe('month');
    expect(dayLabel('2026-11-05')).toBe('05/11');
    expect(monthIndex('2026-01')).toBe(0);
  });
});

describe('barras y rankings', () => {
  test('buildWeekdayBars marca el mejor día y da un mínimo visible', () => {
    const bars = buildWeekdayBars([{ day: 0, total: 50, invoices: 1 }, { day: 1, total: 100, invoices: 2 }, { day: 2, total: 0, invoices: 0 }]);
    expect(bars.map((b) => b.height)).toEqual([50, 100, 2]);
    expect(bars.map((b) => b.best)).toEqual([false, true, false]);
    expect(buildWeekdayBars([{ day: 0, total: 0, invoices: 0 }])[0]).toMatchObject({ height: 2, best: false });
    expect(buildWeekdayBars()).toEqual([]);
  });

  test('rankingWidths: la primera fila llena la barra', () => {
    expect(rankingWidths([{ total: 200 }, { total: 50 }, { total: 0 }]).map((r) => r.width)).toEqual([100, 25, 2]);
    expect(rankingWidths([{ total: 0 }])[0].width).toBe(0);
  });
});

describe('salesInsight', () => {
  const cmp = (sales, invoices, averageTicket) => ({ sales: { change: sales }, invoices: { change: invoices }, averageTicket: { change: averageTicket } });
  test('sin comparación no hay frase', () => {
    expect(salesInsight(null)).toBeNull();
    expect(salesInsight(cmp(null, 1, 1))).toBeNull();
  });
  test('baja por menos facturas aunque el ticket suba', () => {
    expect(salesInsight(cmp(-30, -40, 10))).toEqual({ direction: 'down', driver: 'invoices' });
  });
  test('sube por ticket aunque haya menos facturas', () => {
    expect(salesInsight(cmp(20, -5, 30))).toEqual({ direction: 'up', driver: 'ticket' });
  });
  test('ambos factores empujan en el mismo sentido y sin variación', () => {
    expect(salesInsight(cmp(25, 10, 14))).toEqual({ direction: 'up', driver: 'both' });
    expect(salesInsight(cmp(0, 3, -3))).toEqual({ direction: 'flat', driver: null });
  });
});
