import { describe, it, expect } from 'vitest';

const { buildPrintRequest, canPrint } = await import('./printDocument');

describe('buildPrintRequest', () => {
  it('arma la URL con el id y el sufijo por defecto', () => {
    expect(buildPrintRequest({ path: 'banks/process/transfers', id: 7 })).toEqual({ url: 'banks/process/transfers/7/print', params: undefined });
  });

  it('acepta un sufijo distinto (comprobante y cheque físico)', () => {
    expect(buildPrintRequest({ path: 'banks/process/checks', id: 7, suffix: 'print/voucher' }).url).toBe('banks/process/checks/7/print/voucher');
  });

  it('manda solo los parámetros con valor', () => {
    const { params } = buildPrintRequest({ path: 'x', id: 1, query: { mode: 'regular', city: '  ', other: null, n: 0 } });
    expect(params).toEqual({ mode: 'regular', n: 0 });
  });

  it('sin parámetros con valor no manda query', () => {
    expect(buildPrintRequest({ path: 'x', id: 1, query: { city: '' } }).params).toBeUndefined();
  });
});

describe('canPrint', () => {
  it.each([[1, true], ['12', true], [0, false], ['0', false], [-1, false], [null, false], [undefined, false], ['abc', false]])('%p → %p', (id, expected) => {
    expect(canPrint(id)).toBe(expected);
  });
});
