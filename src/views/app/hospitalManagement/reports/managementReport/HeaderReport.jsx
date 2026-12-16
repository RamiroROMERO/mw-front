import { useIntl } from 'react-intl';
import { Button, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import { SimpleSelect } from '@Components/simpleSelect';
import { RadioGroup } from '@Components/radioGroup';

const HeaderReport = ({ type, typeOptions, groupBy, groupOptions, dateStart, dateEnd, today, error, onInputChange, onTypeChange, onGroupChange, fnSearch, fnPrint, fnExportExcel }) => {
  // Un solo useIntl arriba: los textos nunca se piden dentro de condiciones (IntlMessages es un hook).
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  return (
    <>
      <Row>
        <Colxx xxs="12" className="mb-2">
          <RadioGroup name="type" value={type} onChange={onTypeChange} display="flex" options={typeOptions} />
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12" md="6" lg="3">
          <DateCalendar name="dateStart" label="select.dateStart" value={dateStart} onChange={onInputChange} maxDate={today} />
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <DateCalendar name="dateEnd" label="select.dateEnd" value={dateEnd} onChange={onInputChange} maxDate={today} />
        </Colxx>
        {groupOptions.length > 0 && (
          <Colxx xxs="12" md="6" lg="3">
            <SimpleSelect name="groupBy" value={groupBy} onChange={onGroupChange} options={groupOptions} label="page.managementReport.input.groupBy" />
          </Colxx>
        )}
      </Row>
      {error && (
        <Row>
          <Colxx xxs="12" className="text-danger mb-2">{t(error)}</Colxx>
        </Row>
      )}
      <Row>
        <Colxx xxs="12" className="div-action-button-container">
          <Button color="secondary" onClick={fnPrint}>
            <i className="bi bi-printer" /> {t('button.print')}
          </Button>
          <Button color="secondary" onClick={fnExportExcel}>
            <i className="bi bi-file-earmark-excel" /> {t('button.export')}
          </Button>
          <Button color="primary" onClick={fnSearch}>
            <i className="bi bi-arrow-repeat" /> {t('button.update')}
          </Button>
        </Colxx>
      </Row>
    </>
  );
};

export default HeaderReport;
