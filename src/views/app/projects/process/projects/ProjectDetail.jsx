import { Badge, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import { SimpleSelect } from '@Components/simpleSelect';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import DefaultCostCenters from '@Components/costCenter/DefaultCostCenters';
import { formatNumber } from '@Helpers/Utils';
import { useIntl } from 'react-intl';
import { MAX_NAME, PHASE_COLOR, PHASE_TEXT, kindOptions } from './projectRules';

// Formulario de Proyectos (Órdenes de Trabajo). `feedbackText` recibe la CLAVE de traducción (el componente la traduce). Un proyecto Cerrado o Anulado se ve en solo lectura.
const ProjectDetail = ({ formState, onInputChange, errors, sendForm, listAccounts, listUsers, defaultCenters, editable, saved }) => {
  const intl = useIntl();
  const { name, description, kind, costCtaCode, responsibleId, startDate, budgetAmount, phase, closeDate, total } = formState;
  const error = (field) => (sendForm ? errors[field] : undefined);
  const disabled = !editable;

  return (
    <>
      <Row>
        <Colxx xxs={12} md={8}>
          <InputField name="name" label="page.accProjects.input.name" value={name} onChange={onInputChange} type="text" maxLength={MAX_NAME} disabled={disabled}
            invalid={!!error('name')} feedbackText={error('name')} />
        </Colxx>
        <Colxx xxs={12} md={4}>
          <SimpleSelect name="kind" label="page.accProjects.select.kind" value={kind} onChange={onInputChange} options={kindOptions((id) => intl.formatMessage({ id }))} disabled={disabled}
            invalid={!!error('kind')} feedbackText={error('kind')} />
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs={12} md={6}>
          <SearchSelect label="page.accProjects.select.responsible" name="responsibleId" inputValue={Number(responsibleId)} options={listUsers} onChange={onInputChange} isDisabled={disabled}
            invalid={!!error('responsibleId')} feedbackText={error('responsibleId')} />
        </Colxx>
        <Colxx xxs={12} md={6}>
          <SearchSelect label="page.accProjects.select.costCtaCode" name="costCtaCode" inputValue={costCtaCode} options={listAccounts} onChange={onInputChange} isDisabled={disabled}
            invalid={!!error('costCtaCode')} feedbackText={error('costCtaCode')} />
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs={12} sm={6} md={3}>
          <DateCalendar name="startDate" label="page.accProjects.input.startDate" value={startDate} onChange={onInputChange} disabled={disabled} feedbackText={error('startDate')} />
        </Colxx>
        <Colxx xxs={12} sm={6} md={3}>
          <InputField name="budgetAmount" label="page.accProjects.input.budgetAmount" value={budgetAmount} onChange={onInputChange} type="number" min="0" step="0.01" disabled={disabled}
            invalid={!!error('budgetAmount')} feedbackText={error('budgetAmount')} />
        </Colxx>
        {saved && (
          <>
            <Colxx xxs={12} sm={4} md={2}>
              <div className="mb-1 mt-1 small text-muted">{intl.formatMessage({ id: 'page.accProjects.input.phase' })}</div>
              <Badge color={PHASE_COLOR[phase] || 'info'} pill>{intl.formatMessage({ id: PHASE_TEXT[phase] || PHASE_TEXT.ABIERTO })}</Badge>
            </Colxx>
            <Colxx xxs={12} sm={4} md={2}>
              <div className="mb-1 mt-1 small text-muted">{intl.formatMessage({ id: 'page.accProjects.input.closeDate' })}</div>
              <strong>{closeDate || '-'}</strong>
            </Colxx>
            <Colxx xxs={12} sm={4} md={2}>
              <div className="mb-1 mt-1 small text-muted">{intl.formatMessage({ id: 'page.accProjects.input.total' })}</div>
              <strong>{formatNumber(Number(total) || 0, 'L. ')}</strong>
            </Colxx>
          </>
        )}
      </Row>
      <Row>
        <Colxx xxs={12}>
          <InputField name="description" label="page.accProjects.input.description" value={description} onChange={onInputChange} type="textarea" rows={3} disabled={disabled}
            invalid={!!error('description')} feedbackText={error('description')} />
        </Colxx>
      </Row>
      <DefaultCostCenters defaults={defaultCenters} disabled={disabled} />
    </>
  );
};

export default ProjectDetail;
