import { describe, expect, test, vi } from 'vitest';
import { LOGO_MAX_BYTES, logoUrl, patchStoredCompany, validateLogoFile } from './logoRules';

describe('validateLogoFile', () => {
  test('acepta PNG y JPG de hasta 2 MB', () => {
    expect(validateLogoFile({ name: 'a.PNG', size: 100 })).toBeNull();
    expect(validateLogoFile({ name: 'a.jpeg', size: LOGO_MAX_BYTES })).toBeNull();
  });
  test('rechaza sin archivo, otro tipo o más de 2 MB', () => {
    expect(validateLogoFile(undefined)).toMatch(/required/);
    expect(validateLogoFile({ name: 'a.bmp', size: 1 })).toMatch(/type/);
    expect(validateLogoFile({ name: 'a.png', size: LOGO_MAX_BYTES + 1 })).toMatch(/size/);
  });
});

describe('logoUrl', () => {
  test('vacío sin logo y ruta pública con versión', () => {
    expect(logoUrl('')).toBe('');
    expect(logoUrl('company-1-5.png', 'x')).toMatch(/assets\/logos\/company-1-5\.png\?v=x$/);
    expect(logoUrl('iconos/logos/dipharma.png')).toMatch(/assets\/logos\/dipharma\.png$/);
  });
});

describe('patchStoredCompany', () => {
  test('actualiza logo_web y avisa; sin datos no falla', () => {
    const data = { mw_current_company: JSON.stringify({ name: 'X', logo_web: '' }) };
    const storage = { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
    const spy = vi.fn();
    window.addEventListener('mw-company-updated', spy);
    patchStoredCompany(storage, 'company-1-5.png');
    expect(JSON.parse(data.mw_current_company)).toEqual({ name: 'X', logo_web: 'company-1-5.png' });
    expect(spy).toHaveBeenCalled();
    expect(() => patchStoredCompany({ getItem: () => null, setItem: () => {} }, 'a.png')).not.toThrow();
  });
});
