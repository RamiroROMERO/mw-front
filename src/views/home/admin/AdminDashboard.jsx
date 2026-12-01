import './adminDashboard.css';
import { Link } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { formatNumber } from '@Helpers/Utils';
import { useAdminDashboard } from './useAdminDashboard';
import { sectionState, changeInfo, overduePercent, buildBars, monthIndex, buildAlerts, visibleShortcuts } from './adminDashboardRules';

const money = (value) => formatNumber(value, 'L ');
const compact = (value) => {
  const n = Number(value) || 0;
  if (Math.abs(n) >= 1000000) return `${formatNumber(n / 1000000, '', 1)}M`;
  if (Math.abs(n) >= 1000) return `${formatNumber(n / 1000, '', 0)}k`;
  return formatNumber(n, '', 0);
};

// Contenido de una tarjeta cuando su sección no se pudo calcular.
const SectionError = ({ t }) => <div className="ad-muted"><i className="bi bi-exclamation-triangle me-1" />{t('page.adminDashboard.sectionError')}</div>;

const Kpi = ({ icon, tone, label, value, children }) => (
  <Card className="ad-kpi h-100">
    <CardBody>
      <div className="d-flex align-items-center mb-2">
        <span className={`ad-kpi-icon ad-tone-${tone}`}><i className={`bi ${icon}`} /></span>
        <span className="ad-kpi-label ms-2">{label}</span>
      </div>
      <div className="ad-kpi-value">{value}</div>
      <div className="ad-kpi-foot">{children}</div>
    </CardBody>
  </Card>
);

const AdminDashboard = () => {
  const { formatMessage, locale } = useIntl();
  const t = (id, values) => formatMessage({ id }, values);
  const { data, loading, failed, reload } = useAdminDashboard();

  const monthName = (month) => new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2000, monthIndex(month), 1));

  if (!data) {
    return (
      <Card>
        <CardBody className="text-center py-5">
          {failed
            ? (<><i className="bi bi-exclamation-triangle fs-1 d-block mb-2" /><div className="mb-3">{t('page.adminDashboard.loadError')}</div><Button color="primary" onClick={reload}>{t('page.adminDashboard.refresh')}</Button></>)
            : <div className="ad-muted">{t('page.adminDashboard.loading')}</div>}
        </CardBody>
      </Card>
    );
  }

  const { sales, receivables, payables, banks, inventory, accounting, users } = data;
  const alerts = buildAlerts(data);
  const shortcuts = visibleShortcuts(data.modules);
  const bars = sectionState(sales) === 'ready' ? buildBars(sales.series) : [];

  const salesChange = sectionState(sales) === 'ready' ? changeInfo(sales.month.change) : null;
  const generated = new Date(data.generatedAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="ad-root">
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-3">
        <div>
          <h2 className="mb-0">{t('page.adminDashboard.title')}</h2>
          <div className="ad-muted">{t('page.adminDashboard.subtitle', { date: data.date, time: generated })}</div>
        </div>
        <Button color="light" size="sm" onClick={reload} disabled={loading}>
          <i className={`bi bi-arrow-clockwise me-1 ${loading ? 'ad-spin' : ''}`} />{t('page.adminDashboard.refresh')}
        </Button>
      </div>

      <Row className="g-3 mb-3">
        {sectionState(sales) !== 'hidden' && (
          <>
            <Colxx xxs="12" sm="6" xl="3">
              <Kpi icon="bi-graph-up" tone="blue" label={t('page.adminDashboard.kpi.salesMonth')} value={sectionState(sales) === 'ready' ? money(sales.month.total) : '—'}>
                {sectionState(sales) === 'ready'
                  ? (<><span className={`ad-change ad-change-${salesChange.tone}`}><i className={`bi ${salesChange.icon}`} /> {salesChange.text}</span>{' '}
                    <span className="ad-muted">{salesChange.text ? t('page.adminDashboard.kpi.vsPrevious') : t('page.adminDashboard.kpi.invoices', { count: sales.month.count })}</span></>)
                  : <SectionError t={t} />}
              </Kpi>
            </Colxx>
            <Colxx xxs="12" sm="6" xl="3">
              <Kpi icon="bi-receipt" tone="teal" label={t('page.adminDashboard.kpi.salesToday')} value={sectionState(sales) === 'ready' ? money(sales.today.total) : '—'}>
                {sectionState(sales) === 'ready' ? <span className="ad-muted">{t('page.adminDashboard.kpi.invoices', { count: sales.today.count })}</span> : <SectionError t={t} />}
              </Kpi>
            </Colxx>
          </>
        )}
        {sectionState(receivables) !== 'hidden' && (
          <Colxx xxs="12" sm="6" xl="3">
            <Kpi icon="bi-wallet2" tone="green" label={t('page.adminDashboard.kpi.receivable')} value={sectionState(receivables) === 'ready' ? money(receivables.total) : '—'}>
              {sectionState(receivables) === 'ready'
                ? (<><div className="ad-bar"><span style={{ width: `${overduePercent(receivables.total, receivables.overdue)}%` }} /></div>
                  <span className="ad-muted">{t('page.adminDashboard.kpi.overdue', { amount: money(receivables.overdue), percent: overduePercent(receivables.total, receivables.overdue) })}</span></>)
                : <SectionError t={t} />}
            </Kpi>
          </Colxx>
        )}
        {sectionState(payables) !== 'hidden' && (
          <Colxx xxs="12" sm="6" xl="3">
            <Kpi icon="bi-credit-card-2-front" tone="orange" label={t('page.adminDashboard.kpi.payable')} value={sectionState(payables) === 'ready' ? money(payables.total) : '—'}>
              {sectionState(payables) === 'ready'
                ? (<><div className="ad-bar ad-bar-warn"><span style={{ width: `${overduePercent(payables.total, payables.overdue)}%` }} /></div>
                  <span className="ad-muted">{t('page.adminDashboard.kpi.overdue', { amount: money(payables.overdue), percent: overduePercent(payables.total, payables.overdue) })}</span></>)
                : <SectionError t={t} />}
            </Kpi>
          </Colxx>
        )}
      </Row>

      <Row className="g-3 mb-3">
        {sectionState(sales) !== 'hidden' && (
          <Colxx xxs="12" lg="8">
            <Card className="h-100">
              <CardBody>
                <h5 className="mb-3">{t('page.adminDashboard.salesChart.title')}</h5>
                {sectionState(sales) === 'ready'
                  ? (
                    <div className="ad-chart" role="img" aria-label={t('page.adminDashboard.salesChart.title')}>
                      {bars.map((bar, index) => (
                        <div className="ad-chart-col" key={bar.month} title={`${money(bar.total)} · ${t('page.adminDashboard.kpi.invoices', { count: bar.count })}`}>
                          <div className="ad-chart-value">{compact(bar.total)}</div>
                          <div className="ad-chart-track"><div className={`ad-chart-bar ${index === bars.length - 1 ? 'is-current' : ''}`} style={{ height: `${bar.height}%` }} /></div>
                          <div className="ad-chart-label">{monthName(bar.month)}</div>
                        </div>
                      ))}
                    </div>
                  )
                  : <SectionError t={t} />}
              </CardBody>
            </Card>
          </Colxx>
        )}
        <Colxx xxs="12" lg={sectionState(sales) === 'hidden' ? 12 : 4}>
          <Card className="h-100">
            <CardBody>
              <h5 className="mb-3">{t('page.adminDashboard.alerts.title')}</h5>
              {alerts.length === 0
                ? <div className="ad-allgood"><i className="bi bi-check-circle me-2" />{t('page.adminDashboard.alerts.none')}</div>
                : (
                  <ul className="ad-alerts">
                    {alerts.map((alert) => (
                      <li key={alert.id}>
                        <Link to={alert.to} className={`ad-alert ad-alert-${alert.level}`}>
                          <i className={`bi ${alert.level === 'danger' ? 'bi-exclamation-octagon' : 'bi-exclamation-triangle'}`} />
                          <span>{t(`page.adminDashboard.alert.${alert.id}`, { count: alert.count, names: alert.names || '' })}</span>
                          <i className="bi bi-chevron-right ms-auto" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
            </CardBody>
          </Card>
        </Colxx>
      </Row>

      <Row className="g-3">
        {sectionState(banks) !== 'hidden' && (
          <Colxx xxs="12" md="6" xl="4">
            <Card className="h-100">
              <CardBody>
                <div className="d-flex justify-content-between align-items-baseline mb-2">
                  <h5 className="mb-0">{t('page.adminDashboard.banks.title')}</h5>
                  {sectionState(banks) === 'ready' && <strong>{money(banks.total)}</strong>}
                </div>
                {sectionState(banks) === 'ready'
                  ? (
                    <ul className="ad-list">
                      {[...banks.rows].sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance)).slice(0, 6).map((bank) => (
                        <li key={bank.code}><span className="text-truncate">{bank.name}</span><span className={bank.balance < 0 ? 'text-danger' : ''}>{money(bank.balance)}</span></li>
                      ))}
                      {banks.rows.length > 6 && <li className="ad-muted">{t('page.adminDashboard.banks.more', { count: banks.rows.length - 6 })}</li>}
                    </ul>
                  )
                  : <SectionError t={t} />}
              </CardBody>
            </Card>
          </Colxx>
        )}
        <Colxx xxs="12" md="6" xl={sectionState(banks) === 'hidden' ? 6 : 4}>
          <Card className="h-100">
            <CardBody>
              <h5 className="mb-2">{t('page.adminDashboard.system.title')}</h5>
              <ul className="ad-list">
                {sectionState(inventory) !== 'hidden' && (sectionState(inventory) === 'ready'
                  ? (<>
                    <li><span>{t('page.adminDashboard.system.activeProducts')}</span><strong>{formatNumber(inventory.activeProducts, '', 0)}</strong></li>
                    <li><span>{t('page.adminDashboard.system.belowMinimum')}</span><strong className={inventory.belowMinimum > 0 ? 'text-warning' : ''}>{formatNumber(inventory.belowMinimum, '', 0)}</strong></li>
                    <li><span>{t('page.adminDashboard.system.negativeStock')}</span><strong className={inventory.negativeStock > 0 ? 'text-danger' : ''}>{formatNumber(inventory.negativeStock, '', 0)}</strong></li>
                  </>)
                  : <li><SectionError t={t} /></li>)}
                {sectionState(accounting) === 'ready' && (
                  <>
                    <li><span>{t('page.adminDashboard.system.period')}</span><strong>{accounting.period ? `${accounting.period.name} ${accounting.period.year}` : '—'}</strong></li>
                    <li><span>{t('page.adminDashboard.system.unbalanced')}</span><strong className={accounting.unbalancedEntries > 0 ? 'text-danger' : ''}>{formatNumber(accounting.unbalancedEntries, '', 0)}</strong></li>
                  </>
                )}
                {sectionState(accounting) === 'error' && <li><SectionError t={t} /></li>}
                {sectionState(users) === 'ready' && <li><span>{t('page.adminDashboard.system.users')}</span><strong>{t('page.adminDashboard.system.usersValue', { online: users.online, active: users.active })}</strong></li>}
              </ul>
            </CardBody>
          </Card>
        </Colxx>
        <Colxx xxs="12" xl={sectionState(banks) === 'hidden' ? 6 : 4}>
          <Card className="h-100">
            <CardBody>
              <h5 className="mb-3">{t('page.adminDashboard.shortcuts.title')}</h5>
              <div className="ad-shortcuts">
                {shortcuts.map((item) => (
                  <Link key={item.id} to={item.to} className="ad-shortcut">
                    <i className={`bi ${item.icon}`} />
                    <span>{t(`page.adminDashboard.shortcut.${item.id}`)}</span>
                  </Link>
                ))}
              </div>
            </CardBody>
          </Card>
        </Colxx>
      </Row>
    </div>
  );
};

export default AdminDashboard;
