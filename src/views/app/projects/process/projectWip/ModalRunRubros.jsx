import { Alert, ModalBody, ModalFooter, Button } from 'reactstrap';
import { useIntl } from 'react-intl';
import { projectsWithRubros } from './wipRules';
import RubroBreakdown from './RubroBreakdown';

// Desglose por rubro que se guardó con una corrida (SPEC v2-188-sr). Una corrida anterior no lo tiene: se avisa.
const ModalRunRubros = ({ data, setOpen }) => {
  const intl = useIntl();
  const projects = projectsWithRubros(data && data.detail);
  return (
    <>
      <ModalBody>
        <Alert color="info" className="mb-3">{intl.formatMessage({ id: 'page.projectWip.rubro.notice' })}</Alert>
        {projects.length === 0
          ? <Alert color="secondary" className="mb-0">{intl.formatMessage({ id: 'page.projectWip.rubro.none' })}</Alert>
          : <RubroBreakdown projects={projects} />}
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" onClick={() => setOpen(false)}><i className="bi bi-x-lg" /> {intl.formatMessage({ id: 'page.projectWip.button.close' })}</Button>
      </ModalFooter>
    </>
  );
};

export default ModalRunRubros;
