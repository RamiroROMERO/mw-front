import { Button, Row } from 'reactstrap';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { IntlMessages } from '@Helpers/Utils';

const HeaderReport = ({ dateStart, dateEnd, cai, errors = {}, sendForm = false, listDocuments, onInputChange, fnSearchReport, fnPrint, fnExportDeclaration, fnExportSalesBook }) => {
  return (
    <>
      <Row>
        <Colxx xxs="12" md="6" lg="4">
          <SearchSelect
            label="page.taxSalesReport.select.documentType"
            name="cai"
            inputValue={cai}
            options={listDocuments}
            onChange={onInputChange}
          />
        </Colxx>
        <Colxx xxs="12" md="6" lg="2">
          <DateCalendar
            name="dateStart"
            label="select.dateStart"
            value={dateStart}
            onChange={onInputChange}
            invalid={sendForm && !!errors.dateStart}
            feedbackText={sendForm && errors.dateStart ? errors.dateStart : null}
          />
        </Colxx>
        <Colxx xxs="12" md="6" lg="2">
          <DateCalendar
            name="dateEnd"
            label="select.dateEnd"
            value={dateEnd}
            onChange={onInputChange}
            invalid={sendForm && !!errors.dateEnd}
            feedbackText={sendForm && errors.dateEnd ? errors.dateEnd : null}
          />
        </Colxx>
        <Colxx xxs="12" md="6" lg="4" className="d-flex align-items-start">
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
            <i className="bi bi-file-earmark-excel" /> {IntlMessages("page.taxSalesReport.button.exportDeclaration")}
          </Button>
          <Button color="secondary" onClick={fnExportSalesBook}>
            <i className="bi bi-file-earmark-excel" /> {IntlMessages("page.taxSalesReport.button.exportSalesBook")}
          </Button>
        </Colxx>
      </Row>
    </>
  );
}

export default HeaderReport;
