import { describe, expect, it } from 'vitest';
import { apiUrlError } from './apiUrlRule';

describe('apiUrlError', () => {
  it('acepta https y http solo en el propio equipo', () => {
    expect(apiUrlError('https://system.provasa.net:3012/')).toBeNull();
    expect(apiUrlError('http://localhost:2001/')).toBeNull();
    expect(apiUrlError('http://127.0.0.1:2001/')).toBeNull();
  });

  it('rechaza http remoto, vacío y texto que no es URL', () => {
    ['http://system.provasa.net:3012', 'http://localhost.evil.com/', undefined, '', 'system.provasa.net']
      .forEach((value) => expect(apiUrlError(value)).toEqual(expect.any(String)));
  });
});
