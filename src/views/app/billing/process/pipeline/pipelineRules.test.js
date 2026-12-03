import { describe, expect, test } from 'vitest';
import {
  buildOpportunityPayload, buildStagePayload, displayName, forecastBars, funnelBars, initialOpportunity, normalizeBoard, normalizeForecast, opportunityToForm, quoteStatusId, stageColor, stageId, targetStages,
  validateOpportunity, validateStageChange
} from './pipelineRules';

const TODAY = '2026-12-03';
const OK = { ...initialOpportunity(), title: 'Equipo', customerId: 5, expectedValue: 1000, expectedClose: '2026-12-31' };

describe('validateOpportunity', () => {
  test('con cliente es válida y no pide datos de prospecto', () => expect(validateOpportunity(OK, TODAY)).toEqual({}));
  test('sin cliente el nombre es obligatorio; el correo, si viene, válido; teléfono y dirección opcionales', () => {
    const base = { ...OK, customerId: 0 };
    expect(validateOpportunity(base, TODAY).prospectName).toBeTruthy();
    expect(validateOpportunity({ ...base, prospectName: 'Ana', prospectPhone: '2222', prospectAddress: 'Col. X' }, TODAY)).toEqual({});
    expect(validateOpportunity({ ...base, prospectName: 'Ana', prospectEmail: 'zz' }, TODAY).prospectEmail).toBeTruthy();
    expect(validateOpportunity({ ...base, prospectName: 'Ana', prospectEmail: 'a@b.com' }, TODAY)).toEqual({});
  });
  test('título, valor, fecha y probabilidad', () => {
    expect(validateOpportunity({ ...OK, title: ' ' }, TODAY).title).toBeTruthy();
    ['0', 0, -1, 'x', '', 0.004].forEach((expectedValue) => expect(validateOpportunity({ ...OK, expectedValue }, TODAY).expectedValue).toBeTruthy());
    expect(validateOpportunity({ ...OK, expectedClose: '2026-12-02' }, TODAY).expectedClose).toBeTruthy();
    expect(validateOpportunity({ ...OK, expectedClose: '2026-12-02' }, TODAY, { isNew: false })).toEqual({});
    expect(validateOpportunity({ ...OK, expectedClose: '2026-02-30' }, TODAY).expectedClose).toBeTruthy();
    expect(validateOpportunity({ ...OK, expectedClose: '' }, TODAY)).toEqual({});
    ['101', 'x', '-1'].forEach((probability) => expect(validateOpportunity({ ...OK, probability }, TODAY).probability).toBeTruthy());
    expect(validateOpportunity({ ...OK, probability: '40' }, TODAY)).toEqual({});
  });
});

describe('payloads', () => {
  test('la oportunidad solo manda lo que el back acepta', () => {
    const body = buildOpportunityPayload({ ...OK, id: 9, stage: 'won', status: 'won', quoteId: 4, title: ' Equipo ', expectedValue: '1000.5', expectedClose: '', probability: '' });
    expect(body).toEqual({ title: 'Equipo', customerId: 5, prospectName: '', prospectPhone: '', prospectEmail: '', prospectAddress: '', sellerId: 0, expectedValue: 1000.5, expectedClose: null, notes: '' });
    expect(buildOpportunityPayload({ ...OK, probability: '40' }).probability).toBe(40);
  });
  test('opportunityToForm completa los nulos', () => {
    expect(opportunityToForm({ id: 3, title: 'T', customerId: 0, prospectName: 'Ana', expectedValue: 5, probability: 50 })).toMatchObject({ id: 3, prospectName: 'Ana', prospectEmail: '', expectedClose: '', probability: 50 });
  });
  test('etapa: perder lleva motivo, ganar la factura; lo demás solo la nota', () => {
    expect(buildStagePayload({ to: 'lost', note: ' n ', lostReason: ' precio ' })).toEqual({ stage: 'lost', note: 'n', lostReason: 'precio' });
    expect(buildStagePayload({ to: 'won', note: '', invoiceId: '9' })).toEqual({ stage: 'won', note: '', invoiceId: 9 });
    expect(buildStagePayload({ to: 'won', note: '', invoiceId: '' })).toEqual({ stage: 'won', note: '' });
    expect(buildStagePayload({ to: 'proposal', note: 'x', lostReason: 'y', invoiceId: 3 })).toEqual({ stage: 'proposal', note: 'x' });
  });
});

describe('etapas', () => {
  test('una abierta va a cualquier otra; una cerrada solo se reabre hacia negociación', () => {
    expect(targetStages('lead')).toEqual(['qualified', 'proposal', 'negotiation', 'won', 'lost']);
    expect(targetStages('won')).toEqual(['negotiation']);
    expect(targetStages('lost')).toEqual(['negotiation']);
  });
  test('validación del cambio', () => {
    expect(validateStageChange({ from: 'lead', to: 'lead' }).stage).toBeTruthy();
    expect(validateStageChange({ from: 'lead', to: 'lost' }).lostReason).toBeTruthy();
    expect(validateStageChange({ from: 'lead', to: 'lost', lostReason: 'precio' })).toEqual({});
    expect(validateStageChange({ from: 'won', to: 'negotiation' }).note).toBeTruthy();
    expect(validateStageChange({ from: 'won', to: 'negotiation', note: 'volvió' })).toEqual({});
    expect(validateStageChange({ from: 'won', to: 'lead', note: 'x' }).stage).toBeTruthy();
  });
});

describe('lectura segura y gráficas', () => {
  test('el tablero siempre trae las 4 columnas', () => {
    const board = normalizeBoard({ columns: [{ stage: 'proposal', count: 2, total: 10, weighted: 5, items: [{ id: 1 }] }], total: 10 });
    expect(board.columns.map((c) => c.stage)).toEqual(['lead', 'qualified', 'proposal', 'negotiation']);
    expect(board.columns[2].count).toBe(2);
    expect(board.columns[0].items).toEqual([]);
    expect(normalizeBoard(undefined).count).toBe(0);
  });
  test('el pronóstico completa lo que falte', () => {
    const f = normalizeForecast({ months: [{ month: '2026-12', weighted: 5 }], closeRate: 50 });
    expect(f.overdue).toEqual({ count: 0, total: 0, weighted: 0 });
    expect(f.funnel).toHaveLength(4);
    expect(f.closeRate).toBe(50);
    expect(normalizeForecast(undefined).closeRate).toBeNull();
  });
  test('barras: altura relativa con mínimo de 3 % y embudo relativo a la primera etapa', () => {
    expect(forecastBars([{ weighted: 100 }, { weighted: 1 }, { weighted: 0 }]).map((b) => b.percent)).toEqual([100, 3, 0]);
    expect(forecastBars([{ weighted: 0 }]).map((b) => b.percent)).toEqual([0]);
    expect(funnelBars([{ stage: 'lead', count: 4 }, { stage: 'qualified', count: 2 }]).map((f) => f.percent)).toEqual([100, 50]);
    expect(funnelBars([{ stage: 'lead', count: 0 }]).map((f) => f.percent)).toEqual([0]);
  });
  test('ids de texto y color', () => {
    expect(stageId('won')).toBe('page.pipeline.stage.won');
    expect(stageId('zzz')).toBe('page.pipeline.stage.lead');
    expect(stageColor('lost')).toBe('danger');
    expect(quoteStatusId('converted')).toBe('page.pipeline.quoteStatus.converted');
    expect(quoteStatusId('x')).toBe('page.pipeline.quoteStatus.unlinked');
    expect(displayName({ customerName: 'ACME', prospectName: 'x' })).toBe('ACME');
    expect(displayName({ prospectName: 'Ana' })).toBe('Ana');
  });
});
