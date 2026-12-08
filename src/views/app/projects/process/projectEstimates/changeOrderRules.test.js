import { describe, expect, test } from 'vitest';
import {
  changesPath, changedItems, editsFromItems, newRowsFromLines, changeDelta, validateChange, buildChangePayload, normalizeChanges, canAddChange, canApproveChange, canRemoveChange, canEditChange,
  filledBudgetRows, budgetRowsFromLines, budgetCurrentOf, budgetResultOf, budgetDeltaTotal, validateBudgetRows, changePrintOptions
} from './changeOrderRules';

const items = [
  { id: 1, number: 1, description: 'Excavación', unit: 'm3', quantity: 100, unitPrice: 50, amount: 5000 },
  { id: 2, number: 2, description: 'Relleno', unit: 'm3', quantity: 50, unitPrice: 100, amount: 5000 }
];
const form = { date: '2026-12-01', description: ' Más obra ' };
const ctx = { today: '2026-12-08', startDate: '2026-01-01' };

describe('renglones que cambian', () => {
  test('parte de lo actual y solo cuenta lo que difiere', () => {
    const edits = editsFromItems(items);
    expect(edits[1]).toEqual({ quantity: '100', unitPrice: '50' });
    expect(changedItems(items, edits)).toEqual([]);
    edits[1] = { quantity: '120', unitPrice: '50' };
    expect(changedItems(items, edits).map((i) => i.id)).toEqual([1]);
  });
  test('toma lo de la orden en borrador que se edita', () => {
    const edits = editsFromItems(items, [{ itemId: 2, isNew: false, quantity: 60, unitPrice: 100 }, { itemId: 0, isNew: true, description: 'N', unit: 'u', quantity: 1, unitPrice: 5 }]);
    expect(edits[2]).toEqual({ quantity: '60', unitPrice: '100' });
    expect(newRowsFromLines([{ isNew: true, description: 'N', unit: 'u', quantity: 1, unitPrice: 5 }, { isNew: false }])).toEqual([{ description: 'N', unit: 'u', quantity: '1', unitPrice: '5' }]);
  });
});

describe('cuánto suma al contrato', () => {
  test('con renglones: cambios y nuevos en centavos (10.5 x 33.33 = 349.97)', () => {
    const edits = { ...editsFromItems(items), 2: { quantity: '50', unitPrice: '90.5' } };
    expect(changeDelta({ items, edits, newRows: [{ description: 'Cerca', unit: 'ml', quantity: '10.5', unitPrice: '33.33' }] })).toBe(-125.03);
  });
  test('sin renglones es el monto capturado', () => {
    expect(changeDelta({ form: { amountDelta: '-250.5' }, items: [] })).toBe(-250.5);
    expect(changeDelta({ form: { amountDelta: '' }, items: [] })).toBe(0);
  });
});

describe('validateChange', () => {
  const edits = () => editsFromItems(items);
  test('fecha y motivo', () => {
    expect(validateChange({ form: { date: '2026-12-09', description: 'a' }, items, edits: { ...edits(), 1: { quantity: '101', unitPrice: '50' } } }, ctx).date).toMatch(/date/);
    expect(validateChange({ form: { date: '2025-12-01', description: 'a' }, items, edits: edits() }, ctx).date).toMatch(/date/);
    expect(validateChange({ form: { date: '2026-12-01', description: '' }, items, edits: edits() }, ctx).description).toMatch(/description/);
  });
  test('con renglones exige al menos un cambio y valida cantidad y precio', () => {
    expect(validateChange({ form, items, edits: edits() }, ctx).lines).toMatch(/noChanges/);
    const bad = validateChange({ form, items, edits: { ...edits(), 1: { quantity: '0', unitPrice: '50.001' } } }, ctx);
    expect(bad.rows[1]).toEqual({ quantity: expect.stringMatching(/quantity/), price: expect.stringMatching(/price/) });
    expect(validateChange({ form, items, edits: { ...edits(), 1: { quantity: '120', unitPrice: '50' } } }, ctx)).toEqual({});
  });
  test('un renglón nuevo a medias se marca; vacío se ignora', () => {
    const e = { ...edits(), 1: { quantity: '120', unitPrice: '50' } };
    expect(validateChange({ form, items, edits: e, newRows: [{ description: 'Cerca', unit: '', quantity: '1', unitPrice: '10' }] }, ctx).newRows[0].unit).toMatch(/itemUnit/);
    expect(validateChange({ form, items, edits: e, newRows: [{ description: '', unit: '', quantity: '', unitPrice: '' }] }, ctx)).toEqual({});
  });
  test('sin renglones el monto no puede ser 0 ni tener más de 2 decimales', () => {
    expect(validateChange({ form: { ...form, amountDelta: '0' }, items: [] }, ctx).amountDelta).toMatch(/amount/);
    expect(validateChange({ form: { ...form, amountDelta: '1.005' }, items: [] }, ctx).amountDelta).toMatch(/amount/);
    expect(validateChange({ form: { ...form, amountDelta: '-100.5' }, items: [] }, ctx)).toEqual({});
  });
});

describe('cuerpo y permisos', () => {
  test('envía solo lo que cambia, más los nuevos', () => {
    const edits = { ...editsFromItems(items), 1: { quantity: '120', unitPrice: '50' } };
    expect(buildChangePayload({ form, items, edits, newRows: [{ description: ' Cerca ', unit: 'ml', quantity: '2', unitPrice: '10' }, { description: '', unit: '', quantity: '', unitPrice: '' }] })).toEqual({
      date: '2026-12-01', description: 'Más obra', lines: [{ itemId: 1, quantity: 120, unitPrice: 50 }, { itemId: 0, description: 'Cerca', unit: 'ml', quantity: 2, unitPrice: 10 }]
    });
    expect(buildChangePayload({ form: { ...form, amountDelta: '-5' }, items: [] })).toEqual({ date: '2026-12-01', description: 'Más obra', amountDelta: -5 });
  });
  test('quién puede aprobar, editar y eliminar o anular', () => {
    const changes = normalizeChanges([{ id: 1, number: 1, phase: 'APROBADA' }, { id: 2, number: 2, phase: 'APROBADA' }, { id: 3, number: 3, phase: 'BORRADOR' }, { id: 4, number: 4, phase: 'ANULADA' }]);
    expect(canApproveChange(changes[2], true)).toBe(true);
    expect(canApproveChange(changes[2], false)).toBe(false);
    expect(canApproveChange(changes[0], true)).toBe(false);
    expect(canEditChange(changes[2])).toBe(true);
    expect(canRemoveChange(changes[2], changes, false)).toBe(true); // borrador: sin permiso especial
    expect(canRemoveChange(changes[1], changes, true)).toBe(true); // última aprobada
    expect(canRemoveChange(changes[0], changes, true)).toBe(false);
    expect(canRemoveChange(changes[1], changes, false)).toBe(false);
    expect(canRemoveChange(changes[3], changes, true)).toBe(false);
    expect(canAddChange(2, 'EJECUCION')).toBe(true);
    expect(canAddChange(1, 'EJECUCION')).toBe(false);
    expect(canAddChange(2, 'CERRADO')).toBe(false);
    expect(changesPath(7)).toMatch(/\/7\/changes$/);
  });
});

// SPEC v2-189-sr: ajuste al presupuesto de costos por rubro (mismas reglas que el back).
describe('presupuesto de costos en la orden de cambio', () => {
  const current = [{ rubroId: 1, amount: 40000 }, { rubroId: 2, amount: 30000 }];
  const row = (rubroId, delta) => ({ rubroId, delta });

  test('una fila cuenta solo si tiene rubro o ajuste; el antes y el después salen del presupuesto de hoy', () => {
    expect(filledBudgetRows([row(0, ''), row(1, ''), row(0, '5'), row(2, '-10')])).toHaveLength(3);
    expect(budgetCurrentOf(current, 2)).toBe(30000);
    expect(budgetCurrentOf(current, 9)).toBe(0);
    expect(budgetResultOf(current, row(1, '5000.5'))).toBe(45000.5);
    expect(budgetResultOf(current, row(9, '100'))).toBe(100);
    expect(budgetResultOf(current, row(1, ''))).toBeNull();
    expect(budgetResultOf(current, row(0, '5'))).toBeNull();
  });
  test('el total suma en centavos (sin ruido) y solo cuentan los ajustes válidos', () => {
    expect(budgetDeltaTotal([row(1, '0.1'), row(2, '0.2')])).toBe(0.3);
    expect(budgetDeltaTotal([row(1, '1000'), row(2, '-250.25'), row(3, 'abc'), row(4, '0')])).toBe(749.75);
    expect(budgetDeltaTotal([])).toBe(0);
  });
  test('valida rubro elegido, sin repetir, ajuste distinto de 0 con 2 decimales y rubro sin quedar negativo', () => {
    expect(validateBudgetRows([row(1, '100')], current)).toEqual({});
    expect(validateBudgetRows([row(0, '100')], current)[0].rubro).toMatch(/budgetRubro/);
    expect(validateBudgetRows([row(1, '5'), row(1, '6')], current)[1].rubro).toMatch(/budgetDuplicated/);
    for (const bad of ['', '0', 'abc', '1.005']) expect(validateBudgetRows([row(1, bad)], current)[0].delta).toMatch(/budgetDelta/);
    expect(validateBudgetRows([row(2, '-30000.01')], current)[0].delta).toMatch(/budgetNegative/);
    expect(validateBudgetRows([row(2, '-30000')], current)).toEqual({});
    expect(validateBudgetRows([row(7, '-1')], current)[0].delta).toMatch(/budgetNegative/);
    expect(validateBudgetRows([row(0, ''), row(0, '')], current)).toEqual({});
  });
  test('con ajuste de presupuesto el cambio del contrato es opcional (sin renglones y con renglones)', () => {
    const budgetRows = [row(1, '500')];
    expect(validateChange({ form, items: [], budgetRows, budget: current }, ctx)).toEqual({});
    expect(validateChange({ form: { ...form, amountDelta: '0' }, items: [], budgetRows, budget: current }, ctx)).toEqual({});
    expect(validateChange({ form, items, edits: editsFromItems(items), newRows: [], budgetRows, budget: current }, ctx)).toEqual({});
    expect(validateChange({ form: { ...form, amountDelta: '12.345' }, items: [], budgetRows, budget: current }, ctx).amountDelta).toMatch(/amount/);
  });
  test('sin ajuste de presupuesto siguen los errores de siempre', () => {
    expect(validateChange({ form, items: [] }, ctx).amountDelta).toMatch(/amount/);
    expect(validateChange({ form: { ...form, amountDelta: '0' }, items: [], budgetRows: [row(0, '')] }, ctx).amountDelta).toMatch(/amount/);
    expect(validateChange({ form, items, edits: editsFromItems(items), newRows: [] }, ctx).lines).toMatch(/noChanges/);
  });
  test('un ajuste inválido se marca aunque el contrato sea válido', () => {
    const errors = validateChange({ form: { ...form, amountDelta: '100' }, items: [], budgetRows: [row(2, '-99999')], budget: current }, ctx);
    expect(errors.budgetRows[0].delta).toMatch(/budgetNegative/);
  });
  test('el cuerpo lleva los ajustes (solo las filas llenas) y, sin monto, el contrato en 0', () => {
    const body = buildChangePayload({ form, items: [], budgetRows: [row(1, '500'), row(0, ''), row(2, '-20.5')] });
    expect(body).toEqual({ date: '2026-12-01', description: 'Más obra', amountDelta: 0, budgetLines: [{ rubroId: 1, delta: 500 }, { rubroId: 2, delta: -20.5 }] });
    expect(buildChangePayload({ form: { ...form, amountDelta: '1500' }, items: [] })).toEqual({ date: '2026-12-01', description: 'Más obra', amountDelta: 1500 });
    const withItems = buildChangePayload({ form, items, edits: { ...editsFromItems(items), 1: { quantity: '120', unitPrice: '50' } }, budgetRows: [row(1, '5')] });
    expect(withItems.lines).toHaveLength(1);
    expect(withItems.budgetLines).toEqual([{ rubroId: 1, delta: 5 }]);
    expect(buildChangePayload({ form, items, edits: { ...editsFromItems(items), 1: { quantity: '120', unitPrice: '50' } } })).not.toHaveProperty('budgetLines');
  });
  test('al editar un borrador se cargan sus ajustes y la lista trae el cambio al costo', () => {
    expect(budgetRowsFromLines([{ rubroId: 1, deltaAmount: 500 }, { rubroId: 2, deltaAmount: -20.5 }])).toEqual([{ rubroId: 1, delta: '500' }, { rubroId: 2, delta: '-20.5' }]);
    expect(normalizeChanges([{ id: 1, number: 1, phase: 'BORRADOR', costDelta: 4000 }, { id: 2, number: 2, phase: 'APROBADA' }]).map((c) => c.costDelta)).toEqual([4000, 0]);
  });
});

// SPEC v2-190-sr: impresión de la orden de cambio.
describe('impresión de la orden de cambio', () => {
  test('el PDF se pide por GET a la ruta de la orden guardada (id > 0) y el visor lleva su número', () => {
    expect(changePrintOptions(4, { id: 12, number: 3 })).toEqual({ path: 'accounting/process/projects/4/changes', id: 12, suffix: 'print', valueTitle: 3 });
    expect(changePrintOptions(4, { id: 0, number: 1 }).id).toBe(0);
    expect(changePrintOptions(4, undefined)).toEqual({ path: 'accounting/process/projects/4/changes', id: 0, suffix: 'print', valueTitle: '' });
  });
});
