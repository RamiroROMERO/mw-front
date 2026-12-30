import { useEffect } from 'react';
import { endSession } from '@Helpers/core';
import { ACTIVITY_KEY, isIdleExpired } from '@Helpers/sessionRules';

const EVENTS = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];

// Cierra la sesión tras un rato sin actividad (compartido entre pestañas) y sigue el cierre hecho en otra pestaña.
const useIdleLogout = () => {
  useEffect(() => {
    let lastWrite = 0;
    const touch = () => {
      const now = Date.now();
      if (now - lastWrite < 10000) return;
      lastWrite = now;
      // Antes de anotar la actividad: tras suspender el equipo, el primer movimiento no debe revivir una sesión vencida.
      if (check()) return;
      localStorage.setItem(ACTIVITY_KEY, String(now));
    };
    const check = () => {
      if (isIdleExpired(localStorage.getItem(ACTIVITY_KEY), Date.now(), window.location.hash)) {
        endSession();
        return true;
      }
      return false;
    };
    const onStorage = (event) => {
      if (event.key === 'mw_current_user' && !event.newValue) window.location.hash = '/login';
    };

    const onVisible = () => { if (document.visibilityState === 'visible') check(); };

    // Primero se revisa lo anterior: quien vuelve horas después no debe encontrar la sesión abierta.
    if (!check()) touch();
    const timer = setInterval(check, 30000);
    EVENTS.forEach((name) => window.addEventListener(name, touch, { passive: true, capture: true }));
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      EVENTS.forEach((name) => window.removeEventListener(name, touch, { capture: true }));
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
};

export default useIdleLogout;
