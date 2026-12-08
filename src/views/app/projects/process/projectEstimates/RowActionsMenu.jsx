import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from 'reactstrap';

// Menú "..." de las acciones de una fila. Se dibuja en el body con posición fija calculada desde el botón (alineado a su borde derecho, debajo; sube si no cabe), así ni el scroll ni el recorte de la tabla lo
// afectan. Se cierra al elegir una opción, al hacer clic fuera, con Escape y al hacer scroll o cambiar el tamaño. `items`: [{ key, icon, label, onClick, danger }]; sin opciones no se dibuja nada.
const MENU_WIDTH = 190;
const ITEM_HEIGHT = 38;

const RowActionsMenu = ({ items = [], title = '' }) => {
  const [position, setPosition] = useState(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const open = position !== null;

  useEffect(() => {
    if (!open) return undefined;
    const close = () => setPosition(null);
    const onDown = (event) => {
      if (menuRef.current && menuRef.current.contains(event.target)) return;
      if (buttonRef.current && buttonRef.current.contains(event.target)) return;
      close();
    };
    const onKey = (event) => { if (event.key === 'Escape') close(); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [open]);

  if (items.length === 0) return null;

  const toggle = () => {
    if (open) { setPosition(null); return; }
    const rect = buttonRef.current.getBoundingClientRect();
    const height = items.length * ITEM_HEIGHT + 16;
    const fitsBelow = rect.bottom + 4 + height <= window.innerHeight;
    const left = Math.max(8, Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 8));
    setPosition({ left, top: fitsBelow ? rect.bottom + 4 : Math.max(8, rect.top - 4 - height) });
  };

  return (
    <>
      <Button innerRef={buttonRef} size="sm" color="secondary" outline title={title} onClick={toggle}><i className="bi bi-three-dots" /></Button>
      {open && createPortal(
        <div ref={menuRef} className="dropdown-menu show" role="menu" style={{ position: 'fixed', left: position.left, top: position.top, width: MENU_WIDTH, zIndex: 2000, margin: 0 }}>
          {items.map((item) => (
            <button key={item.key} type="button" role="menuitem" className={`dropdown-item${item.danger ? ' text-danger' : ''}`}
              onClick={() => { setPosition(null); item.onClick(); }}><i className={`bi ${item.icon} me-2`} />{item.label}</button>
          ))}
        </div>,
        document.body
      )}
    </>
  );
};

export default RowActionsMenu;
