import { describe, expect, test } from 'vitest';
import { canEditCenters, centersUrl, normalizeCentersResponse, shouldSaveCenters } from './complementaryCenterRules';

const DIMENSIONS = [{ id: 1, code: 'DP', name: 'Departamento', centers: [] }];
const CHOSEN = [{ dimensionId: 1, centerId: 3 }];

describe('centro de costo de una factura complementaria', () => {
  test('la ruta usa el id de la complementaria', () => expect(centersUrl(12)).toBe('inventory/process/purchases/12/costCenters'));

  test('con el control apagado o sin dimensiones nunca manda los centros', () => {
    expect(shouldSaveCenters({ control: false, dimensions: DIMENSIONS, isNew: false, centers: CHOSEN })).toBe(false);
    expect(shouldSaveCenters({ control: true, dimensions: [], isNew: false, centers: CHOSEN })).toBe(false);
    expect(shouldSaveCenters({ control: true, dimensions: undefined, isNew: true, centers: CHOSEN })).toBe(false);
  });

  test('una factura nueva sin centros elegidos no manda nada (hereda el de la compra padre)', () => {
    expect(shouldSaveCenters({ control: true, dimensions: DIMENSIONS, isNew: true, centers: [] })).toBe(false);
    expect(shouldSaveCenters({ control: true, dimensions: DIMENSIONS, isNew: true, centers: [{ dimensionId: 1, centerId: 0 }] })).toBe(false);
  });

  test('una factura nueva con un centro elegido lo manda', () => {
    expect(shouldSaveCenters({ control: true, dimensions: DIMENSIONS, isNew: true, centers: CHOSEN })).toBe(true);
  });

  test('al editar manda siempre, también vacío (para quitar el centro propio)', () => {
    expect(shouldSaveCenters({ control: true, dimensions: DIMENSIONS, isNew: false, centers: [] })).toBe(true);
    expect(shouldSaveCenters({ control: true, dimensions: DIMENSIONS, isNew: false, centers: CHOSEN })).toBe(true);
  });

  test('la respuesta del back se normaliza aunque venga incompleta', () => {
    expect(normalizeCentersResponse({ centers: CHOSEN, inherited: [] })).toEqual({ centers: CHOSEN, inherited: [] });
    expect(normalizeCentersResponse(undefined)).toEqual({ centers: [], inherited: [] });
    expect(normalizeCentersResponse({ centers: 'x', inherited: null })).toEqual({ centers: [], inherited: [] });
  });

  test('una factura contabilizada no cambia de centro', () => {
    expect(canEditCenters(0)).toBe(true);
    expect(canEditCenters('')).toBe(true);
    expect(canEditCenters(500)).toBe(false);
    expect(canEditCenters('500')).toBe(false);
  });
});
