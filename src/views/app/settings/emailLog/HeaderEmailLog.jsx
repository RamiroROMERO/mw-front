import { Button, Row } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import { InputField } from '@Components/inputFields';
import { SimpleSelect } from '@Components/simpleSelect';
import { IntlMessages } from '@Helpers/Utils';
import { DOCUMENT_TYPES, RESULTS } from './emailLogRules';

const HeaderEmailLog = ({ dateStart, dateEnd, documentType, result, to, onInputChange, fnSearch }) => {
  const intl = useIntl();
  const options = (labels) => Object.entries(labels).map(([id, label]) => ({ id, name: intl.formatMessage({ id: label }) }));
  return (
    <>
      <Row>
        <Colxx xxs="12" md="6" lg="3">
          <DateCalendar name="dateStart" label="page.emailLog.input.dateStart" value={dateStart} onChange={onInputChange} />
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <DateCalendar name="dateEnd" label="page.emailLog.input.dateEnd" value={dateEnd} onChange={onInputChange} />
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <SimpleSelect name="documentType" label="page.emailLog.input.documentType" value={documentType} onChange={onInputChange} options={options(DOCUMENT_TYPES)} />
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <SimpleSelect name="result" label="page.emailLog.input.result" value={result} onChange={onInputChange} options={options(RESULTS)} />
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12" md="6" lg="6">
          <InputField name="to" label="page.emailLog.input.to" value={to} onChange={onInputChange} maxLength={200} />
        </Colxx>
        <Colxx xxs="12" md="6" lg="6" className="div-action-button-container">
          <Button color="primary" onClick={fnSearch}>
            <i className="bi bi-search" /> {IntlMessages('button.search')}
          </Button>
        </Colxx>
      </Row>
    </>
  );
};

export default HeaderEmailLog;
