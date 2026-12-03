import { Button, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import { InputField } from '@Components/inputFields';
import { SimpleSelect } from '@Components/simpleSelect';
import { IntlMessages } from '@Helpers/Utils';

const HeaderHistory = ({ table, id, keyField, dateStart, dateEnd, options, errors = {}, sendForm = false, onInputChange, fnSearch }) => (
  <>
    <Row>
      <Colxx xxs="12" md="6" lg="4">
        <SimpleSelect
          name="table"
          label="page.changeHistory.input.table"
          value={table}
          onChange={onInputChange}
          options={options}
          getOptionValue={(o) => o.id}
          getOptionLabel={(o) => o.name}
          feedbackText={sendForm ? errors.table : ''}
        />
      </Colxx>
      <Colxx xxs="12" md="6" lg="3">
        <InputField name="id" label="page.changeHistory.input.id" value={id} onChange={onInputChange} maxLength={40} feedbackText={sendForm ? errors.id : ''} />
      </Colxx>
      <Colxx xxs="12" md="6" lg="2">
        <DateCalendar name="dateStart" label="page.changeHistory.input.dateStart" value={dateStart} onChange={onInputChange} feedbackText={sendForm ? errors.dateStart : ''} />
      </Colxx>
      <Colxx xxs="12" md="6" lg="3">
        <DateCalendar name="dateEnd" label="page.changeHistory.input.dateEnd" value={dateEnd} onChange={onInputChange} feedbackText={sendForm ? errors.dateEnd : ''} />
      </Colxx>
    </Row>
    <Row>
      <Colxx xxs="12" md="6" lg="4">
        <InputField name="keyField" label="page.changeHistory.input.keyField" value={keyField} onChange={onInputChange} maxLength={40} feedbackText={sendForm ? errors.keyField : ''} />
      </Colxx>
      <Colxx xxs="12" md="6" lg="8" className="div-action-button-container">
        <Button color="primary" onClick={fnSearch}>
          <i className="bi bi-search" /> {IntlMessages('button.search')}
        </Button>
      </Colxx>
    </Row>
  </>
);

export default HeaderHistory;
