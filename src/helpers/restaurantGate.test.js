import { describe, it, expect } from 'vitest';
import { isRestaurantEnabled, isRestaurantPath, stripRestaurant } from './restaurantGate';

const menu = [{ id: 'billing', subs: [
  { label: 'menu.discounts', to: '/billing/settings/discounts' },
  { label: 'menu.restaurantSettings', to: '/restaurant/settings/restaurantSettings' },
  { label: 'menu.settings', subs: [{ label: 'menu.restaurant', to: '/restaurant/process/restaurant' }, { label: 'menu.quotes', to: '/billing/process/quotes' }] },
  { label: 'menu.restaurantReports', to: '/restaurant/reports/restaurantReports' }
] }];

describe('bandera del restaurante', () => {
  it('solo la empresa con la bandera activa la tiene', () => {
    expect(isRestaurantEnabled({ enableRestaurantMenu: true })).toBe(true);
    for (const c of [null, undefined, {}, { enableRestaurantMenu: false }, { enableRestaurantMenu: 0 }]) expect(isRestaurantEnabled(c)).toBe(false);
  });
  it('reconoce las rutas del restaurante y no confunde otras', () => {
    for (const p of ['/restaurant/settings/restaurantSettings', '/restaurant/process/restaurant', '/restaurant/process/restaurantKitchen', '/restaurant/reports/restaurantReports']) expect(isRestaurantPath(p)).toBe(true);
    for (const p of ['/billing/process/quotes', '/billing/settings/discounts', '/inventory/process/stocks', '', null]) expect(isRestaurantPath(p)).toBe(false);
  });
  it('apagada: quita las entradas del restaurante en cualquier nivel y conserva el resto', () => {
    const out = stripRestaurant(menu, false);
    const labels = JSON.stringify(out);
    expect(labels).not.toMatch(/restaurant/i);
    expect(labels).toMatch(/menu\.discounts/);
    expect(labels).toMatch(/menu\.quotes/);
    expect(menu[0].subs).toHaveLength(4); // no muta
  });
  it('activa: no toca el menú', () => {
    expect(stripRestaurant(menu, true)).toBe(menu);
  });
});
