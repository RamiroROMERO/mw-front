import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { IDLE_LIMIT_MS, isIdleExpired, isStrongLength, mustChangePassword } from './sessionRules';

describe('reglas de sesión', () => {
  it('exige 12 caracteres', () => {
    expect(isStrongLength('12345678901')).toBe(false);
    expect(isStrongLength('123456789012')).toBe(true);
  });

  it('reconoce el cambio de clave pendiente', () => {
    expect([1, '1', true].map((changePass) => mustChangePassword({ changePass }))).toEqual([true, true, true]);
    expect([0, false, null, undefined].map((changePass) => mustChangePassword({ changePass }))).toEqual([false, false, false, false]);
  });

  it('cierra por inactividad salvo en la pantalla de cocina', () => {
    const now = 10_000_000_000;
    expect(isIdleExpired(now - IDLE_LIMIT_MS, now, '/app/banks')).toBe(true);
    expect(isIdleExpired(now - 1000, now, '/app/banks')).toBe(false);
    expect(isIdleExpired(0, now, '/app/banks')).toBe(false);
    expect(isIdleExpired(now - IDLE_LIMIT_MS, now, '/app/restaurant/process/restaurantKitchen')).toBe(false);
  });
});

describe('cerrar sesión', () => {
  // El botón del menú borraba la sesión solo en el navegador y el token seguía valiendo en el back.
  it('el botón del menú pasa por la saga, que avisa al back', () => {
    const read = (path) => readFileSync(resolve(__dirname, '..', path), 'utf8').replace(/\r\n/g, '\n');
    expect(read('containers/navs/Topnav.jsx')).toMatch(/const handleLogout = \(\) => \{\n\s*logoutUserAction\(navigate\);/);
    expect(read('redux/auth/saga.jsx')).toMatch(/revokeSession\(\);\n\s*setCurrentUser\(\);/);
  });
});
