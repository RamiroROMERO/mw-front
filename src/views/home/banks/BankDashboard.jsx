import '@Views/home/admin/adminDashboard.css';
import './bankDashboard.css';
import { Link } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { formatNumber } from '@Helpers/Utils';
import { sectionState } from '@Views/home/admin/adminDashboardRules';
import { useBankDashboard } from './useBankDashboard';
import { buildFlowBars, percentChange, deltaTone, buildBalanceBars, coverageLevel, coverageWidth, buildAlerts, DOCUMENT_ROUTES, SHORTCUTS } from './bankDashboardRules';

const money = (value) => formatNumber(value, 'L ');
const compact = (value) => {
  const n = Number(value) || 0;
  if (Math.abs(n) >= 1000000) return `${formatNumber(n / 1000000, '', 1)}M`;
  if (Math.abs(n) >= 1000) return `${formatNumber(n / 1000, '', 0)}k`;
  return formatNumber(n, '', 0);
};
const int = (value) => formatNumber(value, '', 0);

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

const BankDashboard = () => {
  const { formatMessage, locale } = useIntl();
  const t = (id, values) => formatMessage({ id }, values);
  const { data, loading, failed, reload } = useBankDashboard();
  const err = <div className="ad-muted"><i className="bi bi-exclamation-triangle me-1" />{t('page.adminDashboard.sectionError')}</div>;

  if (!data) {
    return (
      <Card>
        <CardBody className="text-center py-5">
          {failed
            ? (<><i className="bi bi-exclamation-triangle fs-1 d-block mb-2" /><div className="mb-3">{t('page.bankDashboard.loadError')}</div><Button color="primary" onClick={reload}>{t('page.adminDashboard.refresh')}</Button></>)
            : <div className="ad-muted">{t('page.adminDashboard.loading')}</div>}
        </CardBody>
      </Card>
    );
  }

  const { accounts, flows, documents, pending, reconciliation, liquidity, period } = data;
  const accountsReady = sectionState(accounts) === 'ready';
  const flowsReady = Array.isArray(flows);
  const alerts = buildAlerts(data);
  const generated = new Date(data.generatedAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  const monthName = (month) => new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2000, Number(month.slice(5, 7)) - 1, 1));
  const fmt = (text) => `${text.slice(8, 10)}/${text.slice(5, 7)}/${text.slice(2, 4)}`;
  const bars = flowsReady ? buildFlowBars(flows) : [];
  const current = flowsReady ? flows[flows.length - 1] : null;
  const previous = flowsReady ? flows[flows.length - 2] : null;
  const incomeChange = current && previous ? percentChange(current.income, previous.income) : null;
  const expenseChange = current && previous ? percentChange(current.expense, previous.expense) : null;
  const delta = (change, inverse) => (change === null ? null : <span className={`ad-change ad-change-${deltaTone(change, { inverse })}`}>{change > 0 ? '+' : ''}{change}% <span className="ad-muted">{t('page.bankDashboard.vsPreviousMonth')}</span></span>);
  const liqReady = sectionState(liquidity) === 'ready';
  const level = liqReady ? coverageLevel(liquidity.coverage) : 'none';
  const periodReady = sectionState(period) === 'ready';

  return (
    <div className={`ad-root ${loading ? 'sd-loading' : ''}`}>
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-3">
        <div>
          <h2 className="mb-0">{t('page.bankDashboard.title')}</h2>
          <div className="ad-muted">
            {t('page.adminDashboard.subtitle', { date: data.date, time: generated })}
            {periodReady && period.period && <> · {t('page.bankDashboard.period', { name: `${period.period.name} ${period.period.year}`, state: t(period.period.open ? 'page.bankDashboard.open' : 'page.bankDashboard.closed') })}</>}
          </div>
        </div>
        <Button color="light" size="sm" onClick={reload} disabled={loading}>
          <i className={`bi bi-arrow-clockwise me-1 ${loading ? 'ad-spin' : ''}`} />{t('page.adminDashboard.refresh')}
        </Button>
      </div>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-bank" tone="blue" label={t('page.bankDashboard.kpi.balance')} value={accountsReady ? money(accounts.total) : '—'}>
            {accountsReady ? <span className="ad-muted">{t('page.bankDashboard.kpi.accounts', { count: accounts.rows.length })}</span> : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-box-arrow-in-down" tone="green" label={t('page.bankDashboard.kpi.income')} value={current ? money(current.income) : '—'}>
            {flowsReady ? delta(incomeChange, false) : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-box-arrow-up" tone="orange" label={t('page.bankDashboard.kpi.expense')} value={current ? money(current.expense) : '—'}>
            {flowsReady ? delta(expenseChange, true) : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-arrow-left-right" tone={current && current.net < 0 ? 'red' : 'teal'} label={t('page.bankDashboard.kpi.net')} value={current ? `${current.net > 0 ? '+' : ''}${money(current.net)}` : '—'}>
            {flowsReady ? <span className="ad-muted">{t('page.bankDashboard.kpi.netHint')}</span> : err}
          </Kpi>
        </Colxx>
      </Row>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" lg="8">
          <Card className="h-100"><CardBody>
            <div className="d-flex flex-wrap justify-content-between align-items-baseline mb-2">
              <h5 className="mb-0">{t('page.bankDashboard.flows.title')}</h5>
              <div className="sd-legend ad-muted"><span className="sd-dot sd-dot-cash" />{t('page.bankDashboard.flows.income')}<span className="sd-dot sd-dot-credit" />{t('page.bankDashboard.flows.expense')}</div>
            </div>
            {bars.length > 0
              ? (
                <div className="ad-chart bk-flows" role="img" aria-label={t('page.bankDashboard.flows.title')}>
                  {bars.map((b) => (
                    <div className="ad-chart-col" key={b.month} title={`${monthName(b.month)}: +${money(b.income)} / -${money(b.expense)}`}>
                      <div className={`ad-chart-value ad-pnet ${b.net < 0 ? 'text-danger' : ''}`}>{b.net > 0 ? '+' : ''}{compact(b.net)}</div>
                      <div className="ad-chart-track ad-pair">
                        <div className="ad-pbar ad-pbar-a" style={{ height: `${b.incomeHeight}%` }} />
                        <div className="ad-pbar ad-pbar-b" style={{ height: `${b.expenseHeight}%` }} />
                      </div>
                      <div className="ad-chart-label">{monthName(b.month)}</div>
                    </div>
                  ))}
                </div>
              )
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" lg="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.adminDashboard.alerts.title')}</h5>
            {alerts.length === 0
              ? <div className="ad-allgood"><i className="bi bi-check-circle me-2" />{t('page.adminDashboard.alerts.none')}</div>
              : (
                <ul className="ad-alerts">
                  {alerts.map((alert) => (
                    <li key={alert.id}>
                      <Link to={alert.to} className={`ad-alert ad-alert-${alert.level}`}>
                        <i className={`bi ${alert.level === 'danger' ? 'bi-exclamation-octagon' : 'bi-exclamation-triangle'}`} />
                        <span>{t(`page.bankDashboard.alert.${alert.id}`, { count: alert.id.startsWith('coverage') ? alert.count : int(alert.count), names: alert.names || '' })}</span>
                        <i className="bi bi-chevron-right ms-auto" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
          </CardBody></Card>
        </Colxx>
      </Row>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" lg="6">
          <Card className="h-100"><CardBody>
            <div className="d-flex justify-content-between align-items-baseline mb-2">
              <h5 className="mb-0">{t('page.bankDashboard.accounts.title')}</h5>
              <span className="ad-muted">{t('page.bankDashboard.accounts.note')}</span>
            </div>
            {accountsReady
              ? (accounts.rows.length === 0
                ? <div className="ad-muted">{t('page.bankDashboard.noData')}</div>
                : (
                  <ul className="sd-rank">
                    {buildBalanceBars(accounts.rows).map((a) => (
                      <li key={a.code} title={`${a.name}: ${money(a.balance)}`}>
                        <div className="sd-rank-head">
                          <span className="text-truncate"><span className={`bk-cur bk-cur-${a.currency}`}>{a.currency}</span>{a.name}</span>
                          <strong className={a.overdrawn ? 'text-danger' : ''}>{money(a.balance)}</strong>
                        </div>
                        <div className="sd-rank-bar"><span className={a.overdrawn ? 'bk-bar-neg' : ''} style={{ width: `${a.width}%` }} /></div>
                        {a.missingAccount && <div className="sd-rank-foot ad-muted">{t('page.bankDashboard.accounts.missingAccount')}</div>}
                      </li>
                    ))}
                  </ul>
                ))
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.bankDashboard.liquidity.title')}</h5>
            {liqReady
              ? (
                <>
                  <div className={`ad-kpi-value bk-cov-${level}`}>{liquidity.coverage === null ? '—' : `${liquidity.coverage}×`}</div>
                  <div className="ad-muted mb-2">{liquidity.coverage === null ? t('page.bankDashboard.liquidity.noDebts') : t('page.bankDashboard.liquidity.hint')}</div>
                  <div className="ad-bar"><span className={`bk-cov-bar bk-cov-bar-${level}`} style={{ width: `${coverageWidth(liquidity.coverage)}%` }} /></div>
                  <ul className="ad-list mt-3">
                    <li><span>{t('page.bankDashboard.liquidity.banks')}</span><strong>{money(liquidity.bankTotal)}</strong></li>
                    <li><span>{t('page.bankDashboard.liquidity.overdue')}</span><strong className={liquidity.overdue > 0 ? 'text-danger' : ''}>{money(liquidity.overdue)}</strong></li>
                    <li><span>{t('page.bankDashboard.liquidity.next7')}</span><strong>{money(liquidity.next7)}</strong></li>
                    <li><span>{t('page.bankDashboard.liquidity.next30')}</span><strong>{money(liquidity.next30)}</strong></li>
                    <li><span>{t('page.bankDashboard.liquidity.gap')}</span><strong className={liquidity.gap < 0 ? 'text-danger' : 'text-success'}>{money(liquidity.gap)}</strong></li>
                  </ul>
                </>
              )
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.adminDashboard.shortcuts.title')}</h5>
            <div className="ad-shortcuts">
              {SHORTCUTS.map((item) => (
                <Link key={item.id} to={item.to} className="ad-shortcut"><i className={`bi ${item.icon}`} /><span>{t(`page.bankDashboard.shortcut.${item.id}`)}</span></Link>
              ))}
            </div>
          </CardBody></Card>
        </Colxx>
      </Row>

      <Row className="g-3">
        <Colxx xxs="12" lg="6">
          <Card className="h-100"><CardBody>
            <div className="d-flex justify-content-between align-items-baseline mb-2">
              <h5 className="mb-0">{t('page.bankDashboard.documents.title')}</h5>
              {sectionState(documents) === 'ready' && documents.voided > 0 && <span className="ad-muted">{t('page.bankDashboard.documents.voided', { count: documents.voided })}</span>}
            </div>
            {sectionState(documents) === 'ready'
              ? (
                <table className="bk-table">
                  <thead><tr><th>{t('page.bankDashboard.documents.type')}</th><th>{t('page.bankDashboard.documents.count')}</th><th>{t('page.bankDashboard.documents.total')}</th><th>{t('page.bankDashboard.documents.change')}</th></tr></thead>
                  <tbody>
                    {documents.rows.map((d) => (
                      <tr key={d.type}>
                        <td><Link to={DOCUMENT_ROUTES[d.type]}>{t(`page.bankDashboard.doc.${d.type}`)}</Link></td>
                        <td>{int(d.count)}</td>
                        <td>{money(d.total)}</td>
                        <td>{d.change === null ? <span className="ad-muted">—</span> : <span className={`ad-change ad-change-${deltaTone(d.change)}`}>{d.change > 0 ? '+' : ''}{d.change}%</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <Card className="h-100"><CardBody>
            <h5 className="mb-2">{t('page.bankDashboard.pending.title')}</h5>
            {sectionState(pending) === 'ready'
              ? (pending.total === 0
                ? <div className="ad-allgood"><i className="bi bi-check-circle me-2" />{t('page.bankDashboard.pending.none')}</div>
                : (
                  <ul className="ad-list iv-list">
                    {pending.rows.filter((r) => r.count > 0).map((r) => (
                      <li key={r.type}>
                        <span className="iv-name"><Link to={DOCUMENT_ROUTES[r.type]}>{t(`page.bankDashboard.pending.${r.type}`, { count: r.count })}</Link>
                          <small className="ad-muted">{t('page.bankDashboard.pending.oldest', { date: fmt(r.oldest), days: int(r.oldestDays) })}</small></span>
                        <strong>{money(r.total)}</strong>
                      </li>
                    ))}
                  </ul>
                ))
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <Card className="h-100"><CardBody>
            <h5 className="mb-2">{t('page.bankDashboard.reconciliation.title')}</h5>
            {sectionState(reconciliation) === 'ready'
              ? (
                <ul className="ad-list iv-list">
                  {reconciliation.rows.map((r) => (
                    <li key={r.code}>
                      <span className="iv-name"><span className="text-truncate">{r.name}</span>
                        <small className="ad-muted">{r.lastOut ? t('page.bankDashboard.reconciliation.last', { date: fmt(r.lastOut) }) : t('page.bankDashboard.reconciliation.never')}</small></span>
                      <span className={`bk-chip ${r.needsAttention ? 'bk-chip-warn' : 'bk-chip-ok'}`}>{r.behind === null ? t('page.bankDashboard.reconciliation.none') : r.behind === 0 ? t('page.bankDashboard.reconciliation.upToDate') : t('page.bankDashboard.reconciliation.behind', { count: r.behind })}</span>
                    </li>
                  ))}
                </ul>
              )
              : err}
          </CardBody></Card>
        </Colxx>
      </Row>
    </div>
  );
};

export default BankDashboard;
