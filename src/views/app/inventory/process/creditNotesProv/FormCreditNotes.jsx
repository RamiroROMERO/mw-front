import { Row, Form } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { RadioGroup } from '@Components/radioGroup';
import { SimpleSelect } from '@Components/simpleSelect';
import { InputField } from '@Components/inputFields';
import { Checkbox } from '@Components/checkbox';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import { useIntl } from 'react-intl';
import { TYPE_OTHER } from './useCreditNotes';

const FormCreditNotes = (props) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const {
    documentCode, documentId, cai, numberCAI, date, providerId, typeId, typeOther, description,
    valueLps, pdaNumber, isMixed,
    listDocuments, listProviders,
    onInputChange, onProviderChange, onTypeChange, onMixedToggle,
    errors, sendForm, disabled, isVoided
  } = props;

  const documentCodeValid = errors.documentCode;
  const providerIdValid = errors.providerId;
  const caiValid = errors.cai;
  const numberCAIValid = errors.numberCAI;

  return (
    <Form>
      <Row>
        <Colxx xxs="12" xs="12" sm="8" md="8" lg="7">
          <Row>
            <Colxx xxs="12" sm="8">
              <SimpleSelect
                name="documentCode"
                label="page.creditNotesProv.select.typeDocument"
                value={documentCode}
                onChange={onInputChange}
                options={listDocuments}
                disabled={disabled}
                invalid={sendForm && !!documentCodeValid}
                feedbackText={sendForm && (documentCodeValid || null)}
              />
            </Colxx>
            <Colxx xxs="12" sm="4">
              <InputField
                value={documentId || ''}
                name="documentId"
                type="text"
                disabled
                label="page.creditNotesProv.input.internalNumber"
              />
            </Colxx>
          </Row>
          <Row>
            <Colxx xxs="12">
              <SearchSelect
                label="select.providerId"
                name="providerId"
                inputValue={providerId}
                onChange={onProviderChange}
                options={listProviders}
                isDisabled={disabled}
                invalid={sendForm && !!providerIdValid}
                feedbackText={sendForm && (providerIdValid || null)}
              />
            </Colxx>
          </Row>
          <Row>
            <Colxx xxs="12">
              <InputField
                value={cai}
                name="cai"
                type="text"
                onChange={onInputChange}
                disabled={disabled}
                label="page.creditNotesProv.input.fiscalNumber"
                invalid={sendForm && !!caiValid}
                feedbackText={sendForm && (caiValid || null)}
              />
            </Colxx>
            <Colxx xxs="12">
              <InputField
                value={numberCAI}
                name="numberCAI"
                type="text"
                onChange={onInputChange}
                disabled={disabled}
                label="page.creditNotesProv.input.numberCAI"
                invalid={sendForm && !!numberCAIValid}
                feedbackText={sendForm && (numberCAIValid || null)}
              />
            </Colxx>
          </Row>
          <Row>
            <Colxx xxs="12">
              <InputField
                value={description}
                name="description"
                onChange={onInputChange}
                type="textarea"
                label="input.observations"
                disabled={disabled}
              />
            </Colxx>
          </Row>
        </Colxx>
        <Colxx xxs="12" xs="12" sm="4" md="4" lg="3">
          <Row>
            <Colxx xxs="12">
              <DateCalendar
                value={date}
                disabled={disabled}
                name="date"
                label="select.date"
                onChange={onInputChange}
              />
            </Colxx>
            <Colxx xxs="12">
              <InputField
                value={valueLps}
                name="valueLps"
                type="text"
                disabled
                label="page.creditNotesProv.input.valueLps"
              />
            </Colxx>
            <Colxx xxs="12">
              <RadioGroup
                label="page.creditNotesProv.title.type"
                name="typeId"
                value={typeId}
                onChange={onTypeChange}
                options={[
                  { id: 1, label: 'page.creditNotesProv.radio.discount', disabled },
                  { id: 2, label: 'page.creditNotesProv.radio.cancellation', disabled },
                  { id: 3, label: 'page.creditNotesProv.radio.devolution', disabled },
                  { id: 4, label: 'page.creditNotesProv.radio.others', disabled }
                ]}
              />
            </Colxx>
            {typeId === TYPE_OTHER && (
              <Colxx xxs="12">
                <InputField
                  name="typeOther"
                  label="page.creditNotesProv.input.specifyOther"
                  value={typeOther}
                  onChange={onInputChange}
                  type="text"
                  disabled={disabled}
                />
              </Colxx>
            )}
            <Colxx xxs="12">
              <Checkbox
                onChange={onMixedToggle}
                type="checkbox"
                value={isMixed}
                name="isMixed"
                label="page.creditNotesProv.check.isMixed"
                disabled={disabled}
              />
            </Colxx>
            {isVoided && (
              <Colxx xxs="12">
                <span className="text-danger fw-bold">
                  <i className="bi bi-x-octagon-fill" /> {t("page.creditNotesProv.status.voided")}
                </span>
              </Colxx>
            )}
            {!isVoided && pdaNumber > 0 && (
              <Colxx xxs="12">
                <span className="text-success">
                  <i className="bi bi-check-circle-fill" /> {t("page.creditNotesProv.status.processed")} #{pdaNumber}
                </span>
              </Colxx>
            )}
          </Row>
        </Colxx>
      </Row>
    </Form>
  )
}
export default FormCreditNotes;
