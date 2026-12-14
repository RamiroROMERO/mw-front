import { useState } from 'react';
import { Button } from 'reactstrap';

// Menú de opciones agrupadas (botón "Más"): se abre pegado a su botón y se cierra al elegir o al tocar fuera. `items`: { header }, { divider } o { icon, text, onClick, danger, disabled, hidden }.
// Es propio (sin posicionador) porque el de reactstrap se dibujaba encima de su botón dentro de esta pantalla.
const MoreMenu = ({ label, icon = 'bi-three-dots', color = 'secondary', items }) => {
  const [open, setOpen] = useState(false);
  return (
    <span className="position-relative d-inline-block">
      <Button color={color} outline className="caf-btn" onClick={() => setOpen(!open)}><i className={`bi ${icon}`} /> {label} <i className={`bi bi-caret-${open ? 'up' : 'down'}-fill small`} /></Button>
      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 1040 }} onClick={() => setOpen(false)} role="presentation" />
          <div className="dropdown-menu show" style={{ position: 'absolute', zIndex: 1041, top: '100%', right: 0, marginTop: 4 }}>
            {items.filter((item) => !item.hidden).map((item, index) => {
              if (item.header) return <h6 key={`h${index}`} className="dropdown-header">{item.header}</h6>;
              if (item.divider) return <div key={`d${index}`} className="dropdown-divider" />;
              return (
                <button key={item.text} type="button" className={`dropdown-item ${item.danger ? 'text-danger' : ''}`} disabled={item.disabled} onClick={() => { setOpen(false); item.onClick(); }}>
                  <i className={`bi ${item.icon} me-2`} />{item.text}
                </button>
              );
            })}
          </div>
        </>
      )}
    </span>
  );
};

export default MoreMenu;
