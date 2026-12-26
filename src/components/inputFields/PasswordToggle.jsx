import { useIntl } from 'react-intl';

// Botón del ojo, dentro del campo a la derecha. Va fuera del orden de tabulación para pasar directo al siguiente campo.
export const PasswordToggle = ({ visible, onToggle, shifted = false, bottom = 5 }) => {
  const intl = useIntl();
  const text = intl.formatMessage({ id: visible ? 'button.hidePassword' : 'button.showPassword' });
  return (
    // Franja sin alto justo debajo del input: el botón se ancla a su borde inferior, haya o no etiqueta o mensaje alrededor.
    <div style={{ position: 'relative', height: 0 }}>
      <button
        type="button"
        tabIndex={-1}
        onClick={onToggle}
        title={text}
        aria-label={text}
        aria-pressed={visible}
        className="p-0 text-primary"
        // `shifted`: un campo inválido ya dibuja su icono a la derecha.
        style={{ position: 'absolute', bottom, right: shifted ? 34 : 10, lineHeight: '26px', zIndex: 5, border: 'none', outline: 'none', boxShadow: 'none', background: 'transparent' }}
      >
        <i className={`bi bi-${visible ? 'eye-slash' : 'eye'}`} />
      </button>
    </div>
  );
};
