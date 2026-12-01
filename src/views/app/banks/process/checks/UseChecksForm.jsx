import { Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { SimpleSelect } from '@Components/simpleSelect';
import { InputField } from '@Components/inputFields';
import DateCalendar from '@Components/dateCalendar';

export const UseChecksForm = (props) => {
  const { formStateIndex, onInputChangeIndex, listBanks, listProvider, listCurrencyName, formValidationIndex, sendForm } = props;

  const { document, documentId, bankCode, bankAccountName, providerId, providerName, date, value, valueUsd, exchangeRate, currencyName, checkNumber, referenceCode, city, requestId } = formStateIndex;

  const { dateValid, bankCodeValid, providerNameValid } = formValidationIndex;

  return (
    <>
      <Row className='mb-3'>
        <Colxx xxs="12" sm="12" md="12" lg="8">
          <Row>
            <Colxx xxs="12" xs="7" md="8">
              <InputField
                name="document"
                value={document}
                label="select.documentId"
                type="text"
                disabled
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
                label="input.numberCheck"
                type="text"
              />
            </Colxx>
            <Colxx xxs="12" md="6">
              <SearchSelect
                name="providerId"
                inputValue={providerId}
                onChange={onInputChangeIndex}
                label="page.checks.select.payOrder"
                options={listProvider}
              />
            </Colxx>
            <Colxx xxs="12" md="6">
              <InputField
                name="providerName"
                value={providerName}
                onChange={onInputChangeIndex}
                label="page.checks.input.beneficiary"
                type="text"
                invalid={sendForm && !!providerNameValid}
                feedbackText={sendForm && providerNameValid || null}
              />
            </Colxx>
            <Colxx xxs="12" md="4">
              <InputField
                name="referenceCode"
                value={referenceCode}
                onChange={onInputChangeIndex}
                label="page.checks.input.referenceCode"
                type="text"
              />
            </Colxx>
            <Colxx xxs="12" sm="6" md="4">
              <InputField
                name="city"
                value={city}
                onChange={onInputChangeIndex}
                label="page.checks.select.cityId"
                type="text"
                maxLength={50}
              />
            </Colxx>
            <Colxx xxs="12" sm="6" md="4">
              <InputField
                name="requestId"
                value={Number(requestId) > 0 ? requestId : ''}
                label="page.checks.imput.recuestId"
                type="text"
                disabled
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
                disabled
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
                label="page.checks.select.typeCurrency"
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
