import { Badge, Button, Card, CardBody, CardTitle, Collapse, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import { countSelected } from './roleRules';
import { useIntl } from 'react-intl';

// Editor de un rol: nombre, descripción, estado y la matriz de pantallas por módulo (acceso y crear, editar, eliminar). Marcar un módulo entero deja crear, editar y eliminar
// apagados ("Todo") o encendidos ("Todo con permisos"): se ajustan pantalla por pantalla.
const RoleEditor = ({ editor, errors, sendForm, groups, open, onField, onToggle, onFlag, onSetMany, onToggleOpen, fnSave, fnCancel, labels }) => {
  const intl = useIntl();
  if (!editor) return null;
  const { selection } = editor;
  return (
    <Card className="mb-3">
      <CardBody>
        <CardTitle>{intl.formatMessage({ id: editor.id > 0 ? 'page.roles.editor.titleEdit' : 'page.roles.editor.titleNew' })}</CardTitle>
        <Row>
          <Colxx xxs="12" md="4">
            <InputField name="name" label="page.roles.input.name" value={editor.name} onChange={(e) => onField('name', e.target.value)} maxLength={50} invalid={sendForm && !!errors.name} feedbackText={sendForm ? errors.name : ''} />
          </Colxx>
          <Colxx xxs="12" md="6">
            <InputField name="description" label="page.roles.input.description" value={editor.description} onChange={(e) => onField('description', e.target.value)} maxLength={200} invalid={sendForm && !!errors.description} feedbackText={sendForm ? errors.description : ''} />
          </Colxx>
          <Colxx xxs="12" md="2">
            <div className="form-check mt-3">
              <input id="role-active" className="form-check-input" type="checkbox" checked={Boolean(editor.status)} onChange={(e) => onField('status', e.target.checked)} />
              <label className="form-check-label" htmlFor="role-active">{intl.formatMessage({ id: 'page.roles.input.active' })}</label>
            </div>
          </Colxx>
        </Row>
        <h6 className="mt-3">{labels.matrix}</h6>
        {groups.map(({ module, screens }) => {
          const codes = screens.map((s) => s.code);
          const selected = countSelected(selection, screens);
          const isOpen = Boolean(open[module.id]);
          return (
            <div key={module.id} className="border rounded mb-2">
              <div className="d-flex align-items-center flex-wrap gap-2 p-2">
                <Button color="link" className="p-0 text-start" onClick={() => onToggleOpen(module.id)}>
                  <i className={`bi ${isOpen ? 'bi-chevron-down' : 'bi-chevron-right'} me-1`} />
                  <strong>{module.name || labels.other}</strong>
                </Button>
                <Badge color={selected ? 'primary' : 'light'} className={selected ? '' : 'text-dark'}>{labels.selected(selected, screens.length)}</Badge>
                <span className="ms-auto">
                  <Button size="xs" color="secondary" outline className="me-1" onClick={() => onSetMany(codes, true, false)}>{labels.all}</Button>
                  <Button size="xs" color="primary" outline className="me-1" onClick={() => onSetMany(codes, true, true)}>{labels.full}</Button>
                  <Button size="xs" color="danger" outline onClick={() => onSetMany(codes, false)}>{labels.none}</Button>
                </span>
              </div>
              <Collapse isOpen={isOpen}>
                <table className="table table-sm mb-0">
                  <thead>
                    <tr>
                      <th style={{ width: '8%' }}>{labels.access}</th>
                      <th style={{ width: '12%' }}>#</th>
                      <th>{''}</th>
                      <th style={{ width: '8%' }}>{labels.create}</th>
                      <th style={{ width: '8%' }}>{labels.update}</th>
                      <th style={{ width: '8%' }}>{labels.delete}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {screens.map((screen) => {
                      const row = selection[screen.code];
                      return (
                        <tr key={screen.code} className={row ? '' : 'text-muted'}>
                          <td><input type="checkbox" className="form-check-input" checked={Boolean(row)} onChange={(e) => onToggle(screen.code, e.target.checked)} /></td>
                          <td>{screen.code}</td>
                          <td>{screen.name}</td>
                          {['fnCreate', 'fnUpdate', 'fnDelete'].map((flag) => (
                            <td key={flag}><input type="checkbox" className="form-check-input" disabled={!row} checked={Boolean(row?.[flag])} onChange={(e) => onFlag(screen.code, flag, e.target.checked)} /></td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Collapse>
            </div>
          );
        })}
        <Row>
          <Colxx xxs="12" className="div-action-button-container mt-3">
            <Button color="secondary" outline onClick={fnCancel}>{intl.formatMessage({ id: 'button.cancel' })}</Button>
            <Button color="primary" onClick={fnSave}><i className="iconsminds-save" /> {intl.formatMessage({ id: 'button.save' })}</Button>
          </Colxx>
        </Row>
      </CardBody>
    </Card>
  );
};

export default RoleEditor;
