import { describe, it, expect } from 'vitest';
import { isCafeteriaEnabled, isCafeteriaPath, stripCafeteria } from './cafeteriaGate';

const menu = [{ id: 'billing', subs: [
  { label: 'menu.discounts', to: '/billing/settings/discounts' },
  { label: 'menu.cafeteriaSettings', to: '/billing/settings/cafeteriaSettings' },
  { label: 'menu.settings', subs: [{ label: 'menu.cafeteria', to: '/billing/process/cafeteria' }, { label: 'menu.quotes', to: '/billing/process/quotes' }] },
  { label: 'menu.cafeteriaReports', to: '/billing/reports/cafeteriaReports' }
] }];

describe('bandera de la cafetería', () => {
  it('solo la empresa con la bandera activa la tiene', () => {
    expect(isCafeteriaEnabled({ enableCafeteriaMenu: true })).toBe(true);
    for (const c of [null, undefined, {}, { enableCafeteriaMenu: false }, { enableCafeteriaMenu: 0 }]) expect(isCafeteriaEnabled(c)).toBe(false);
  });
  it('reconoce las rutas de la cafetería y no confunde otras', () => {
    for (const p of ['/billing/settings/cafeteriaSettings', '/billing/process/cafeteria', '/billing/process/cafeteriaKitchen', '/billing/reports/cafeteriaReports']) expect(isCafeteriaPath(p)).toBe(true);
    for (const p of ['/billing/process/quotes', '/billing/settings/discounts', '/inventory/process/stocks', '', null]) expect(isCafeteriaPath(p)).toBe(false);
  });
  it('apagada: quita las entradas de la cafetería en cualquier nivel y conserva el resto', () => {
    const out = stripCafeteria(menu, false);
    const labels = JSON.stringify(out);
    expect(labels).not.toMatch(/cafeteria/i);
    expect(labels).toMatch(/menu\.discounts/);
    expect(labels).toMatch(/menu\.quotes/);
    expect(menu[0].subs).toHaveLength(4); // no muta
  });
  it('activa: no toca el menú', () => {
    expect(stripCafeteria(menu, true)).toBe(menu);
  });
});
