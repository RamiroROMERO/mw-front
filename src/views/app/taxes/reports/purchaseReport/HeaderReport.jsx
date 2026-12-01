import { Button, Row } from 'reactstrap';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import { IntlMessages } from '@Helpers/Utils';

const HeaderReport = ({ dateStart, dateEnd, errors = {}, sendForm = false, onInputChange, fnSearchReport, fnPrint, fnExportDeclaration, fnExportPurchaseBook, fnExportImportBook }) => {
  return (
    <>
      <Row>
        <Colxx xxs="12" md="6" lg="3">
          <DateCalendar
            name="dateStart"
            label="select.dateStart"
            value={dateStart}
            onChange={onInputChange}
            invalid={sendForm && !!errors.dateStart}
            feedbackText={sendForm && errors.dateStart ? errors.dateStart : null}
          />
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <DateCalendar
            name="dateEnd"
            label="select.dateEnd"
            value={dateEnd}
            onChange={onInputChange}
            invalid={sendForm && !!errors.dateEnd}
            feedbackText={sendForm && errors.dateEnd ? errors.dateEnd : null}
          />
        </Colxx>
        <Colxx xxs="12" md="6" lg="3" className="d-flex align-items-start">
          <Button color="primary" className="mt-md-4" onClick={fnSearchReport}>
            <i className="bi bi-arrow-repeat" /> {IntlMessages("button.update")}
          </Button>
        </Colxx>
      </Row>
      <Separator className="mt-2 mb-3" />
      <Row>
        <Colxx xxs="12" className="div-action-button-container">
          <Button color="secondary" onClick={fnPrint}>
            <i className="iconsminds-printer" /> {IntlMessages("button.print")}
          </Button>
          <Button color="secondary" onClick={fnExportDeclaration}>
            <i className="bi bi-file-earmark-excel" /> {IntlMessages("page.taxPurchaseReport.button.exportDeclaration")}
          </Button>
          <Button color="secondary" onClick={fnExportPurchaseBook}>
            <i className="bi bi-file-earmark-excel" /> {IntlMessages("page.taxPurchaseReport.button.exportPurchaseBook")}
          </Button>
          <Button color="secondary" onClick={fnExportImportBook}>
            <i className="bi bi-file-earmark-excel" /> {IntlMessages("page.taxPurchaseReport.button.exportImportBook")}
          </Button>
        </Colxx>
      </Row>
    </>
  );
}

export default HeaderReport;
