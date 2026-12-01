import { describe, expect, test } from 'vitest';
import { detailColumnCount, sumDetailTotals } from './detailTotals';

describe('sumDetailTotals', () => {
  test('suma el total de las líneas', () => {
    expect(sumDetailTotals([{ total: 20 }, { total: '31.5' }, { total: 5 }])).toBe(56.5);
  });

  test('sin ruido de coma flotante (0.1 + 0.2 = 0.3)', () => {
    expect(sumDetailTotals([{ total: 0.1 }, { total: 0.2 }])).toBe(0.3);
  });

  test('tabla vacía, nula o con líneas sin total suma 0', () => {
    expect(sumDetailTotals([])).toBe(0);
    expect(sumDetailTotals()).toBe(0);
    expect(sumDetailTotals(null)).toBe(0);
    expect(sumDetailTotals([{ total: 'abc' }, {}, null, { total: undefined }])).toBe(0);
  });

  test('redondea cada línea a centavos (5 decimales del detalle)', () => {
    expect(sumDetailTotals([{ total: 10.12345 }, { total: 0.00499 }])).toBe(10.12);
  });
});

describe('detailColumnCount', () => {
  test.each([
    [{}, 6], [{ disabled: true }, 5], [{ showLot: true }, 7], [{ showEmployee: true, showLot: true }, 8], [{ showEmployee: true, showLot: true, disabled: true }, 7]
  ])('%j = %s', (options, expected) => expect(detailColumnCount(options)).toBe(expected));
});
