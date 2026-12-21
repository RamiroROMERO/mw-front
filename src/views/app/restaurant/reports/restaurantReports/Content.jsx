import { Button, Card, CardBody, Row } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import ReactTable from '@Components/reactTable';
import Modal from '@Components/modal';
import { SimpleSelect } from '@Components/simpleSelect';
import DateCalendar from '@Components/dateCalendar';
import { formatNumber } from '@Helpers/Utils';
import { useRestaurantReports } from './useRestaurantReports';
import { REPORT_TYPES, typeTitleId } from './restaurantReportRules';

const Content = ({ setLoading }) => {
  const intl = useIntl();
  const { formState, errors, sendForm, downloading, report, searched, table, onInputChange, onTypeChange, fnSearch, fnDownload, propsToModalViewPdf } = useRestaurantReports({ setLoading });
  const show = (field) => (sendForm ? errors[field] : undefined);
  const options = REPORT_TYPES.map((r) => ({ id: r.type, name: intl.formatMessage({ id: typeTitleId(r.type) }) }));
  const totalKeys = Object.keys(report.totals);

  return (
    <>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <Card>
            <CardBody>
              <Row>
                <Colxx xxs="12" lg="4">
                  <SimpleSelect label="page.restaurantReports.field.type" name="type" value={formState.type} options={options} onChange={onTypeChange} feedbackText={show('type')} />
                </Colxx>
                <Colxx xxs="12" xs="6" lg="3">
                  <DateCalendar name="dateStart" label="select.dateStart" value={formState.dateStart} onChange={onInputChange} feedbackText={show('dateStart')} />
                </Colxx>
                <Colxx xxs="12" xs="6" lg="3">
                  <DateCalendar name="dateEnd" label="select.dateEnd" value={formState.dateEnd} onChange={onInputChange} feedbackText={show('dateEnd')} />
                </Colxx>
              </Row>
              <Row>
                <Colxx xxs="12" className="div-action-button-container">
                  <Button color="secondary" disabled={downloading} onClick={() => fnDownload('xlsx')}><i className="bi bi-file-earmark-excel" /> {intl.formatMessage({ id: 'button.export' })}</Button>
                  <Button color="info" disabled={downloading} onClick={() => fnDownload('pdf')}><i className="bi bi-printer" /> {intl.formatMessage({ id: 'button.print' })}</Button>
                  <Button color="primary" onClick={fnSearch}><i className="bi bi-search" /> {intl.formatMessage({ id: 'button.search' })}</Button>
                </Colxx>
              </Row>
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <ReactTable {...table} />
          {searched && report.rows.length === 0 && <p className="text-muted text-center mt-3">{intl.formatMessage({ id: 'page.restaurantReports.empty' })}</p>}
          {totalKeys.length > 0 && report.rows.length > 0 && (
            <p className="text-end fw-bold mt-2">{intl.formatMessage({ id: 'page.restaurantReports.total' })}: {totalKeys.map((k) => `${intl.formatMessage({ id: `page.restaurantReports.col.${k}` })} ${formatNumber(report.totals[k], '', 2)}`).join(' | ')}</p>
          )}
        </Colxx>
      </Row>
      <Modal {...propsToModalViewPdf} />
    </>
  );
};

export default Content;
