import { Row } from 'reactstrap'
import { Colxx } from '@Components/common/CustomBootstrap'
import SearchSelect from '@Components/SearchSelect/SearchSelect'
import ProjectRubroSelect from '@Components/projectRubro/ProjectRubroSelect';
import DateCalendar from '@Components/dateCalendar'
import { InputField } from '@Components/inputFields'
import { ContainerWithLabel } from '@Components/containerWithLabel'
import { SimpleSelect } from '@Components/simpleSelect'
import { useFormTransfers } from '../transferToStores/useFormTransfers'
import { localToday } from './requisitionRules'
import { useIntl } from 'react-intl';

const APPLY_TO_OPTIONS = [
  { id: 'Inventario', name: 'Inventario' },
  { id: 'Costo', name: 'Costo' },
  { id: 'Gasto', name: 'Gasto' }
]

const FormRequisitions = ({documentId, documentCode, sourceStoreId, originCtaCode, assignStoreId, assignCtaCode, applyTo, workOrderId, rubroId, date, physicalNumber, listDocuments, listStores, listDestinations, listProjects, onInputChange, formValidation, sendForm, listAccounts, onBulkForm, disabled, isProcessed, isVoided, pdaNumber}) => {
  const intl = useIntl();

  const {documentCodeValid, sourceStoreIdValid, assignStoreIdValid, dateValid, physicalNumberValid, applyToValid} = formValidation;

  const {onStoreChange, onDestinationChange, onApplyToChange} = useFormTransfers({onBulkForm, listStores: [...listStores, ...listDestinations]});

  return (
    <Row>
      <Colxx className="order-xs-2 order-sm-1" xxs="12" sm="8" lg="9">
        <Row>
          <Colxx xxs="12" md="8" xl="9">
            <SearchSelect
              label='select.documentCode'
              name='documentCode'
              inputValue={documentCode}
              options={listDocuments}
              onChange={onInputChange}
              isDisabled={disabled}
              invalid={sendForm && !!documentCodeValid}
              feedbackText={sendForm && (documentCodeValid || null)}
            />
          </Colxx>
          <Colxx xxs="12" md="4" xl="3">
            <InputField
              label="input.documentId"
              name="documentId"
              value={documentId}
              disabled
            />
          </Colxx>
          <Colxx xxs="12">
            <ContainerWithLabel label="select.storeId">
              <Row>
                <Colxx xxs="12" lg="5">
                  <SearchSelect
                    label='select.storeId'
                    name='sourceStoreId'
                    inputValue={sourceStoreId}
                    options={listStores}
                    onChange={onStoreChange}
                    isDisabled={disabled}
                    invalid={sendForm && !!sourceStoreIdValid}
                    feedbackText={sendForm && (sourceStoreIdValid || null)}
                  />
                </Colxx>
                <Colxx xxs="12" lg="7">
                  <SearchSelect
                    label='select.accountId'
                    name='originCtaCode'
                    inputValue={originCtaCode}
                    options={listAccounts}
                    onChange={onInputChange}
                    isDisabled
                  />
                </Colxx>
              </Row>
            </ContainerWithLabel>
          </Colxx>
          <Colxx xxs="12">
            <ContainerWithLabel label="select.destinationId">
              <Row>
                <Colxx xxs="12" lg="5">
                  <SearchSelect
                    label="select.destinationId"
                    name="assignStoreId"
                    inputValue={assignStoreId}
                    options={listDestinations}
                    onChange={(e) => onDestinationChange(e, applyTo)}
                    isDisabled={disabled}
                    invalid={sendForm && !!assignStoreIdValid}
                    feedbackText={sendForm && (assignStoreIdValid || null)}
                  />
                </Colxx>
                <Colxx xxs="12" lg="7">
                  <SearchSelect
                    label='select.accountId'
                    name='assignCtaCode'
                    inputValue={assignCtaCode}
                    options={listAccounts}
                    onChange={onInputChange}
                    isDisabled
                  />
                </Colxx>
              </Row>
            </ContainerWithLabel>
          </Colxx>
        </Row>
      </Colxx>
      <Colxx className="order-xs-1 order-sm-2" xxs="12" sm="4" lg="3">
        <Row>
          <Colxx xxs="12" xs="6" sm="12">
            <DateCalendar
              name="date"
              label='select.date'
              value={date}
              onChange={onInputChange}
              disabled={disabled}
              maxDate={localToday()}
              invalid={sendForm && !!dateValid}
              feedbackText={sendForm && (dateValid || null)}
            />
          </Colxx>
          <Colxx xxs="12" xs="6" sm="12">
            <InputField
              name="physicalNumber"
              label='page.transfersToStores.input.numPhysical'
              value={physicalNumber}
              onChange={onInputChange}
              type="text"
              disabled={disabled}
              invalid={sendForm && !!physicalNumberValid}
              feedbackText={sendForm && (physicalNumberValid || null)}
            />
          </Colxx>
          <Colxx xxs="12" xs="6" sm="12">
            <SimpleSelect
              label="page.requisitions.select.applyId"
              name="applyTo"
              value={applyTo}
              onChange={(e) => onApplyToChange(e, assignStoreId)}
              options={APPLY_TO_OPTIONS}
              disabled={disabled}
              invalid={sendForm && !!applyToValid}
              feedbackText={sendForm && (applyToValid || null)}
            />
          </Colxx>
          <Colxx xxs="12" xs="6" sm="12">
            <SearchSelect
              label="page.requisitions.select.projectId"
              name="workOrderId"
              inputValue={Number(workOrderId) || 0}
              options={listProjects}
              onChange={onInputChange}
              isDisabled={disabled}
            />
            {Number(workOrderId) > 0 && (
              <small className="text-muted d-block mb-2">{intl.formatMessage({ id: 'page.requisitions.projectNotice' })}</small>
            )}
          </Colxx>
          <Colxx xxs="12" xs="6" sm="12">
            <ProjectRubroSelect workOrderId={workOrderId} rubroId={rubroId} onChange={onInputChange} isDisabled={disabled} />
          </Colxx>
          {isVoided && (
            <Colxx xxs="12">
              <span className="text-danger fw-bold">
                <i className="bi bi-x-octagon-fill" /> {intl.formatMessage({ id: "page.creditNotesProv.status.voided" })}
              </span>
            </Colxx>
          )}
          {!isVoided && isProcessed && (
            <Colxx xxs="12">
              <span className="text-success">
                <i className="bi bi-check-circle-fill" /> {intl.formatMessage({ id: "page.creditNotesProv.status.processed" })} #{pdaNumber}
              </span>
            </Colxx>
          )}
        </Row>
      </Colxx>
    </Row>
  )
}

export default FormRequisitions