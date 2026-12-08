import { Badge, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import { Checkbox } from '@Components/checkbox';
import { SimpleSelect } from '@Components/simpleSelect';
import { InputLabel } from '@Components/inputLabel/InputLabel';
import { Input } from 'reactstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import DefaultCostCenters from '@Components/costCenter/DefaultCostCenters';
import { formatNumber } from '@Helpers/Utils';
import { useIntl } from 'react-intl';
import { companyDateCode, formatCompanyDate } from '@Helpers/companyDate';
import { KINDS, MAX_NAME, PHASE_COLOR, PHASE_TEXT, kindOptions, taxOptions } from './projectRules';

// Formulario de Proyectos (Órdenes de Trabajo). `feedbackText` recibe la CLAVE de traducción (el componente la traduce). Un proyecto Cerrado o Anulado se ve en solo lectura.
const ProjectDetail = ({ formState, onInputChange, errors, sendForm, listAccounts, listUsers, listCustomers = [], defaultCenters, editable, saved, contractLocked = false }) => {
  const intl = useIntl();
  const { name, description, kind, costCtaCode, responsibleId, startDate, budgetAmount, budgetAlertPercent, budgetControl, warrantyMonths, phase, closeDate, total, customerId, contractAmount, advanceAmount, retentionPercent, taxPercent, incomeCtaCode, advanceCtaCode, retentionCtaCode, wipAssetCtaCode, wipLiabilityCtaCode } = formState;
  const error = (field) => (sendForm ? errors[field] : undefined);
  const disabled = !editable;
  const isExternal = Number(kind) === KINDS.EXTERNAL;
  const contractDisabled = disabled || contractLocked;

  return (
    <>
      <Row>
        <Colxx xxs={12} lg={7}>
          <InputField name="name" label="page.accProjects.input.name" value={name} onChange={onInputChange} type="text" maxLength={MAX_NAME} disabled={disabled}
            invalid={!!error('name')} feedbackText={error('name')} />
          <SearchSelect label="page.accProjects.select.responsible" name="responsibleId" inputValue={Number(responsibleId)} options={listUsers} onChange={onInputChange} isDisabled={disabled}
            invalid={!!error('responsibleId')} feedbackText={error('responsibleId')} />
          <SearchSelect label="page.accProjects.select.costCtaCode" name="costCtaCode" inputValue={costCtaCode} options={listAccounts} onChange={onInputChange} isDisabled={disabled}
            invalid={!!error('costCtaCode')} feedbackText={error('costCtaCode')} />
          <InputField name="description" label="page.accProjects.input.description" value={description} onChange={onInputChange} type="textarea" rows={4} disabled={disabled}
            invalid={!!error('description')} feedbackText={error('description')} />
        </Colxx>
        <Colxx xxs={12} lg={5}>
          <Row>
            <Colxx xxs={12} md={saved ? 6 : 12}>
              <SimpleSelect name="kind" label="page.accProjects.select.kind" value={kind} onChange={onInputChange} options={kindOptions((id) => intl.formatMessage({ id }))} disabled={disabled}
                invalid={!!error('kind')} feedbackText={error('kind')} />
              <DateCalendar name="startDate" label="page.accProjects.input.startDate" value={startDate} onChange={onInputChange} disabled={disabled} feedbackText={error('startDate')} />
              <InputField name="budgetAmount" label="page.accProjects.input.budgetAmount" value={budgetAmount} onChange={onInputChange} type="number" min="0" step="0.01" disabled={disabled}
                invalid={!!error('budgetAmount')} feedbackText={error('budgetAmount')} />
              <InputField name="budgetAlertPercent" label="page.accProjects.input.budgetAlertPercent" value={budgetAlertPercent} onChange={onInputChange} type="number" min="0" max="100" step="1" disabled={disabled}
                invalid={!!error('budgetAlertPercent')} feedbackText={error('budgetAlertPercent')} />
              <Checkbox label="page.accProjects.input.budgetControl" name="budgetControl" value={budgetControl} onChange={onInputChange} disabled={disabled} />
            </Colxx>
            {saved && (
              <Colxx xxs={12} md={6}>
                <Card className="mb-3 border" style={{ borderRadius: '0.2rem', boxShadow: 'none' }}>
                  <CardBody className="p-3">
                    <h6 className="mb-3">{intl.formatMessage({ id: 'page.accProjects.card.status' })}</h6>
                    <div className="mb-1 small text-muted">{intl.formatMessage({ id: 'page.accProjects.input.phase' })}</div>
                    <div className="mb-3"><Badge color={PHASE_COLOR[phase] || 'info'} pill>{intl.formatMessage({ id: PHASE_TEXT[phase] || PHASE_TEXT.ABIERTO })}</Badge></div>
                    <div className="mb-1 small text-muted">{intl.formatMessage({ id: 'page.accProjects.input.closeDate' })}</div>
                    <div className="mb-3"><strong>{formatCompanyDate(closeDate, companyDateCode()) || '-'}</strong></div>
                    <div className="mb-1 small text-muted">{intl.formatMessage({ id: 'page.accProjects.input.total' })}</div>
                    <div><strong>{formatNumber(Number(total) || 0, 'L. ')}</strong></div>
                  </CardBody>
                </Card>
              </Colxx>
            )}
          </Row>
        </Colxx>
      </Row>
      {isExternal && (
        <>
          <hr />
          <h6 className="mb-3">{intl.formatMessage({ id: 'page.accProjects.contract.title' })}</h6>
          {contractLocked && <div className="alert alert-info py-2">{intl.formatMessage({ id: 'page.accProjects.contract.locked' })}</div>}
          <Row>
            <Colxx xxs={12} lg={7}>
              <SearchSelect label="page.accProjects.contract.customer" name="customerId" inputValue={Number(customerId) || 0} options={listCustomers} onChange={onInputChange} isDisabled={contractDisabled}
                invalid={!!error('customerId')} feedbackText={error('customerId')} />
              {[['incomeCtaCode', incomeCtaCode, 'page.accProjects.contract.incomeAccount', contractDisabled], ['advanceCtaCode', advanceCtaCode, 'page.accProjects.contract.advanceAccount', contractDisabled],
                ['retentionCtaCode', retentionCtaCode, 'page.accProjects.contract.retentionAccount', contractDisabled], ['wipAssetCtaCode', wipAssetCtaCode, 'page.accProjects.wip.assetAccount', disabled],
                ['wipLiabilityCtaCode', wipLiabilityCtaCode, 'page.accProjects.wip.liabilityAccount', disabled]].map(([field, value, label, off]) => (
                <SearchSelect key={field} label={label} name={field} inputValue={value} options={listAccounts} onChange={onInputChange} isDisabled={off}
                  invalid={!!error(field)} feedbackText={error(field)} />
              ))}
            </Colxx>
            <Colxx xxs={12} lg={5}>
              <InputField name="contractAmount" label="page.accProjects.contract.amount" value={contractAmount} onChange={onInputChange} type="number" min="0" step="0.01" disabled={contractDisabled}
                invalid={!!error('contractAmount')} feedbackText={error('contractAmount')} />
              <InputField name="advanceAmount" label="page.accProjects.contract.advance" value={advanceAmount} onChange={onInputChange} type="number" min="0" step="0.01" disabled={contractDisabled}
                invalid={!!error('advanceAmount')} feedbackText={error('advanceAmount')} />
              <InputField name="retentionPercent" label="page.accProjects.contract.retention" value={retentionPercent} onChange={onInputChange} type="number" min="0" max="100" step="0.01" disabled={contractDisabled}
                invalid={!!error('retentionPercent')} feedbackText={error('retentionPercent')} />
              <InputLabel label="page.accProjects.contract.tax" feedbackText={error('taxPercent')}>
                <Input className="form-control" bsSize="sm" name="taxPercent" type="select" value={taxPercent === '' || taxPercent === null || taxPercent === undefined ? 0 : Number(taxPercent)} onChange={onInputChange}
                  disabled={contractDisabled} invalid={!!error('taxPercent')} style={{ boxShadow: '0 0 5px rgba(0, 0, 0, 0.1)' }}>
                  {taxOptions(taxPercent).map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
                </Input>
              </InputLabel>
              <InputField name="warrantyMonths" label="page.accProjects.contract.warrantyMonths" value={warrantyMonths} onChange={onInputChange} type="number" min="0" max="120" step="1" disabled={disabled}
                invalid={!!error('warrantyMonths')} feedbackText={error('warrantyMonths')} />
            </Colxx>
          </Row>
        </>
      )}
      <DefaultCostCenters defaults={defaultCenters} disabled={disabled} />
    </>
  );
};

export default ProjectDetail;
