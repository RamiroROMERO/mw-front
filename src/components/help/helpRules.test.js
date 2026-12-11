import { describe, expect, it } from 'vitest';
import { buildRegistry, normalizePath, pickLanguage, routeFromFile, splitFields, validateHelp } from './helpRules';

describe('helpRules', () => {
  it('convierte archivo en ruta', () => {
    expect(routeFromFile('/src/help/billing/settings/discounts.js')).toBe('/billing/settings/discounts');
  });
  it('normaliza la ruta', () => {
    expect(normalizePath('/billing/settings/discounts/')).toBe('/billing/settings/discounts');
    expect(normalizePath('/a/b?x=1')).toBe('/a/b');
    expect(normalizePath('')).toBe('/');
  });
  it('arma el registro', () => {
    const fn = () => 1;
    expect(buildRegistry({ '/src/help/a/b.js': fn })).toEqual({ '/a/b': fn });
  });
  it('elige idioma con respaldo en español', () => {
    expect(pickLanguage({ es: 'E', en: 'N' }, 'en')).toBe('N');
    expect(pickLanguage({ es: 'E' }, 'en')).toBe('E');
    expect(pickLanguage(null, 'es')).toBeNull();
  });
  it('separa campos', () => {
    const g = splitFields([{ required: 'yes' }, { required: 'conditional' }, { required: 'no' }, {}]);
    expect([g.required.length, g.conditional.length, g.optional.length]).toEqual([1, 1, 2]);
  });
  it('valida estructura', () => {
    expect(validateHelp(null)).toEqual(['sin contenido']);
    expect(validateHelp({ title: 't', purpose: 'p', steps: ['s'], fields: [{ label: 'l', description: 'd', required: 'maybe' }] })).toEqual(['campo 0 con required inválido']);
  });
});

// Recorre TODOS los archivos de ayuda: estructura completa en español e inglés.
const files = import.meta.glob(['/src/help/**/*.js', '!/src/help/**/*.test.js'], { eager: true });
describe('archivos de ayuda', () => {
  Object.entries(files).forEach(([file, mod]) => {
    ['es', 'en'].forEach((lang) => {
      it(`${file} (${lang}) es válido`, () => {
        expect(validateHelp(mod.default[lang])).toEqual([]);
      });
    });
  });
});
