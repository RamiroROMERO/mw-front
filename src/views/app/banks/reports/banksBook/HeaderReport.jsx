import { Button, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { IntlMessages } from '@Helpers/Utils';

// La búsqueda de texto es la de la tabla. Actualizar va en la fila de los filtros; Imprimir y Excel, separados por una línea.
const HeaderReport = ({ dateStart, dateEnd, bankCode, listBanks, onInputChange, fnSearchReport, fnPrint, fnPrintByDocument, fnExportXlsx }) => {
  return (
    <>
      <Row>
        <Colxx xxs="12" md="6" lg="3">
          <SearchSelect
            label="select.bankCode"
            name="bankCode"
            inputValue={bankCode}
            options={listBanks}
            onChange={onInputChange}
          />
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <DateCalendar
            name="dateStart"
            label="select.dateStart"
            value={dateStart}
            onChange={onInputChange}
          />
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <DateCalendar
            name="dateEnd"
            label="select.dateEnd"
            value={dateEnd}
            onChange={onInputChange}
          />
        </Colxx>
        <Colxx xxs="12" md="6" lg="3" className="d-flex justify-content-start align-items-start pt-4 mb-3">
          <Button color="primary" onClick={fnSearchReport}>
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
          <Button color="secondary" onClick={fnPrintByDocument}>
            <i className="iconsminds-printer" /> {IntlMessages('button.printByDocument')}
          </Button>
          <Button color="secondary" onClick={fnExportXlsx}>
            <i className="bi bi-file-earmark-excel" /> {IntlMessages('button.exportXls')}
          </Button>
        </Colxx>
      </Row>
    </>
  );
};

export default HeaderReport;
