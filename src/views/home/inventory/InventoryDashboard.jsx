import '../admin/adminDashboard.css';
import { Link } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { formatNumber } from '@Helpers/Utils';
import { useInventoryDashboard } from './useInventoryDashboard';
import { sectionState } from '../admin/adminDashboardRules';
import { buildMovementBars, buildAlerts, pendingTotal, DOCUMENT_ROUTES, SHORTCUTS } from './inventoryDashboardRules';

const money = (value) => formatNumber(value, 'L ');
const qty = (value) => formatNumber(value, '', Number.isInteger(Number(value)) ? 0 : 2);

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

// Lista de productos de una alerta: nombre, almacén (si aplica) y la cifra que importa. Si la lista viene vacía muestra el mensaje de "sin casos".
const ProductList = ({ rows, emptyText, valueOf, subOf, tone }) => (
  rows.length === 0
    ? <div className="ad-allgood"><i className="bi bi-check-circle me-2" />{emptyText}</div>
    : (
      <ul className="ad-list iv-list">
        {rows.map((row, i) => (
          <li key={`${row.code}-${row.store || ''}-${i}`}>
            <span className="iv-name"><span className="text-truncate">{row.name || row.code}</span><small className="ad-muted">{subOf(row)}</small></span>
            <strong className={tone}>{valueOf(row)}</strong>
          </li>
        ))}
      </ul>
    )
);

const InventoryDashboard = () => {
  const { formatMessage, locale } = useIntl();
  const t = (id, values) => formatMessage({ id }, values);
  const { data, loading, failed, reload } = useInventoryDashboard();

  if (!data) {
    return (
      <Card>
        <CardBody className="text-center py-5">
          {failed
            ? (<><i className="bi bi-exclamation-triangle fs-1 d-block mb-2" /><div className="mb-3">{t('page.inventoryDashboard.loadError')}</div><Button color="primary" onClick={reload}>{t('page.adminDashboard.refresh')}</Button></>)
            : <div className="ad-muted">{t('page.adminDashboard.loading')}</div>}
        </CardBody>
      </Card>
    );
  }

  const { stock, soldOut, topSold, movements, purchases, purchaseOrders, pendingDocuments } = data;
  const alerts = buildAlerts(data);
  const bars = Array.isArray(movements) ? buildMovementBars(movements) : [];
  const generated = new Date(data.generatedAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  const stockReady = sectionState(stock) === 'ready';
  const err = <div className="ad-muted"><i className="bi bi-exclamation-triangle me-1" />{t('page.adminDashboard.sectionError')}</div>;

  return (
    <div className="ad-root">
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-3">
        <div>
          <h2 className="mb-0">{t('page.inventoryDashboard.title')}</h2>
          <div className="ad-muted">{t('page.adminDashboard.subtitle', { date: data.date, time: generated })}</div>
        </div>
        <Button color="light" size="sm" onClick={reload} disabled={loading}>
          <i className={`bi bi-arrow-clockwise me-1 ${loading ? 'ad-spin' : ''}`} />{t('page.adminDashboard.refresh')}
        </Button>
      </div>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-cash-stack" tone="blue" label={t('page.inventoryDashboard.kpi.value')} value={stockReady ? money(stock.value) : '—'}>
            {stockReady ? <span className="ad-muted">{t('page.inventoryDashboard.kpi.productsInStock', { count: formatNumber(stock.productsInStock, '', 0) })}</span> : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-x-octagon" tone="red" label={t('page.inventoryDashboard.kpi.soldOut')} value={sectionState(soldOut) === 'ready' ? formatNumber(soldOut.count, '', 0) : '—'}>
            <span className="ad-muted">{sectionState(soldOut) === 'ready' ? t('page.inventoryDashboard.kpi.soldOutHint') : err}</span>
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-dash-circle" tone="orange" label={t('page.inventoryDashboard.kpi.negative')} value={stockReady ? formatNumber(stock.negative.count, '', 0) : '—'}>
            <span className="ad-muted">{stockReady ? t('page.inventoryDashboard.kpi.negativeHint') : err}</span>
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-exclamation-triangle" tone="teal" label={t('page.inventoryDashboard.kpi.belowMinimum')} value={stockReady ? formatNumber(stock.belowMinimum.count, '', 0) : '—'}>
            <span className="ad-muted">{stockReady ? t('page.inventoryDashboard.kpi.belowMinimumHint') : err}</span>
          </Kpi>
        </Colxx>
      </Row>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" lg="8">
          <Card className="h-100">
            <CardBody>
              <h5 className="mb-3">{t('page.inventoryDashboard.movements.title')}</h5>
              {Array.isArray(movements)
                ? (
                  <div className="ad-chart" role="img" aria-label={t('page.inventoryDashboard.movements.title')}>
                    {bars.map((bar) => (
                      <div className="ad-chart-col" key={bar.type} title={`${t(`page.inventoryDashboard.movement.${bar.type}`)}: ${bar.count}`}>
                        <div className="ad-chart-value">{formatNumber(bar.count, '', 0)}</div>
                        <div className="ad-chart-track"><div className="ad-chart-bar is-current" style={{ height: `${bar.height}%` }} /></div>
                        <div className="ad-chart-label">{t(`page.inventoryDashboard.movement.${bar.type}`)}</div>
                      </div>
                    ))}
                  </div>
                )
                : err}
            </CardBody>
          </Card>
        </Colxx>
        <Colxx xxs="12" lg="4">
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
                          <span>{t(`page.inventoryDashboard.alert.${alert.id}`, { count: formatNumber(alert.count, '', 0) })}</span>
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

      <Row className="g-3 mb-3">
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-2">{t('page.inventoryDashboard.list.soldOut')}</h5>
            {sectionState(soldOut) === 'ready'
              ? <ProductList rows={soldOut.rows} emptyText={t('page.inventoryDashboard.list.none')} tone="text-danger" subOf={(r) => t('page.inventoryDashboard.list.soldLast30', { qty: qty(r.sold) })} valueOf={(r) => qty(r.stock)} />
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-2">{t('page.inventoryDashboard.list.negative')}</h5>
            {stockReady
              ? <ProductList rows={stock.negative.rows} emptyText={t('page.inventoryDashboard.list.none')} tone="text-danger" subOf={(r) => r.store} valueOf={(r) => qty(r.stock)} />
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-2">{t('page.inventoryDashboard.list.belowMinimum')}</h5>
            {stockReady
              ? <ProductList rows={stock.belowMinimum.rows} emptyText={t('page.inventoryDashboard.list.noneMin')} tone="text-warning" subOf={(r) => t('page.inventoryDashboard.list.minimum', { store: r.store, min: qty(r.min) })} valueOf={(r) => qty(r.stock)} />
              : err}
          </CardBody></Card>
        </Colxx>
      </Row>

      <Row className="g-3">
        <Colxx xxs="12" md="6" xl="3">
          <Card className="h-100"><CardBody>
            <h5 className="mb-2">{t('page.inventoryDashboard.top.title')}</h5>
            {Array.isArray(topSold)
              ? (topSold.length === 0
                ? <div className="ad-muted">{t('page.inventoryDashboard.list.none')}</div>
                : (
                  <ul className="ad-list iv-list">
                    {topSold.map((row) => <li key={row.code}><span className="text-truncate">{row.name}</span><strong>{qty(row.qty)}</strong></li>)}
                  </ul>
                ))
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="3">
          <Card className="h-100"><CardBody>
            <h5 className="mb-2">{t('page.inventoryDashboard.purchases.title')}</h5>
            {sectionState(purchases) === 'ready'
              ? (
                <>
                  <div className="ad-kpi-value">{money(purchases.month.total)}</div>
                  <div className="ad-muted mb-2">{t('page.inventoryDashboard.purchases.month', { count: purchases.month.count })}</div>
                  <ul className="ad-list iv-list">
                    {purchases.recent.map((p) => <li key={p.id}><span className="iv-name"><span className="text-truncate">{p.provider}</span><small className="ad-muted">{p.date}</small></span><span>{money(p.total)}</span></li>)}
                  </ul>
                </>
              )
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="3">
          <Card className="h-100"><CardBody>
            <h5 className="mb-2">{t('page.inventoryDashboard.orders.title')}</h5>
            {sectionState(purchaseOrders) === 'ready'
              ? (purchaseOrders.count === 0
                ? <div className="ad-allgood"><i className="bi bi-check-circle me-2" />{t('page.inventoryDashboard.orders.none')}</div>
                : (
                  <>
                    <div className="ad-muted mb-2">{t('page.inventoryDashboard.orders.hint', { count: purchaseOrders.count })}</div>
                    <ul className="ad-list iv-list">
                      {purchaseOrders.rows.map((o) => <li key={o.id}><span className="iv-name"><span className="text-truncate">{o.provider}</span><small className="ad-muted">#{o.id} · {o.date}</small></span><strong>{qty(o.missing)}</strong></li>)}
                    </ul>
                  </>
                ))
              : err}
            {sectionState(pendingDocuments) === 'ready' && pendingTotal(pendingDocuments) > 0 && (
              <div className="mt-3">
                <div className="ad-kpi-label mb-1">{t('page.inventoryDashboard.pending.title')}</div>
                {pendingDocuments.filter((d) => d.count > 0).map((d) => (
                  <Link key={d.type} to={DOCUMENT_ROUTES[d.type]} className="iv-pending">{t(`page.inventoryDashboard.pending.${d.type}`, { count: d.count })}</Link>
                ))}
              </div>
            )}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="3">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.adminDashboard.shortcuts.title')}</h5>
            <div className="ad-shortcuts">
              {SHORTCUTS.map((item) => (
                <Link key={item.id} to={item.to} className="ad-shortcut">
                  <i className={`bi ${item.icon}`} />
                  <span>{t(`page.inventoryDashboard.shortcut.${item.id}`)}</span>
                </Link>
              ))}
            </div>
          </CardBody></Card>
        </Colxx>
      </Row>
    </div>
  );
};

export default InventoryDashboard;
