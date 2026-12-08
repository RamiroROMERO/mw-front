import { useEffect, useMemo, useState } from 'react';
import { Badge, Card, CardBody, Row } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { request } from '@Helpers/core';
import { KINDS, PHASES, PHASE_COLOR, PHASE_TEXT, PROJECTS_PATH } from '../projects/projectRules';
import EstimatesPanel from './EstimatesPanel';
import ChangeOrdersPanel from './ChangeOrdersPanel';

// Proceso > Estimaciones: se elige un proyecto externo vivo y se trabaja su contrato (renglones) y sus estimaciones (SPEC v2-177-sr). El back decide; aquí solo se presenta.
const Content = ({ setLoading }) => {
  const intl = useIntl();
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState(0);
  const [project, setProject] = useState(null);
  const [version, setVersion] = useState(0); // al aprobar o anular una orden de cambio el contrato y los renglones cambian: se vuelve a montar el panel de estimaciones

  const options = useMemo(() => projects.map((p) => ({ value: Number(p.id), label: `${p.name}${p.phase === PHASES.CLOSED ? ' (cerrado)' : ''}` })), [projects]);

  useEffect(() => {
    if (setLoading) setLoading(true);
    request.GET(PROJECTS_PATH, (resp) => {
      setProjects((resp.data || []).filter((p) => Number(p.kind) === KINDS.EXTERNAL && p.phase !== PHASES.VOIDED));
      if (setLoading) setLoading(false);
    }, () => { if (setLoading) setLoading(false); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadProject = (id) => request.GET(`${PROJECTS_PATH}/${id}`, (resp) => setProject(resp.data), () => setProject(null));

  const onSelect = (e) => {
    const id = Number(e.target.value) || 0;
    setProjectId(id);
    setProject(null);
    if (id > 0) loadProject(id);
  };

  return (
    <Row>
      <Colxx xxs={12}>
        <Card className="mb-3">
          <CardBody>
            <Row>
              <Colxx xxs={12} md={6}>
                <SearchSelect label="page.accProjects.estimates.project" name="projectId" inputValue={projectId} options={options} onChange={onSelect} />
              </Colxx>
              {project && (
                <Colxx xxs={12} md={6} className="text-end align-self-center">
                  <Badge color={PHASE_COLOR[project.phase] || 'info'} pill style={{ fontSize: '1.1rem', padding: '0.55em 1.1em' }}>
                    {intl.formatMessage({ id: PHASE_TEXT[project.phase] || PHASE_TEXT.ABIERTO })}
                  </Badge>
                </Colxx>
              )}
            </Row>
          </CardBody>
        </Card>
        {project && (
          <>
            <EstimatesPanel key={`${projectId}-${version}`} projectId={projectId} kind={project.kind} phase={project.phase} startDate={project.startDate} onChanged={() => loadProject(projectId)} />
            <ChangeOrdersPanel key={`c-${projectId}`} projectId={projectId} kind={project.kind} phase={project.phase} startDate={project.startDate} onChanged={() => { loadProject(projectId); setVersion((v) => v + 1); }} />
          </>
        )}
      </Colxx>
    </Row>
  );
};

export default Content;
