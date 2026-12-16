import { describe, expect, it } from 'vitest';
import { validateRecon, buildPayload, liveSummary, canPrepare, canApprove, canReopen, filterBalanceAccounts, todayText } from './reconRules';

const base = { accountCode: '1010101001', cutoffDate: '2026-11-30', supportBalance: '100.50', supportSource: 'Estado de cuenta', notes: '', items: [] };
const now = new Date(2026, 11, 16);

describe('conciliación de cuentas de balance', () => {
  it('acepta un encabezado válido', () => { expect(validateRecon(base, now)).toEqual({}); });
  it('rechaza cuenta, fecha futura, saldo y fuente inválidos', () => {
    const errors = validateRecon({ ...base, accountCode: '', cutoffDate: '2027-01-01', supportBalance: 'abc', supportSource: 'a' }, now);
    expect(Object.keys(errors).sort()).toEqual(['accountCode', 'cutoffDate', 'supportBalance', 'supportSource']);
  });
  it('rechaza partidas con fecha posterior al corte, monto 0 o descripción corta', () => {
    const ok = { itemDate: '2026-11-10', reference: 'CH-1', description: 'Cheque', amount: '50' };
    expect(validateRecon({ ...base, items: [ok] }, now)).toEqual({});
    [{ ...ok, itemDate: '2026-12-01' }, { ...ok, amount: '0' }, { ...ok, description: 'x' }, { ...ok, amount: '1.234' }].forEach((it) => expect(validateRecon({ ...base, items: [it] }, now).items).toBeTruthy());
  });
  it('arma el cuerpo con date y textos recortados', () => {
    const body = buildPayload({ ...base, supportSource: ' Banco ', items: [{ itemDate: '2026-11-10', reference: '', description: ' Cheque ', amount: '50' }] });
    expect(body.supportSource).toBe('Banco');
    expect(body.items[0]).toEqual({ date: '2026-11-10', reference: '', description: 'Cheque', amount: '50' });
  });
  it('calcula la diferencia en centavos sin ruido de coma flotante', () => {
    const s = liveSummary(1000.3, { supportBalance: '900.1', items: [{ amount: '0.1' }, { amount: '100.1' }] });
    expect(s).toEqual({ difference: 100.2, explained: 100.2, unexplained: 0, balanced: true });
  });
  it('reglas de estado: preparar solo abierta y cuadrada; aprobar otro usuario; reabrir', () => {
    expect(canPrepare({ state: 'OPEN', balanced: true })).toBe(true);
    expect(canPrepare({ state: 'OPEN', balanced: false })).toBe(false);
    expect(canApprove({ state: 'PREPARED', preparerId: 1 }, 1)).toBe(false);
    expect(canApprove({ state: 'PREPARED', preparerId: 1 }, 2)).toBe(true);
    expect(canReopen({ state: 'APPROVED' })).toBe(true);
    expect(canReopen({ state: 'OPEN' })).toBe(false);
  });
  it('solo cuentas de balance', () => { expect(filterBalanceAccounts([{ tipocta: 'Activo' }, { tipocta: 'Gastos' }, { tipocta: 'Capital' }])).toHaveLength(2); });
  it('todayText usa fecha local', () => { expect(todayText(now)).toBe('2026-12-16'); });
});
