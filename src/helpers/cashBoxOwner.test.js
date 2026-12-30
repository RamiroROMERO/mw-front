import { describe, it, expect, beforeEach } from 'vitest';
import { setCurrentUser } from './Utils';

describe('caja guardada en el navegador', () => {
  beforeEach(() => localStorage.clear());

  it('la conserva el mismo usuario y la pierde otro', () => {
    setCurrentUser({ uid: 1 });
    localStorage.setItem('dataCashBox_current', '{"sessionId":9}');
    setCurrentUser();
    setCurrentUser({ uid: 1 });
    expect(localStorage.getItem('dataCashBox_current')).toBe('{"sessionId":9}');
    setCurrentUser();
    setCurrentUser({ uid: 2 });
    expect(localStorage.getItem('dataCashBox_current')).toBeNull();
  });
});
