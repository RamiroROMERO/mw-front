import { describe, it, expect } from 'vitest';
import { validateDeferred, validateProvision, buildDeferredPayload, buildProvisionPayload, validatePeriod, lastClosedMonth, isLocked, canCancel, stateLabelId, runVoidKind, EMPTY_DEFERRED, EMPTY_PROVISION } from './deferralRules';

const okDeferred = { ...EMPTY_DEFERRED, name: 'Seguro anual', expenseCta: '6010101', assetCta: '1010201', startDate: '2026-10-01', months: '12', total: '1200.50' };
const okProvision = { ...EMPTY_PROVISION, name: 'Vacaciones', expenseCta: '6010101', liabilityCta: '2010301', validFrom: '2026-01-01', monthlyAmount: '500' };

describe('validateDeferred', () => {
  it('acepta un diferido completo', () => expect(validateDeferred(okDeferred)).toEqual({}));
  it('exige nombre, cuentas distintas, fecha real, meses 1 a 120 y monto con 2 decimales', () => {
    expect(validateDeferred({ ...okDeferred, name: 'ab' }).name).toBeTruthy();
    expect(validateDeferred({ ...okDeferred, assetCta: '6010101' }).assetCta).toBe('page.deferrals.error.sameAccount');
    expect(validateDeferred({ ...okDeferred, expenseCta: '' }).expenseCta).toBeTruthy();
    expect(validateDeferred({ ...okDeferred, startDate: '2026-02-30' }).startDate).toBeTruthy();
    expect(validateDeferred({ ...okDeferred, months: '0' }).months).toBeTruthy();
    expect(validateDeferred({ ...okDeferred, months: '121' }).months).toBeTruthy();
    expect(validateDeferred({ ...okDeferred, months: '1.5' }).months).toBeTruthy();
    expect(validateDeferred({ ...okDeferred, total: '10.123' }).total).toBeTruthy();
    expect(validateDeferred({ ...okDeferred, total: '0' }).total).toBeTruthy();
  });
});

describe('validateProvision', () => {
  it('acepta una provisión completa y la vigencia final es opcional', () => expect(validateProvision(okProvision)).toEqual({}));
  it('rechaza vigencia final anterior a la inicial, cuentas iguales y monto inválido', () => {
    expect(validateProvision({ ...okProvision, validTo: '2025-12-31' }).validTo).toBe('page.deferrals.error.range');
    expect(validateProvision({ ...okProvision, liabilityCta: '6010101' }).liabilityCta).toBeTruthy();
    expect(validateProvision({ ...okProvision, monthlyAmount: '-5' }).monthlyAmount).toBeTruthy();
    expect(validateProvision({ ...okProvision, validTo: '2026/12/31' }).validTo).toBeTruthy();
  });
});

describe('payloads', () => {
  it('con corridas contabilizadas solo viajan nombre y descripción', () => {
    expect(buildDeferredPayload(okDeferred, true)).toEqual({ name: 'Seguro anual', description: '' });
    expect(buildProvisionPayload(okProvision, true)).toEqual({ name: 'Vacaciones', description: '' });
  });
  it('sin bloqueo convierte los números', () => {
    expect(buildDeferredPayload(okDeferred, false)).toMatchObject({ months: 12, total: 1200.5 });
    expect(buildProvisionPayload(okProvision, false)).toMatchObject({ monthlyAmount: 500, validTo: '' });
  });
});

describe('periodo', () => {
  const now = new Date(2026, 11, 16);
  it('el último mes cerrado es el anterior', () => expect(lastClosedMonth(now)).toBe('2026-11'));
  it('rechaza formato inválido y el mes abierto', () => {
    expect(validatePeriod('2026-13', now)).toBeTruthy();
    expect(validatePeriod('2026-12', now)).toBe('page.deferrals.error.periodOpen');
    expect(validatePeriod('2026-11', now)).toBe('');
    expect(validatePeriod('', now)).toBeTruthy();
  });
});

describe('estado', () => {
  it('bloqueo y anulación', () => {
    expect(isLocked({ postedRuns: 2 })).toBe(true);
    expect(isLocked({ postedRuns: 0 })).toBe(false);
    expect(canCancel({ state: 'ANULADO' })).toBe(false);
    expect(canCancel({ state: 'ACTIVO' })).toBe(true);
  });
  it('las dos corridas de una provisión se anulan como PROVISION', () => {
    expect(runVoidKind('PROVISION_ACCRUAL')).toBe('PROVISION');
    expect(runVoidKind('PROVISION_REVERSAL')).toBe('PROVISION');
    expect(runVoidKind('DEFERRED')).toBe('DEFERRED');
  });

  it('traduce el estado de la base (ACTIVO/ANULADO/TERMINADO y PENDING/POSTED/FAILED) y deja pasar uno desconocido', () => {
    expect(stateLabelId('ACTIVO')).toBe('page.deferrals.state.activo');
    expect(stateLabelId('anulado')).toBe('page.deferrals.state.anulado');
    expect(stateLabelId('POSTED')).toBe('page.deferrals.state.posted');
    expect(stateLabelId('OTRO')).toBe('');
    expect(stateLabelId(undefined)).toBe('');
  });
});
