import { describe, expect, it } from 'vitest';
import menu from '@Constants/menu';
import { OPEN_SCREENS, SCREEN_PRIVILEGES } from '@Router/screenPrivileges';
import { canOpenScreen, pruneMenu } from './screenAccess';

const leaves = (items) => items.flatMap((item) => (item.subs ? leaves(item.subs) : [item.to.replace(/^\//, '')]));
const allow = (...codes) => Object.fromEntries(codes.map((code) => [code, { active: true }]));

describe('screenAccess', () => {
  it('toda pantalla del menú está clasificada', () => {
    const unknown = leaves(menu).filter((path) => !SCREEN_PRIVILEGES[path] && !OPEN_SCREENS.includes(path));
    expect(unknown).toEqual([]);
  });

  it('abre solo con uno de sus privilegios activo', () => {
    expect(canOpenScreen('/billing/process/customers', allow('01.02.003'))).toBe(true);
    expect(canOpenScreen('/billing/process/customers/', {})).toBe(false);
    expect(canOpenScreen('/Billing/Process/Customers', {})).toBe(false);
    expect(canOpenScreen('/billing/process/customers', { '01.02.003': { active: false } })).toBe(false);
    expect(canOpenScreen('/fixedAssets/reports', allow('06.03.002'))).toBe(true);
  });

  it('deja pasar el inicio, los índices y el perfil propio', () => {
    ['/', '/billing', '/billing/process', '/settings/userAccounts/users/userProfile']
      .forEach((path) => expect(canOpenScreen(path, {})).toBe(true));
    expect(canOpenScreen('/settings/userAccounts/users', {})).toBe(false);
  });

  it('el menú pierde las opciones sin privilegio y los grupos vacíos', () => {
    const items = [{ id: 'billing', to: '/billing', subs: [{ id: 'p', to: '/billing/process', subs: [
      { to: '/billing/process/customers' }, { to: '/billing/process/quotes' }] }] },
    { id: 'banks', to: '/banks', subs: [{ to: '/banks/process/checks' }] }];

    const result = pruneMenu(items, allow('01.02.003'));

    expect(leaves(result)).toEqual(['billing/process/customers']);
    expect(result.map((item) => item.id)).toEqual(['billing']);
  });
});
