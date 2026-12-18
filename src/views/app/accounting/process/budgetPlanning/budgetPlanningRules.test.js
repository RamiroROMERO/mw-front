import { describe, it, expect } from 'vitest';
import { validateVersion, validateLines, lineTotal, linesTotal, emptyLine, buildCreatePayload, buildLinesPayload, canMakeOfficial, canReopen, filterResultAccounts, stateColor, comparisonExportRequest } from './budgetPlanningRules';

describe('budgetPlanningRules', () => {
  it('valida la versión', () => {
    expect(validateVersion({ year: 2027, name: 'Base', kind: 'ORIGINAL' })).toEqual({});
    expect(Object.keys(validateVersion({ year: 1999, name: 'ab', kind: 'X', adjustPercent: 'a' })).sort()).toEqual(['adjustPercent', 'kind', 'name', 'year']);
  });
  it('suma líneas en centavos', () => {
    const l = { ...emptyLine(), accountCode: '1', month1: '0.1', month2: '0.2' };
    expect(lineTotal(l)).toBe(0.3);
    expect(linesTotal([l, { ...emptyLine(), month3: '10' }])).toBe(10.3);
  });
  it('valida líneas', () => {
    expect(validateLines([])).toBe('page.budgetPlanning.error.noLines');
    expect(validateLines([{ ...emptyLine() }])).toBe('page.budgetPlanning.error.line');
    expect(validateLines([{ ...emptyLine(), accountCode: 'a' }, { ...emptyLine(), accountCode: 'a' }])).toBe('page.budgetPlanning.error.duplicated');
    expect(validateLines([{ ...emptyLine(), accountCode: 'a', month1: '1.234' }])).toBe('page.budgetPlanning.error.amount');
    expect(validateLines([{ ...emptyLine(), accountCode: 'a', month1: '5' }])).toBeNull();
  });
  it('arma cuerpos', () => {
    expect(buildCreatePayload({ year: '2027', name: ' X ', kind: 'ORIGINAL', notes: '', baseVersionId: 3, adjustPercent: '5', fromActualYear: false })).toEqual({ year: 2027, name: 'X', kind: 'ORIGINAL', notes: '', baseVersionId: 3, adjustPercent: 5 });
    const body = buildLinesPayload([{ ...emptyLine(), accountCode: 'a', month1: '10' }]);
    expect(body.lines[0].month1).toBe(10);
    expect(body.lines[0].month2).toBe(0);
  });
  it('estados y cuentas', () => {
    expect(canMakeOfficial({ state: 'APPROVED', isOfficial: false })).toBe(true);
    expect(canReopen({ state: 'APPROVED', isOfficial: true })).toBe(false);
    expect(stateColor('SUPERSEDED')).toBe('dark');
    expect(filterResultAccounts([{ tipocta: 'Gastos', opera: 1 }, { tipocta: 'Activo', opera: 1 }, { tipocta: 'Gastos', opera: 0 }])).toHaveLength(1);
  });
  it('arma la petición del PDF y del Excel de la comparación con los mismos filtros', () => {
    expect(comparisonExportRequest('pdf', 2031, 7, 6)).toEqual({ url: expect.stringMatching(/comparison\/pdf$/), params: { year: 2031, versionId: 7, month: 6 } });
    expect(comparisonExportRequest('xlsx', 2031, 7, 6).url).toMatch(/comparison\/xlsx$/);
  });
});
