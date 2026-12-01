import { Button, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import { IntlMessages } from '@Helpers/Utils';

const HeaderReport = ({ date, errors = {}, sendForm = false, onInputChange, fnSearch, fnPrint, fnExportXlsx, fnOpenReports }) => {
  return (
    <>
      <Row>
        <Colxx xxs="12" md="6" lg="3">
          <DateCalendar
            name="date"
            label="page.accountsToPay.input.date"
            value={date}
            onChange={onInputChange}
            feedbackText={sendForm ? errors.date : ''}
          />
        </Colxx>
        <Colxx xxs="12" md="6" lg="3" className="d-flex justify-content-start align-items-start pt-4 mb-3">
          <Button color="primary" onClick={fnSearch}>
            <i className="bi bi-arrow-repeat" /> {IntlMessages('button.update')}
          </Button>
        </Colxx>
      </Row>
      <hr className="mt-0" />
      <Row>
        <Colxx xxs="12" className="d-flex justify-content-end gap-2">
          <Button color="secondary" onClick={fnPrint}>
            <i className="iconsminds-printer" /> {IntlMessages('button.print')}
          </Button>
          <Button color="secondary" onClick={fnExportXlsx}>
            <i className="bi bi-file-earmark-excel" /> {IntlMessages('button.exportXls')}
          </Button>
          <Button color="secondary" onClick={fnOpenReports}>
            <i className="bi bi-file-earmark-bar-graph" /> {IntlMessages('page.accountsToPay.button.reports')}
          </Button>
        </Colxx>
      </Row>
    </>
  );
}

export default HeaderReport;
