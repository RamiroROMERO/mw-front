import { describe, expect, it, test } from 'vitest';
import { validateLoan, buildLoanPayload, EMPTY_LOAN, validatePeriod, lastClosedMonth, isLocked, canDisburse, canCancel, normalizeReport, reportRequest, stateLabelId } from './loanRules';

const valid = { ...EMPTY_LOAN, name: 'Banco BAC', lender: 'BAC', principal: '12000', annualRate: '12', termMonths: '12', method: 'LEVEL', disbursementDate: '2026-10-01', firstDueDate: '2026-11-01', bankCta: '1', shortCta: '2', longCta: '3', interestCta: '4' };

describe('loanRules', () => {
  test('un préstamo completo es válido', () => expect(validateLoan(valid)).toEqual({}));
  test('rechaza tasa, plazo, monto y método', () => {
    const e = validateLoan({ ...valid, annualRate: '101', termMonths: '0', principal: '0', method: 'X' });
    expect(Object.keys(e).sort()).toEqual(['annualRate', 'method', 'principal', 'termMonths']);
  });
  test('la primera cuota debe ser posterior al desembolso', () => expect(validateLoan({ ...valid, firstDueDate: '2026-10-01' }).firstDueDate).toBe('page.loans.error.firstDue'));
  test('las cuatro cuentas deben ser distintas', () => expect(validateLoan({ ...valid, longCta: '2' }).shortCta).toBe('page.loans.error.sameAccount'));
  test('fecha inexistente', () => expect(validateLoan({ ...valid, disbursementDate: '2026-02-30' }).disbursementDate).toBe('page.loans.error.date'));
  test('payload en números', () => expect(buildLoanPayload(valid)).toMatchObject({ principal: 12000, annualRate: 12, termMonths: 12 }));
  test('mes de proceso', () => {
    const now = new Date(2026, 11, 16);
    expect(lastClosedMonth(now)).toBe('2026-11');
    expect(validatePeriod('2026-11', now)).toBe('');
    expect(validatePeriod('2026-12', now)).toBe('page.loans.error.periodOpen');
    expect(validatePeriod('2026-13', now)).toBe('page.loans.error.period');
  });
  test('estados', () => {
    expect(isLocked({ postedInstallments: 1 })).toBe(true);
    expect(canDisburse({ state: 'ACTIVO', disbursed: 0 })).toBe(true);
    expect(canDisburse({ state: 'ACTIVO', disbursed: 1 })).toBe(false);
    expect(canCancel({ state: 'ANULADO' })).toBe(false);
  });
  test('reporte', () => {
    expect(normalizeReport({ data: { loans: [{ id: 1 }] } })).toHaveLength(1);
    expect(reportRequest('2026-11', 'xlsx').fileName).toBe('Prestamos.xlsx');
  });
});

describe('stateLabelId', () => {
  it('traduce el estado de la base y deja pasar uno desconocido', () => {
    expect(stateLabelId('ACTIVO')).toBe('page.loans.state.activo');
    expect(stateLabelId('ANULADO')).toBe('page.loans.state.anulado');
    expect(stateLabelId('PENDING')).toBe('page.loans.state.pending');
    expect(stateLabelId('PAGADO')).toBe('page.loans.state.pagado');
    expect(stateLabelId('OTRO')).toBe('');
    expect(stateLabelId(null)).toBe('');
  });
});
