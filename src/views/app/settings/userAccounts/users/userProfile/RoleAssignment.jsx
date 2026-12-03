import { Alert, Button, Card, CardBody, CardTitle, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { SimpleSelect } from '@Components/simpleSelect';
import { useRoleAssignment } from './useRoleAssignment';

// Rol del usuario en su perfil: combo, vista previa y aplicar. Aparte, la tabla de accesos muestra el origen de cada uno (rol o ajuste).
const RoleAssignment = (props) => {
  const { roleOptions, selectedRoleId, replaceManual, preview, onSelect, onReplace, fnPreview, fnApply, canApplyNow, texts } = useRoleAssignment(props);
  return (
    <Row>
      <Colxx xxs="12">
        <Card className="mb-4">
          <CardBody>
            <CardTitle>{texts.title}</CardTitle>
            <Row>
              <Colxx xxs="12" md="4">
                <SimpleSelect name="roleId" label="page.users.role.label" value={selectedRoleId} onChange={onSelect} options={roleOptions} getOptionValue={(o) => o.id} getOptionLabel={(o) => o.name} />
              </Colxx>
              <Colxx xxs="12" md="5">
                <div className="form-check mt-3">
                  <input id="role-replace" className="form-check-input" type="checkbox" checked={replaceManual} onChange={onReplace} />
                  <label className="form-check-label" htmlFor="role-replace">{texts.replaceManual}</label>
                </div>
              </Colxx>
              <Colxx xxs="12" md="3" className="div-action-button-container">
                <Button color="secondary" outline onClick={fnPreview}>{texts.preview}</Button>
                <Button color={replaceManual ? 'danger' : 'primary'} disabled={!canApplyNow} onClick={fnApply}>{texts.apply}</Button>
              </Colxx>
            </Row>
            <p className="text-muted mb-1">{texts.current}</p>
            <p className="text-muted small mb-0">{texts.hint}</p>
            {preview && (
              <Alert color={texts.warning ? 'warning' : 'info'} className="mt-3 mb-0">
                <div>{texts.summary}</div>
                {texts.warning && <div className="fw-bold">{texts.warning}</div>}
              </Alert>
            )}
          </CardBody>
        </Card>
      </Colxx>
    </Row>
  );
};

export default RoleAssignment;
