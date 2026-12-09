import { describe, expect, test } from 'vitest';
import {
  emptyRule, ruleToForm, validateRuleForm, buildRuleBody, defaultSelection, toggleSelection, selectionTotals, resultCounts, normalizeText, MAX_BATCH
} from './statementRuleRules';

const good = { ...emptyRule(), name: 'ACH', text: 'Comisión ACH', docType: 'TRANSFER', documentCode: 'TRB', accountCode: '6010' };

describe('validateRuleForm', () => {
  test('una regla completa es válida', () => { expect(validateRuleForm(good)).toEqual({}); });
  test.each([
    [{ name: ' ' }, 'name'], [{ text: 'ab' }, 'text'], [{ text: 'x'.repeat(81) }, 'text'], [{ docType: 'CHECK' }, 'docType'], [{ docType: '' }, 'docType'],
    [{ documentCode: '' }, 'documentCode'], [{ accountCode: '' }, 'accountCode'], [{ priority: '0' }, 'priority'], [{ priority: '1.5' }, 'priority'], [{ priority: '10000' }, 'priority'], [{ priority: '' }, 'priority']
  ])('rechaza %j', (over, field) => {
    expect(validateRuleForm({ ...good, ...over })[field]).toBeDefined();
  });
  test('el texto cuenta sin acentos ni espacios sobrantes', () => {
    expect(normalizeText('  Comisión   ACH ')).toBe('comision ach');
    expect(validateRuleForm({ ...good, text: '  a   b ' }).text).toBeUndefined();
    expect(validateRuleForm({ ...good, text: ' ab ' }).text).toBeDefined();
  });
});

describe('cuerpo y formulario', () => {
  test('el cuerpo lleva la prioridad numérica, textos recortados y los centros', () => {
    const body = buildRuleBody({ ...good, name: ' ACH ', partyName: ' Banco ', priority: '50' }, [{ dimensionId: 1, centerId: 2 }]);
    expect(body).toMatchObject({ name: 'ACH', partyName: 'Banco', priority: 50, bankCode: '', costCenters: [{ dimensionId: 1, centerId: 2 }] });
  });
  test('ruleToForm devuelve textos y la prioridad como texto', () => {
    expect(ruleToForm({ id: 3, name: 'A', text: 'abc', bankCode: null, docType: 'DEPOSIT', documentCode: 'DPV', accountCode: '1', priority: 7 })).toMatchObject({ id: 3, bankCode: '', partyName: '', priority: '7' });
  });
});

describe('selección del lote', () => {
  const rows = [
    { lineId: 1, direction: 'D', amount: 0.1, rule: { id: 1 } }, { lineId: 2, direction: 'D', amount: 0.2, rule: { id: 1 } },
    { lineId: 3, direction: 'C', amount: 5, rule: { id: 2 } }, { lineId: 4, direction: 'D', amount: 9, rule: null }
  ];
  test('por defecto solo las filas con regla', () => { expect(defaultSelection(rows)).toEqual([1, 2, 3]); });
  test('una fila sin regla no se puede marcar y las marcadas se desmarcan', () => {
    expect(toggleSelection([1], 4, rows)).toEqual([1]);
    expect(toggleSelection([1], 2, rows)).toEqual([1, 2]);
    expect(toggleSelection([1, 2], 1, rows)).toEqual([2]);
  });
  test('el tope del lote no se pasa', () => {
    const many = Array.from({ length: MAX_BATCH + 5 }, (_, i) => ({ lineId: i + 1, direction: 'D', amount: 1, rule: { id: 1 } }));
    expect(defaultSelection(many)).toHaveLength(MAX_BATCH);
    expect(toggleSelection(defaultSelection(many), MAX_BATCH + 1, many)).toHaveLength(MAX_BATCH);
  });
  test('los totales se suman en centavos (0.1 + 0.2 = 0.30)', () => {
    expect(selectionTotals(rows, [1, 2, 3])).toEqual({ debit: 0.3, credit: 5, count: 3 });
    expect(selectionTotals(rows, [])).toEqual({ debit: 0, credit: 0, count: 0 });
  });
  test('resultCounts cuenta cada grupo', () => {
    expect(resultCounts({ created: [1, 2], failed: [1], skipped: [] })).toEqual({ created: 2, failed: 1, skipped: 0 });
    expect(resultCounts(null)).toEqual({ created: 0, failed: 0, skipped: 0 });
  });
});
