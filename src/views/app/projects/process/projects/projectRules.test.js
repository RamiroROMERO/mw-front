import { describe, expect, test } from 'vitest';
import {
  PHASES, KINDS, validateProject, buildProjectPayload, mapProjectToForm, phaseActions, ACTION_PHASE, validateCloseDate, isProjectEditable, isCalendarDate,
  localToday, userOptions, accountOptions, kindOptions, NO_DATE, formatCompanyDate, taxOptions, TAX_PERCENTS } from './projectRules';

const valid = { name: 'Reparación de Oficina Gerencia', description: 'x', kind: 1, costCtaCode: '5010102025', responsibleId: 7, startDate: '2026-12-01', budgetAmount: '15000' };

describe('validateProject (mismas reglas del back)', () => {
  test('un formulario válido no tiene errores', () => {
    expect(validateProject(valid)).toEqual({});
  });
  test('nombre, cuenta, responsable e inicio son obligatorios y dan su clave de traducción', () => {
    const e = validateProject({ ...valid, name: '', costCtaCode: '', responsibleId: 0, startDate: '' });
    expect(e).toEqual({
      name: 'page.accProjects.error.name.required',
      costCtaCode: 'page.accProjects.error.costCtaCode.required',
      responsibleId: 'page.accProjects.error.responsibleId.required',
      startDate: 'page.accProjects.error.startDate.required'
    });
  });
  test('nombre de 5 a 100 caracteres (sin contar espacios de los extremos)', () => {
    expect(validateProject({ ...valid, name: '  abcd  ' }).name).toBe('page.accProjects.error.name.min');
    expect(validateProject({ ...valid, name: '  abcde  ' }).name).toBeUndefined();
    expect(validateProject({ ...valid, name: 'a'.repeat(100) }).name).toBeUndefined();
    expect(validateProject({ ...valid, name: 'a'.repeat(101) }).name).toBe('page.accProjects.error.name.max');
  });
  test('fecha de inicio real, tipo 1 o 2 y presupuesto no negativo y dentro del tope', () => {
    expect(validateProject({ ...valid, startDate: '2026-02-30' }).startDate).toBe('page.accProjects.error.startDate.invalid');
    expect(validateProject({ ...valid, kind: 3 }).kind).toBe('page.accProjects.error.kind.invalid');
    expect(validateProject({ ...valid, budgetAmount: '-1' }).budgetAmount).toBe('page.accProjects.error.budgetAmount.invalid');
    expect(validateProject({ ...valid, budgetAmount: 'abc' }).budgetAmount).toBe('page.accProjects.error.budgetAmount.invalid');
    expect(validateProject({ ...valid, budgetAmount: '1e15' }).budgetAmount).toBe('page.accProjects.error.budgetAmount.invalid');
    expect(validateProject({ ...valid, budgetAmount: '' }).budgetAmount).toBeUndefined();
    expect(validateProject({ ...valid, budgetAmount: '0' }).budgetAmount).toBeUndefined();
  });
  test('descripción de hasta 4000 caracteres', () => {
    expect(validateProject({ ...valid, description: 'a'.repeat(4001) }).description).toBe('page.accProjects.error.description.max');
  });
});

describe('payload y mapeo', () => {
  test('buildProjectPayload normaliza y solo manda lo editable (nunca estado, cierre ni total)', () => {
    const payload = buildProjectPayload({ ...valid, name: '  Reparación   de Oficina  ', responsibleId: '7', kind: '1', budgetAmount: '', phase: 'CERRADO', closeDate: '2026-01-01', total: 9, id: 4 });
    expect(payload).toEqual({ name: 'Reparación de Oficina', description: 'x', kind: 1, costCtaCode: '5010102025', responsibleId: 7, startDate: '2026-12-01', budgetAmount: 0, budgetAlertPercent: 80, budgetControl: false, warrantyMonths: 0 });
    ['phase', 'closeDate', 'total', 'id'].forEach((key) => expect(payload).not.toHaveProperty(key));
  });
  test('mapProjectToForm convierte la fila del back y oculta la fecha de "sin cierre"', () => {
    const form = mapProjectToForm({ id: 3, name: 'P', kind: 2, costCtaCode: '5', responsibleId: 7, startDate: '2026-12-01T06:00:00.000Z', budgetAmount: '1500.50', phase: 'EJECUCION', closeDate: `${NO_DATE}T00:00:00.000Z`, total: '20.5' });
    expect(form).toMatchObject({ id: 3, kind: 2, startDate: '2026-12-01', budgetAmount: '1500.5', phase: 'EJECUCION', closeDate: '', total: 20.5 });
    expect(mapProjectToForm({ closeDate: '2026-12-05' }).closeDate).toBe('2026-12-05');
    expect(mapProjectToForm({}).phase).toBe(PHASES.OPEN);
    expect(mapProjectToForm({ budgetAlertPercent: 70, budgetControl: 1 })).toMatchObject({ budgetAlertPercent: '70', budgetControl: true });
    expect(mapProjectToForm({})).toMatchObject({ budgetAlertPercent: '80', budgetControl: false });
    expect(buildProjectPayload({ ...valid, budgetAlertPercent: '', budgetControl: true })).toMatchObject({ budgetAlertPercent: 80, budgetControl: true });
    expect(validateProject({ ...valid, budgetAlertPercent: '150' }).budgetAlertPercent).toMatch(/invalid/);
  });
});

describe('estados y acciones', () => {
  test('acciones por estado (mismas transiciones del back); sin guardar no hay ninguna', () => {
    expect(phaseActions(PHASES.OPEN)).toEqual(['start', 'suspend', 'close']);
    expect(phaseActions(PHASES.IN_PROGRESS)).toEqual(['suspend', 'close']);
    expect(phaseActions(PHASES.SUSPENDED)).toEqual(['resume', 'close']);
    expect(phaseActions(PHASES.CLOSED)).toEqual([]);
    expect(phaseActions(PHASES.VOIDED, { canReopen: true })).toEqual([]);
    expect(phaseActions(PHASES.OPEN, { saved: false })).toEqual([]);
  });
  test('reabrir solo aparece en un proyecto Cerrado y con el privilegio', () => {
    expect(phaseActions(PHASES.CLOSED, { canReopen: true })).toEqual(['reopen']);
    expect(phaseActions(PHASES.OPEN, { canReopen: true })).not.toContain('reopen');
  });
  test('cada acción tiene su estado destino', () => {
    expect(ACTION_PHASE).toEqual({ start: 'EJECUCION', suspend: 'SUSPENDIDO', resume: 'EJECUCION', close: 'CERRADO' });
  });
  test('un Cerrado o Anulado no es editable; uno nuevo o Suspendido sí', () => {
    expect(isProjectEditable('')).toBe(true);
    expect(isProjectEditable(PHASES.SUSPENDED)).toBe(true);
    expect(isProjectEditable(PHASES.CLOSED)).toBe(false);
    expect(isProjectEditable(PHASES.VOIDED)).toBe(false);
  });
});

describe('fecha de cierre', () => {
  test('real, no futura y no anterior al inicio', () => {
    const today = '2026-12-07';
    expect(validateCloseDate({ closeDate: '', startDate: '2026-12-01' }, today)).toBe('page.accProjects.error.closeDate.invalid');
    expect(validateCloseDate({ closeDate: '2026-02-30', startDate: '2026-01-01' }, today)).toBe('page.accProjects.error.closeDate.invalid');
    expect(validateCloseDate({ closeDate: '2026-12-08', startDate: '2026-12-01' }, today)).toBe('page.accProjects.error.closeDate.future');
    expect(validateCloseDate({ closeDate: '2026-11-30', startDate: '2026-12-01' }, today)).toBe('page.accProjects.error.closeDate.beforeStart');
    expect(validateCloseDate({ closeDate: '2026-12-07', startDate: '2026-12-01' }, today)).toBeNull();
    expect(validateCloseDate({ closeDate: '2026-12-01', startDate: '2026-12-01' }, today)).toBeNull();
  });
  test('isCalendarDate y localToday', () => {
    expect(isCalendarDate('2028-02-29')).toBe(true);
    expect(isCalendarDate('2026-02-29')).toBe(false);
    expect(localToday(new Date(2026, 11, 7, 23, 59))).toBe('2026-12-07');
  });
});

describe('opciones de los combos', () => {
  test('usuarios y cuentas (solo de movimiento)', () => {
    expect(userOptions([{ id: '7', name: 'Ana' }, { id: 9, name: 'Luis' }])).toEqual([{ value: 7, label: 'Ana' }, { value: 9, label: 'Luis' }]);
    expect(userOptions(undefined)).toEqual([]);
    expect(accountOptions([{ cta: '501', nombre: 'Gasto', opera: 1 }, { cta: '5', nombre: 'Grupo', opera: 0 }])).toEqual([{ value: '501', label: '501 - Gasto' }]);
  });
  test('tipos de proyecto con su traducción', () => {
    expect(kindOptions((k) => k)).toEqual([{ id: KINDS.INTERNAL, name: 'page.accProjects.kind.internal' }, { id: KINDS.EXTERNAL, name: 'page.accProjects.kind.external' }]);
  });
});

describe('contrato del proyecto externo (parte E)', () => {
  const contract = { customerId: 4, contractAmount: '1000', advanceAmount: '200', retentionPercent: '5', taxPercent: '15', incomeCtaCode: '4010', advanceCtaCode: '2010', retentionCtaCode: '1020' };
  test('un proyecto externo exige cliente, monto, ISV/retención válidos y las cuentas pedidas', () => {
    const ext = { ...valid, kind: 2 };
    expect(validateProject({ ...ext, ...contract })).toEqual({});
    expect(Object.keys(validateProject(ext))).toEqual(expect.arrayContaining(['customerId', 'contractAmount', 'incomeCtaCode']));
    expect(validateProject({ ...ext, ...contract, advanceAmount: '2000' }).advanceAmount).toBeTruthy();
    expect(validateProject({ ...ext, ...contract, retentionPercent: '101' }).retentionPercent).toBeTruthy();
    expect(validateProject({ ...ext, ...contract, advanceCtaCode: '' }).advanceCtaCode).toBeTruthy();
  });
  test('sin anticipo ni retención no se piden sus cuentas; uno interno no valida contrato', () => {
    expect(validateProject({ ...valid, kind: 2, ...contract, advanceAmount: '', retentionPercent: '', advanceCtaCode: '', retentionCtaCode: '' })).toEqual({});
    expect(validateProject({ ...valid, kind: 1 })).toEqual({});
  });
  test('el payload externo manda el contrato; sin anticipo o retención sus cuentas van en blanco', () => {
    expect(buildProjectPayload({ ...valid, kind: 2, ...contract })).toMatchObject({ kind: 2, customerId: 4, contractAmount: 1000, advanceAmount: 200, retentionPercent: 5, taxPercent: 15, incomeCtaCode: '4010', advanceCtaCode: '2010', retentionCtaCode: '1020' });
    expect(buildProjectPayload({ ...valid, kind: 2, ...contract, advanceAmount: '', retentionPercent: '' })).toMatchObject({ advanceAmount: 0, advanceCtaCode: '', retentionPercent: 0, retentionCtaCode: '' });
    expect(buildProjectPayload({ ...valid, kind: 1, ...contract })).not.toHaveProperty('contractAmount');
  });
  test('mapProjectToForm trae el contrato y si ya tiene estimaciones', () => {
    expect(mapProjectToForm({ kind: 2, customerId: 4, contractAmount: '1000.00', advanceAmount: '0.00', hasEstimates: 1 })).toMatchObject({ customerId: 4, contractAmount: '1000', advanceAmount: '', hasEstimates: true });
  });
});

describe('cuentas de WIP (SPEC v2-182-sr)', () => {
  const contract = { customerId: 4, contractAmount: '1000', incomeCtaCode: '4010' };
  test('se envían trimeadas con el contrato externo y no estorban si faltan', () => {
    expect(buildProjectPayload({ ...valid, kind: 2, ...contract, wipAssetCtaCode: ' 1301 ', wipLiabilityCtaCode: '2301' })).toMatchObject({ wipAssetCtaCode: '1301', wipLiabilityCtaCode: '2301' });
    expect(buildProjectPayload({ ...valid, kind: 2, ...contract })).toMatchObject({ wipAssetCtaCode: '', wipLiabilityCtaCode: '' });
    expect(buildProjectPayload({ ...valid, kind: 1, wipAssetCtaCode: '1301' })).not.toHaveProperty('wipAssetCtaCode');
    expect(Object.keys(validateProject({ ...valid, kind: 2, ...contract }))).not.toContain('wipAssetCtaCode');
  });
  test('se cargan del proyecto guardado', () => {
    expect(mapProjectToForm({ id: 5, wipAssetCtaCode: '1301', wipLiabilityCtaCode: '2301' })).toMatchObject({ wipAssetCtaCode: '1301', wipLiabilityCtaCode: '2301' });
    expect(mapProjectToForm({ id: 5 })).toMatchObject({ wipAssetCtaCode: '', wipLiabilityCtaCode: '' });
  });
});

// Fecha de la tabla de búsqueda con el formato de la empresa.
describe('formatCompanyDate', () => {
  test('cada código de form_date da su formato y vacío cae en DMY', () => {
    expect(formatCompanyDate('2026-12-08', 'DMY')).toBe('08/12/2026');
    expect(formatCompanyDate('2026-12-08', 'AMERICAN')).toBe('12/08/2026');
    expect(formatCompanyDate('2026-12-08', 'YMD')).toBe('2026/12/08');
    expect(formatCompanyDate('2026-12-08', 'GERMAN')).toBe('08.12.2026');
    expect(formatCompanyDate('2026-12-08', '')).toBe('08/12/2026');
    expect(formatCompanyDate('2026-12-08', 'raro')).toBe('08/12/2026');
    expect(formatCompanyDate('2026-12-08', ' german ')).toBe('08.12.2026');
  });
  test('lee el texto sin cambiar de día (con hora o zona) y no inventa fechas', () => {
    expect(formatCompanyDate('2026-01-01T00:00:00.000Z', 'DMY')).toBe('01/01/2026');
    expect(formatCompanyDate('2026-12-31', 'AMERICAN')).toBe('12/31/2026');
    expect(formatCompanyDate('1900-01-01', 'DMY')).toBe('');
    expect(formatCompanyDate('', 'DMY')).toBe('');
    expect(formatCompanyDate(null, 'DMY')).toBe('');
    expect(formatCompanyDate('texto', 'DMY')).toBe('texto');
  });
});

// ISV como lista cerrada (0, 15 y 18).
describe('taxOptions', () => {
  test('ofrece 0, 15 y 18 con su texto en porcentaje', () => {
    expect(taxOptions('')).toEqual([{ id: 0, name: '0 %' }, { id: 15, name: '15 %' }, { id: 18, name: '18 %' }]);
    expect(taxOptions(15)).toHaveLength(3);
    expect(taxOptions('18')).toHaveLength(3);
    expect(TAX_PERCENTS).toEqual([0, 15, 18]);
  });
  test('un porcentaje anterior distinto se conserva como una opción más (no se pierde al abrir el proyecto)', () => {
    expect(taxOptions(12)).toEqual([{ id: 0, name: '0 %' }, { id: 15, name: '15 %' }, { id: 18, name: '18 %' }, { id: 12, name: '12 %' }]);
    expect(taxOptions('7.5')[3]).toEqual({ id: 7.5, name: '7.5 %' });
    expect(taxOptions('abc')).toHaveLength(3);
    expect(taxOptions(null)).toHaveLength(3);
  });
});
