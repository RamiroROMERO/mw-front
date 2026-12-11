import { describe, it, expect } from 'vitest';
import { isPostedDeposit, needsEditPostedConfirmation, resolveSaveAction, validateAdvanceValue } from './variousDepositRules';

describe('isPostedDeposit', () => {
  it.each([
    [{ pdaNumber: 100028207 }, true],
    [{ pdaNumber: '100028207' }, true],
    [{ pdaNumber: 1 }, true],
    [{ pdaNumber: 0 }, false],
    [{ pdaNumber: '0' }, false],
    [{ pdaNumber: '' }, false],
    [{ pdaNumber: null }, false],
    [{ pdaNumber: undefined }, false],
    [{ pdaNumber: -5 }, false],
    [{ pdaNumber: 'abc' }, false],
    [{}, false],
    [null, false],
    [undefined, false]
  ])('%j → %p', (header, expected) => {
    expect(isPostedDeposit(header)).toBe(expected);
  });

  it('el nombre viejo numberPDA del formulario no cuenta: el back devuelve pdaNumber', () => {
    expect(isPostedDeposit({ numberPDA: 100028207 })).toBe(false);
  });
});

describe('needsEditPostedConfirmation', () => {
  it('un depósito guardado y contabilizado pide confirmación', () => {
    expect(needsEditPostedConfirmation({ id: 597, pdaNumber: 100028207 })).toBe(true);
  });

  it('un depósito guardado sin contabilizar no la pide', () => {
    expect(needsEditPostedConfirmation({ id: 597, pdaNumber: 0 })).toBe(false);
  });

  it('un depósito nuevo (id 0) no la pide aunque traiga partida', () => {
    expect(needsEditPostedConfirmation({ id: 0, pdaNumber: 100028207 })).toBe(false);
  });

  it('sin datos no la pide', () => {
    expect(needsEditPostedConfirmation(null)).toBe(false);
    expect(needsEditPostedConfirmation({})).toBe(false);
  });
});

describe('resolveSaveAction', () => {
  const posted = { id: 597, pdaNumber: 100028207 };
  const unposted = { id: 597, pdaNumber: 0 };

  it('contabilizado y con permiso: confirmar', () => {
    expect(resolveSaveAction(posted, true)).toBe('confirm');
  });

  it('contabilizado y sin permiso: avisar sin llamar al back', () => {
    expect(resolveSaveAction(posted, false)).toBe('forbidden');
    expect(resolveSaveAction(posted, undefined)).toBe('forbidden');
  });

  it('sin contabilizar guarda directo, con o sin permiso', () => {
    expect(resolveSaveAction(unposted, false)).toBe('save');
    expect(resolveSaveAction(unposted, true)).toBe('save');
  });

  it('un depósito nuevo guarda directo aunque no tenga permiso', () => {
    expect(resolveSaveAction({ id: 0, pdaNumber: 0 }, false)).toBe('save');
    expect(resolveSaveAction({ id: 0, pdaNumber: 100028207 }, false)).toBe('save');
  });
});

describe('validateAdvanceValue (valor a aplicar del anticipo)', () => {
  const base = { advanceId: 5, value: 1000, advanceValue: 400, advanceBalance: 600 };
  it('sin anticipo elegido no valida nada', () => {
    expect(validateAdvanceValue({ advanceId: 0, advanceValue: 0, value: 0 })).toBe('');
    expect(validateAdvanceValue()).toBe('');
  });
  it('un valor dentro del depósito y del saldo es válido, también en el límite exacto', () => {
    expect(validateAdvanceValue(base)).toBe('');
    expect(validateAdvanceValue({ ...base, advanceValue: 600 })).toBe('');
    expect(validateAdvanceValue({ ...base, advanceValue: 1000, advanceBalance: 1000 })).toBe('');
  });
  it('rechaza 0, negativo o vacío', () => {
    ['0', 0, '', '-5', 'abc'].forEach((v) => expect(validateAdvanceValue({ ...base, advanceValue: v })).toBe('page.variousDeposits.error.advanceValue'));
  });
  it('rechaza un valor mayor que el del depósito', () => {
    expect(validateAdvanceValue({ ...base, value: 300, advanceBalance: 600, advanceValue: 400 })).toBe('page.variousDeposits.error.advanceExceedsDeposit');
  });
  it('rechaza un valor mayor que el saldo conocido, y si no se conoce el saldo lo decide el back', () => {
    expect(validateAdvanceValue({ ...base, advanceValue: 600.01 })).toBe('page.variousDeposits.error.advanceExceedsBalance');
    expect(validateAdvanceValue({ ...base, advanceValue: 900, advanceBalance: 0 })).toBe('');
  });
  it('compara en centavos (sin ruido de coma flotante)', () => {
    expect(validateAdvanceValue({ advanceId: 1, value: 0.3, advanceValue: 0.1 + 0.2, advanceBalance: 0.3 })).toBe('');
  });
});
