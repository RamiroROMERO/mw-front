import { describe, expect, test } from 'vitest';
import { INVENTORY_ACCESS_CODE, hasInventoryAccess, buildMovementBars, pendingTotal, buildAlerts, SHORTCUTS, DOCUMENT_ROUTES } from './inventoryDashboardRules';

describe('inventoryDashboardRules', () => {
  test('el acceso es la pantalla Existencias asignada Y activa', () => {
    expect(INVENTORY_ACCESS_CODE).toBe('02.02.004');
    expect(hasInventoryAccess({ '02.02.004': { code: '02.02.004', active: 1 } })).toBe(true);
    expect(hasInventoryAccess({ '02.02.004': { active: '1' } })).toBe(true);
    expect(hasInventoryAccess({ '02.02.004': { active: 0 } })).toBe(false);
    expect(hasInventoryAccess({ '02.02.001': { active: 1 } })).toBe(false);
    expect(hasInventoryAccess({})).toBe(false);
    expect(hasInventoryAccess(null)).toBe(false);
  });

  test('buildMovementBars: alturas relativas con mínimo visible', () => {
    expect(buildMovementBars([{ type: 'Venta', count: 100 }, { type: 'Compra', count: 25 }, { type: 'Trasl', count: 0 }]).map((b) => b.height)).toEqual([100, 25, 2]);
    expect(buildMovementBars([{ type: 'Venta', count: 0 }])[0].height).toBe(2);
    expect(buildMovementBars()).toEqual([]);
  });

  test('pendingTotal suma los documentos sin contabilizar', () => {
    expect(pendingTotal([{ type: 'Trasl', count: 2 }, { type: 'Requis', count: '3' }, { type: 'Reint', count: 0 }])).toBe(5);
    expect(pendingTotal()).toBe(0);
  });

  test('buildAlerts ordena por importancia y omite secciones con error o sin problemas', () => {
    const data = {
      stock: { negative: { count: 4 }, belowMinimum: { count: 2 } },
      soldOut: { count: 7 },
      purchaseOrders: { count: 3 },
      pendingDocuments: [{ type: 'Trasl', count: 1 }, { type: 'Requis', count: 0 }]
    };
    expect(buildAlerts(data).map((a) => a.id)).toEqual(['negative', 'soldOut', 'belowMinimum', 'purchaseOrders', 'pendingDocuments']);
    expect(buildAlerts({ stock: { error: true }, soldOut: { count: 0 }, purchaseOrders: { count: 0 }, pendingDocuments: [{ type: 'Trasl', count: 0 }] })).toEqual([]);
    expect(buildAlerts(undefined)).toEqual([]);
  });

  test('accesos rápidos completos y documentos pendientes con ruta', () => {
    SHORTCUTS.forEach((s) => expect(s.id && s.icon && s.to).toBeTruthy());
    expect(new Set(SHORTCUTS.map((s) => s.id)).size).toBe(SHORTCUTS.length);
    expect(Object.keys(DOCUMENT_ROUTES)).toEqual(['Trasl', 'Requis', 'Reint']);
  });
});
