import { Colxx } from '@Components/common/CustomBootstrap'
import { InputField } from '@Components/inputFields'
import { SimpleSelect } from '@Components/simpleSelect'
import { Form, Row } from 'reactstrap'
import SearchSelect from '@Components/SearchSelect/SearchSelect'
import ProjectRubroSelect from '@Components/projectRubro/ProjectRubroSelect';
// import ReactInputMask from 'react-input-mask';
import DateCalendar from '@Components/dateCalendar'
import { RadioGroup } from '@Components/radioGroup'
import { ContainerWithLabel } from '@Components/containerWithLabel'
import { useIntl } from 'react-intl'
import { validInt } from '@Helpers/Utils'
import { isFieldLocked } from './purchaseProcessingRules'
import { isDirectPurchase } from './purchaseRules'

const FormPurchase = ({ documentId, documentCode, storeId, workOrderId, rubroId, expenseCtaCode, listProjects, listAccounts, providerId, paymentTypeId, cai, invoiceNumber, date, dateOut, requestedBy, purchaseOrderId,
  typeFp, listDocuments, listStores, listProviders, listPaymentTypes, onInputChange, setBulkForm, formValidation, sendForm, processing }) => {

  const { documentCodeValid, providerIdValid, caiValid, invoiceNumberValid, storeIdValid, paymentTypeIdValid, dateValid, dateOutValid, typeFpValid } = formValidation;
  const intl = useIntl();
  const isCash = validInt(typeFp) === 1;
  const isDirect = isDirectPurchase({ workOrderId, expenseCtaCode });
  // SPEC v2-29-sr: en una compra procesada los campos contables se deshabilitan; quedan editables el CAI y el solicitante.
  const locked = (field) => isFieldLocked(processing, field);

  const onProviderChange = e => {
    const filterProv = listProviders.find(item => item.value === validInt(e.target.value));

    const newProv = {
      providerType: filterProv ? filterProv.providerType : 0,
      providerId: e.target.value,
      cai: filterProv ? filterProv.cai : ''
    }
    setBulkForm(newProv);
  }

  return (
    <Form className='mt-3'>
      <Row>
        <Colxx xxs="12" lg="6">
          <ContainerWithLabel label="page.purchases.title.providerData">
            <Row>
              <Colxx xxs="12">
                <SearchSelect
                  label='page.purchases.input.providerIdRequired'
                  name='providerId'
                  inputValue={providerId}
                  options={listProviders}
                  onChange={onProviderChange}
                  isDisabled={locked('providerId')}
                  invalid={sendForm && !!providerIdValid}
                  feedbackText={sendForm && (providerIdValid || null)}
                />
              </Colxx>
              <Colxx xxs="12">
                <InputField
                  name="cai"
                  label='page.purchases.input.cai'
                  value={cai}
                  onChange={onInputChange}
                  type="text"
                  mask="******-******-******-******-******-**"
                  maskChar=" "
                  maxLength={50}
                  invalid={sendForm && !!caiValid}
                  feedbackText={sendForm && (caiValid || null)}
                />
              </Colxx>
              <Colxx xxs="12">
                <InputField
                  name="invoiceNumber"
                  label='page.purchases.input.invoiceNumberRequired'
                  value={invoiceNumber}
                  onChange={onInputChange}
                  type="text"
                  mask="***-***-**-********"
                  maskChar=" "
                  maxLength={40}
                  disabled={locked('invoiceNumber')}
                  invalid={sendForm && !!invoiceNumberValid}
                  feedbackText={sendForm && (invoiceNumberValid || null)}
                />
              </Colxx>
              <Colxx xxs="6">
                <DateCalendar
                  name="date"
                  label="page.purchases.input.invoiceDateRequired"
                  value={date}
                  onChange={onInputChange}
                  disabled={locked('date')}
                  invalid={sendForm && !!dateValid}
                  feedbackText={sendForm && (dateValid || null)}
                />
              </Colxx>
              <Colxx xxs="6">
                <DateCalendar
                  name="dateOut"
                  label="page.purchases.input.invoiceDue"
                  value={dateOut}
                  onChange={onInputChange}
                  disabled={isCash || locked('dateOut')}
                  invalid={sendForm && !!dateOutValid}
                  feedbackText={sendForm && (dateOutValid || null)}
                />
              </Colxx>
              <Colxx xxs="12">
                <RadioGroup
                  label="page.purchases.radio.typePurchaseRequired"
                  name="typeFp"
                  value={typeFp}
                  onChange={onInputChange}
                  options={[
                    { id: 1, label: 'page.purchases.radio.cash', disabled: locked('typeFp') },
                    { id: 2, label: 'page.purchases.radio.credit', disabled: locked('typeFp') }
                  ]}
                  display='flex'
                  invalid={sendForm && !!typeFpValid}
                  feedbackText={sendForm && (typeFpValid || null)}
                />
                {/* RadioGroup no pinta su feedbackText */}
                {sendForm && typeFpValid && (<div className="invalid-feedback d-block mb-2">{intl.formatMessage({ id: typeFpValid })}</div>)}
              </Colxx>
            </Row>
          </ContainerWithLabel>
        </Colxx>
        <Colxx xxs="12" lg="6">
          <ContainerWithLabel label="page.purchases.title.documentData">
            <Row>
              <Colxx xxs="12" md="8">
                <SearchSelect
                  label='page.purchases.input.documentRequired'
                  name='documentCode'
                  inputValue={documentCode}
                  options={listDocuments}
                  onChange={onInputChange}
                  invalid={sendForm && !!documentCodeValid}
                  feedbackText={sendForm && (documentCodeValid || null)}
                />
              </Colxx>
              <Colxx xxs="12" md="4">
                <InputField
                  name="documentId"
                  label='page.purchases.input.documentNumber'
                  value={documentId}
                  type="text"
                  disabled
                />
              </Colxx>
              <Colxx xxs="12">
                <SearchSelect
                  label="page.purchases.select.projectId"
                  name="workOrderId"
                  inputValue={Number(workOrderId) || 0}
                  options={listProjects}
                  onChange={onInputChange}
                  isDisabled={locked('workOrderId')}
                />
              </Colxx>
              <Colxx xxs="12">
                <ProjectRubroSelect workOrderId={workOrderId} rubroId={rubroId} onChange={onInputChange} isDisabled={locked('rubroId')} />
              </Colxx>
              {!(Number(workOrderId) > 0) && (
                <Colxx xxs="12">
                  <SearchSelect
                    label="page.purchases.select.expenseCtaCode"
                    name="expenseCtaCode"
                    inputValue={expenseCtaCode || ''}
                    options={listAccounts}
                    onChange={onInputChange}
                    isDisabled={locked('expenseCtaCode')}
                  />
                </Colxx>
              )}
              {isDirect && (
                <Colxx xxs="12">
                  <small className="text-muted d-block mb-2">{intl.formatMessage({ id: 'page.purchases.directNotice' })}</small>
                </Colxx>
              )}
              {!isDirect && (
              <Colxx xxs="12">
                <SimpleSelect
                  name="storeId"
                  label="page.purchases.input.storeIdRequired"
                  value={storeId}
                  onChange={onInputChange}
                  options={listStores}
                  disabled={locked('storeId')}
                  invalid={sendForm && !!storeIdValid}
                  feedbackText={sendForm && (storeIdValid || null)}
                />
              </Colxx>
              )}
              <Colxx xxs="12">
                <SearchSelect
                  label='page.purchases.select.paymentMethodRequired'
                  inputValue={paymentTypeId}
                  name='paymentTypeId'
                  options={listPaymentTypes}
                  onChange={onInputChange}
                  isDisabled={locked('paymentTypeId')}
                  invalid={sendForm && !!paymentTypeIdValid}
                  feedbackText={sendForm && (paymentTypeIdValid || null)}
                />
              </Colxx>
              <Colxx xxs="12" md="8">
                <InputField
                  name="requestedBy"
                  label='page.purchases.input.nameRequire'
                  value={requestedBy}
                  onChange={onInputChange}
                  type="text"
                  maxLength={50}
                />
              </Colxx>
              <Colxx xxs="12" md="4">
                <InputField
                  name="purchaseOrderId"
                  label='page.purchases.input.orderNumber'
                  value={purchaseOrderId}
                  onChange={onInputChange}
                  type="text"
                  disabled
                />
              </Colxx>
            </Row>
          </ContainerWithLabel>
        </Colxx>
      </Row>
    </Form>
  )
}

export default FormPurchase
