import { Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { SimpleSelect } from '@Components/simpleSelect';
import { InputField } from '@Components/inputFields';
import DateCalendar from '@Components/dateCalendar';
import { ContainerWithLabel } from '@Components/containerWithLabel';

const VALUE_FEEDBACK = {
  mismatch: 'page.transfers.msg.valueMismatch',
  noBankLine: 'page.transfers.msg.noBankLine'
};

export const UseTransfersForm = (props) => {
  const {
    formStateIndex, onInputChangeIndex, listDocto, listBanks, listProvider, listCurrencyName, listAccountTypes,
    formValidationIndex, sendForm, valueStatus
  } = props;

  const {
    id, documentCode, documentId, bankCode, bankAccountName, providerId, providerName, date, value, valueUsd, exchangeRate,
    currencyName, checkNumber, referenceCode, benefRtn, accountType, benefBankName, benefAccountNumber, benefPhone
  } = formStateIndex;

  const { dateValid, bankCodeValid, providerNameValid, documentCodeValid } = formValidationIndex;

  return (
    <>
      <Row className='mb-3'>
        <Colxx xxs="12" sm="12" md="12" lg="8">
          <Row>
            <Colxx xxs="12" xs="7" md="8">
              {/* Se elige al crear; el back numera con él y no cambia al editar */}
              <SearchSelect
                name="documentCode"
                inputValue={documentCode}
                onChange={onInputChangeIndex}
                label="select.documentId"
                options={listDocto}
                isClearable={false}
                isDisabled={id > 0}
                invalid={sendForm && !!documentCodeValid}
                feedbackText={sendForm && documentCodeValid || null}
              />
            </Colxx>
            <Colxx xxs="12" xs="5" md="4">
              <InputField
                name="documentId"
                value={Number(documentId) > 0 ? documentId : ''}
                label="page.checks.input.documentNumber"
                type="text"
                disabled
              />
            </Colxx>
            <Colxx xxs="12" md="6">
              <SearchSelect
                name="bankCode"
                inputValue={bankCode}
                onChange={onInputChangeIndex}
                label="select.bankCode"
                options={listBanks}
                invalid={sendForm && !!bankCodeValid}
                feedbackText={sendForm && bankCodeValid || null}
              />
            </Colxx>
            <Colxx xxs="6" md="3">
              <InputField
                name="bankAccountName"
                value={bankAccountName}
                onChange={onInputChangeIndex}
                label="input.numberAccount"
                type="text"
                disabled
              />
            </Colxx>
            <Colxx xxs="6" md="3">
              <InputField
                name="checkNumber"
                value={checkNumber}
                onChange={onInputChangeIndex}
                label="page.transfers.input.numberTransfer"
                type="text"
                disabled
              />
            </Colxx>
            <Colxx xxs="12" md="6">
              <SearchSelect
                name="providerId"
                inputValue={providerId}
                onChange={onInputChangeIndex}
                label="page.transfers.select.payOrder"
                options={listProvider}
              />
            </Colxx>
            <Colxx xxs="12" md="6">
              <InputField
                name="providerName"
                value={providerName}
                onChange={onInputChangeIndex}
                label="page.transfers.input.beneficiary"
                type="text"
                invalid={sendForm && !!providerNameValid}
                feedbackText={sendForm && providerNameValid || null}
              />
            </Colxx>
            <Colxx xxs="12">
              {/* Los datos bancarios del beneficiario salen en el comprobante impreso ("Datos Bancarios"). */}
              <ContainerWithLabel label="page.transfers.title.beneficiaryBank">
                <Row>
                  <Colxx xxs="12" md="7">
                    <InputField
                      name="benefBankName"
                      value={benefBankName}
                      onChange={onInputChangeIndex}
                      label="page.transfers.input.benefBankName"
                      type="text"
                      maxLength={100}
                    />
                  </Colxx>
                  <Colxx xxs="12" md="5">
                    <InputField
                      name="benefAccountNumber"
                      value={benefAccountNumber}
                      onChange={onInputChangeIndex}
                      label="page.transfers.input.benefAccountNumber"
                      type="text"
                      maxLength={30}
                    />
                  </Colxx>
                  <Colxx xxs="12" md="4">
                    <SimpleSelect
                      name="accountType"
                      value={accountType}
                      label="page.transfers.select.accountType"
                      onChange={onInputChangeIndex}
                      options={listAccountTypes}
                    />
                  </Colxx>
                  <Colxx xxs="6" md="4">
                    <InputField
                      name="benefRtn"
                      value={benefRtn}
                      onChange={onInputChangeIndex}
                      label="page.transfers.input.rtn"
                      type="text"
                      maxLength={20}
                    />
                  </Colxx>
                  <Colxx xxs="6" md="4">
                    <InputField
                      name="benefPhone"
                      value={benefPhone}
                      onChange={onInputChangeIndex}
                      label="page.transfers.input.benefPhone"
                      type="text"
                      maxLength={20}
                    />
                  </Colxx>
                </Row>
              </ContainerWithLabel>
            </Colxx>
            <Colxx xxs="12" xs="12" md="12">
              <InputField
                name="referenceCode"
                value={referenceCode}
                onChange={onInputChangeIndex}
                label="page.transfers.input.referenceCode"
                type="text"
              />
            </Colxx>
          </Row>
        </Colxx>
        <Colxx xxs="12" xs="12" sm="12" md="12" lg="4">
          <Row>
            <Colxx xxs="12" sm="6" lg="12">
              <DateCalendar
                name="date"
                value={date}
                onChange={onInputChangeIndex}
                label="select.date"
                invalid={sendForm && !!dateValid}
                feedbackText={sendForm && dateValid || null}
              />
            </Colxx>
            <Colxx xxs="12" sm="6" lg="12">
              <InputField
                name="value"
                value={value}
                onChange={onInputChangeIndex}
                label="input.valueLps"
                type="text"
                feedbackText={VALUE_FEEDBACK[valueStatus] || null}
              />
            </Colxx>
            <Colxx xxs="12" sm="6" lg="12">
              <InputField
                name="valueUsd"
                value={valueUsd}
                onChange={onInputChangeIndex}
                label="input.valueUsd"
                type="text"
              />
            </Colxx>
            <Colxx xxs="12" sm="6" lg="12">
              <InputField
                name="exchangeRate"
                value={exchangeRate}
                onChange={onInputChangeIndex}
                label="input.rateExchange"
                type="text"
              />
            </Colxx>
            <Colxx xxs="12" sm="6" lg="12">
              <SimpleSelect
                name="currencyName"
                value={currencyName}
                label="page.transfers.select.typeCurrency"
                onChange={onInputChangeIndex}
                options={listCurrencyName}
              />
            </Colxx>
          </Row>
        </Colxx>
      </Row>
    </>
  )
}
