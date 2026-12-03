import { useIntl } from 'react-intl';
import { useNavigate } from 'react-router-dom';
import { Button } from 'reactstrap';
import { adminRoot } from '@Constants/defaultValues';
import { getPrivilegeData } from '@Helpers/Utils';
import { Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { useCustomer360 } from './useCustomer360';
import { AlertsBar, BalanceCard, CreditCard, PipelineCard, ProfileCard, QuotesCard, SalesCard, TimelineCard } from './Sections';

// Vista 360 de cliente (SPEC ERP-CRM-15): solo lectura. Elegir el cliente (o llegar con su enlace) carga todo en una consulta.
const Customer360 = ({ setLoading }) => {
  const intl = useIntl();
  const navigate = useNavigate();
  const canCollect = Boolean(getPrivilegeData('01.02.014')?.active);
  const { customerId, date, overview, pipeline, customerOptions, onCustomerSearch, onCustomerChange, onDateChange, formatNumber } = useCustomer360({ setLoading });

  return (
    <>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <Card>
            <CardBody>
              <Row>
                <Colxx xxs="12" md="8">
                  <SearchSelect
                    label="page.customer360.input.customer"
                    name="customerId"
                    inputValue={customerId}
                    options={customerOptions}
                    onChange={onCustomerChange}
                    onInputChange={onCustomerSearch}
                    filterOption={null}
                  />
                </Colxx>
                <Colxx xxs="12" md="4">
                  <DateCalendar name="date" label="page.customer360.input.date" value={date} onChange={onDateChange} maxDate={new Date()} />
                </Colxx>
              </Row>
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      {!overview && <div className="alert alert-info">{intl.formatMessage({ id: 'page.customer360.empty' })}</div>}
      {overview && (
        <>
          {canCollect && overview.balance.overdueCount > 0 && (
            <div className="mb-3 text-end">
              <Button color="primary" size="sm" onClick={() => navigate(`${adminRoot}/billing/process/collections`, { state: { customerId, customerName: overview.profile.name } })}>
                <i className="bi bi-telephone" /> {intl.formatMessage({ id: 'button.collection' })}
              </Button>
            </div>
          )}
          <AlertsBar alerts={overview.alerts} format={formatNumber} />
          <Row className="mb-3">
            <Colxx xxs="12" lg="6" className="mb-3 mb-lg-0"><ProfileCard profile={overview.profile} /></Colxx>
            <Colxx xxs="12" lg="6"><CreditCard credit={overview.credit} format={formatNumber} /></Colxx>
          </Row>
          <BalanceCard balance={overview.balance} format={formatNumber} />
          <SalesCard sales={overview.sales} format={formatNumber} />
          {pipeline && <PipelineCard pipeline={pipeline} format={formatNumber} />}
          <Row>
            <Colxx xxs="12" lg="5" className="mb-3 mb-lg-0"><QuotesCard quotes={overview.quotes} format={formatNumber} /></Colxx>
            <Colxx xxs="12" lg="7"><TimelineCard recent={overview.recent} format={formatNumber} /></Colxx>
          </Row>
        </>
      )}
    </>
  );
};

export default Customer360;
