import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Offcanvas, OffcanvasHeader, OffcanvasBody } from 'reactstrap';
import { getCurrentLanguage } from '@Helpers/Utils';
import { buildRegistry, normalizePath, pickLanguage, splitFields } from './helpRules';
import './help.css';

// Todos los archivos de src/help se cargan bajo demanda (un archivo por pantalla).
const registry = buildRegistry(import.meta.glob(['/src/help/**/*.js', '!/src/help/**/*.test.js']));

const LABELS = {
  es: { open: 'Ayuda de esta pantalla', close: 'Cerrar', purpose: 'Para qué sirve', steps: 'Cómo se usa', required: 'Campos obligatorios', conditional: 'Obligatorios en algunos casos', optional: 'Campos opcionales', tips: 'Tenga en cuenta', requiredMark: 'Obligatorio' },
  en: { open: 'Help for this screen', close: 'Close', purpose: 'What it is for', steps: 'How to use it', required: 'Required fields', conditional: 'Required in some cases', optional: 'Optional fields', tips: 'Keep in mind', requiredMark: 'Required' },
};

const FieldList = ({ title, fields, badge }) => (fields.length === 0 ? null : (
  <section className="mw-help-section">
    <h6>{title}</h6>
    <dl className="mw-help-fields">
      {fields.map((f, i) => (
        <div key={`${f.label}-${i}`} className="mw-help-field">
          <dt>{f.label}{badge && <span className={`mw-help-badge mw-help-badge-${badge.kind}`}>{badge.text}</span>}</dt>
          <dd>{f.description}{f.note && <small className="d-block text-muted">{f.note}</small>}</dd>
        </div>
      ))}
    </dl>
  </section>
));

const HelpButton = () => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState(null);
  const language = getCurrentLanguage();
  const labels = LABELS[language] ?? LABELS.es;
  const route = normalizePath(pathname);

  // Cada cambio de pantalla cierra el panel y busca su ayuda; si no tiene, no se muestra el botón.
  useEffect(() => {
    let active = true;
    setOpen(false);
    setContent(null);
    const loader = registry[route];
    if (loader) loader().then((m) => { if (active) setContent(m.default); }).catch(() => { });
    return () => { active = false; };
  }, [route]);

  const help = useMemo(() => pickLanguage(content, language), [content, language]);
  const groups = useMemo(() => splitFields(help?.fields), [help]);
  if (!help) return null;

  return (
    <>
      <button type="button" className="mw-help-fab" onClick={() => setOpen(true)} aria-label={labels.open} title={labels.open}>
        <i className="simple-icon-question" />
      </button>
      <Offcanvas direction="end" isOpen={open} toggle={() => setOpen(false)} className="mw-help-panel" scrollable={false}>
        <OffcanvasHeader toggle={() => setOpen(false)}>{help.title}</OffcanvasHeader>
        <OffcanvasBody>
          <section className="mw-help-section">
            <h6>{labels.purpose}</h6>
            <p>{help.purpose}</p>
          </section>
          <section className="mw-help-section">
            <h6>{labels.steps}</h6>
            <ol>{help.steps.map((s, i) => <li key={`${i}-${s}`}>{s}</li>)}</ol>
          </section>
          <FieldList title={labels.required} fields={groups.required} badge={{ kind: 'yes', text: labels.requiredMark }} />
          <FieldList title={labels.conditional} fields={groups.conditional} badge={{ kind: 'cond', text: '*' }} />
          <FieldList title={labels.optional} fields={groups.optional} />
          {help.tips?.length > 0 && (
            <section className="mw-help-section">
              <h6>{labels.tips}</h6>
              <ul>{help.tips.map((t, i) => <li key={`${i}-${t}`}>{t}</li>)}</ul>
            </section>
          )}
        </OffcanvasBody>
      </Offcanvas>
    </>
  );
};

export default HelpButton;
