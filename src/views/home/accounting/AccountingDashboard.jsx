import '@Views/home/admin/adminDashboard.css';
import './accountingDashboard.css';
import { Link } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { formatNumber } from '@Helpers/Utils';
import { sectionState } from '@Views/home/admin/adminDashboardRules';
import { useAccountingDashboard } from './useAccountingDashboard';
import { buildResultBars, deltaTone, buildAccountBars, overduePercent, buildChecks, buildAlerts, SHORTCUTS } from './accountingDashboardRules';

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

const AccountingDashboard = () => {
  const { formatMessage, locale } = useIntl();
  const t = (id, values) => formatMessage({ id }, values);
  const { data, loading, failed, reload } = useAccountingDashboard();
  const err = <div className="ad-muted"><i className="bi bi-exclamation-triangle me-1" />{t('page.adminDashboard.sectionError')}</div>;

  if (!data) {
    return (
      <Card>
        <CardBody className="text-center py-5">
          {failed
            ? (<><i className="bi bi-exclamation-triangle fs-1 d-block mb-2" /><div className="mb-3">{t('page.accountingDashboard.loadError')}</div><Button color="primary" onClick={reload}>{t('page.adminDashboard.refresh')}</Button></>)
            : <div className="ad-muted">{t('page.adminDashboard.loading')}</div>}
        </CardBody>
      </Card>
    );
  }

  const { profit, position, topAccounts, entries, control, periods, receivablesPayables: cartera } = data;
  const profitReady = sectionState(profit) === 'ready';
  const posReady = sectionState(position) === 'ready';
  const alerts = buildAlerts(data);
  const checks = buildChecks(control);
  const generated = new Date(data.generatedAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  const monthName = (month) => new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2000, Number(month.slice(5, 7)) - 1, 1));
  const fmtDate = (text) => `${text.slice(8, 10)}/${text.slice(5, 7)}/${text.slice(0, 4)}`;
  const bars = profitReady ? buildResultBars(profit.series) : [];
  const delta = (change, inverse) => (change === null || change === undefined ? null : <span className={`ad-change ad-change-${deltaTone(change, { inverse })}`}>{change > 0 ? '+' : ''}{change}% <span className="ad-muted">{t('page.accountingDashboard.vsPreviousMonth')}</span></span>);
  const ytd = profitReady ? profit.yearToDate : null;
  const carteraReady = sectionState(cartera) === 'ready';

  return (
    <div className={`ad-root ${loading ? 'sd-loading' : ''}`}>
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-3">
        <div>
          <h2 className="mb-0">{t('page.accountingDashboard.title')}</h2>
          <div className="ad-muted">{t('page.adminDashboard.subtitle', { date: data.date, time: generated })}</div>
        </div>
        <Button color="light" size="sm" onClick={reload} disabled={loading}>
          <i className={`bi bi-arrow-clockwise me-1 ${loading ? 'ad-spin' : ''}`} />{t('page.adminDashboard.refresh')}
        </Button>
      </div>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-graph-up" tone="green" label={t('page.accountingDashboard.kpi.income')} value={profitReady ? money(profit.month.income) : '—'}>
            {profitReady ? delta(profit.changes.income, false) : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-receipt-cutoff" tone="orange" label={t('page.accountingDashboard.kpi.outflow')} value={profitReady ? money(profit.month.outflow) : '—'}>
            {profitReady ? (<>{delta(profit.changes.outflow, true)}<div className="ad-muted">{t('page.accountingDashboard.kpi.outflowHint', { costs: money(profit.month.costs), expenses: money(profit.month.expenses) })}</div></>) : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-piggy-bank" tone={profitReady && profit.month.profit < 0 ? 'red' : 'blue'} label={t('page.accountingDashboard.kpi.profit')} value={profitReady ? money(profit.month.profit) : '—'}>
            {profitReady ? delta(profit.changes.profit, false) : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-calendar2-check" tone={ytd && ytd.profit < 0 ? 'red' : 'teal'} label={t('page.accountingDashboard.kpi.ytd')} value={ytd ? money(ytd.profit) : '—'}>
            {ytd ? <span className="ad-muted">{ytd.margin === null ? '' : t('page.accountingDashboard.kpi.margin', { percent: ytd.margin })}</span> : err}
          </Kpi>
        </Colxx>
      </Row>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" lg="8">
          <Card className="h-100"><CardBody>
            <div className="d-flex flex-wrap justify-content-between align-items-baseline mb-2">
              <h5 className="mb-0">{t('page.accountingDashboard.result.title')}</h5>
              <div className="sd-legend ad-muted"><span className="sd-dot sd-dot-cash" />{t('page.accountingDashboard.result.income')}<span className="sd-dot sd-dot-credit" />{t('page.accountingDashboard.result.outflow')}</div>
            </div>
            {bars.length > 0
              ? (
                <div className="ad-chart ac-result" role="img" aria-label={t('page.accountingDashboard.result.title')}>
                  {bars.map((b) => (
                    <div className="ad-chart-col" key={b.month} title={`${monthName(b.month)}: ${money(b.income)} / ${money(b.outflow)} → ${money(b.profit)}`}>
                      <div className={`ad-chart-value ad-pnet ${b.profit < 0 ? 'text-danger' : ''}`}>{b.profit > 0 ? '+' : ''}{compact(b.profit)}</div>
                      <div className="ad-chart-track ad-pair">
                        <div className="ad-pbar ad-pbar-a" style={{ height: `${b.incomeHeight}%` }} />
                        <div className="ad-pbar ad-pbar-b" style={{ height: `${b.outflowHeight}%` }} />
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
                        <span>{t(`page.accountingDashboard.alert.${alert.id}`, { count: ['balanceDifference', 'lossMonth'].includes(alert.id) ? money(alert.count) : int(alert.count) })}</span>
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
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.accountingDashboard.position.title')}</h5>
            {posReady
              ? (
                <>
                  <ul className="ad-list">
                    <li><span>{t('page.accountingDashboard.position.assets')}</span><strong>{money(position.assets)}</strong></li>
                    <li><span>{t('page.accountingDashboard.position.liabilities')}</span><strong>{money(position.liabilities)}</strong></li>
                    <li><span>{t('page.accountingDashboard.position.equity')}</span><strong>{money(position.equity)}</strong></li>
                    <li><span>{t('page.accountingDashboard.position.result')}</span><strong className={position.result < 0 ? 'text-danger' : ''}>{money(position.result)}</strong></li>
                    <li className="ac-diff"><span>{t('page.accountingDashboard.position.difference')}</span><strong className={Math.abs(position.difference) >= 1 ? 'text-danger' : 'text-success'}>{money(position.difference)}</strong></li>
                  </ul>
                  <div className="ad-muted mt-2">{Math.abs(position.difference) >= 1 ? t('page.accountingDashboard.position.differenceHint') : t('page.accountingDashboard.position.balanced')}</div>
                </>
              )
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.accountingDashboard.portfolio.title')}</h5>
            {carteraReady
              ? (
                <>
                  {[['receivable', cartera.receivable, '/accounting/process/accountsReceivable', false], ['payable', cartera.payable, '/accounting/process/accountsToPay', true]].map(([key, c, to, warn]) => (
                    <div className="mb-3" key={key}>
                      <div className="d-flex justify-content-between align-items-baseline"><Link to={to}>{t(`page.accountingDashboard.portfolio.${key}`)}</Link><strong>{money(c.total)}</strong></div>
                      <div className={`ad-bar ${warn ? 'ad-bar-warn' : ''}`}><span style={{ width: `${overduePercent(c.total, c.overdue)}%` }} /></div>
                      <div className="ad-muted">{t('page.accountingDashboard.portfolio.overdue', { amount: money(c.overdue), percent: overduePercent(c.total, c.overdue), count: int(c.count) })}</div>
                    </div>
                  ))}
                  <div className="d-flex justify-content-between"><span>{t('page.accountingDashboard.portfolio.net')}</span><strong className={cartera.net < 0 ? 'text-danger' : 'text-success'}>{money(cartera.net)}</strong></div>
                </>
              )
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.adminDashboard.shortcuts.title')}</h5>
            <div className="ad-shortcuts">
              {SHORTCUTS.map((item) => (
                <Link key={item.id} to={item.to} className="ad-shortcut"><i className={`bi ${item.icon}`} /><span>{t(`page.accountingDashboard.shortcut.${item.id}`)}</span></Link>
              ))}
            </div>
          </CardBody></Card>
        </Colxx>
      </Row>

      <Row className="g-3">
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.accountingDashboard.top.title')}</h5>
            {sectionState(topAccounts) === 'ready'
              ? (topAccounts.length === 0
                ? <div className="ad-muted">{t('page.accountingDashboard.noData')}</div>
                : (
                  <ul className="sd-rank">
                    {buildAccountBars(topAccounts).map((r) => (
                      <li key={r.code} title={`${r.code} ${r.name}`}>
                        <div className="sd-rank-head"><span className="text-truncate">{r.name || r.code}</span><strong>{money(r.value)}</strong></div>
                        <div className="sd-rank-bar"><span style={{ width: `${r.width}%` }} /></div>
                        <div className="sd-rank-foot ad-muted">
                          <span>{t('page.accountingDashboard.top.share', { percent: r.share })}</span>
                          {r.change !== null && <span className={`ad-change ad-change-${deltaTone(r.change, { inverse: true })}`}>{r.change > 0 ? '+' : ''}{r.change}%</span>}
                        </div>
                      </li>
                    ))}
                  </ul>
                ))
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.accountingDashboard.control.title')}</h5>
            {checks.length > 0
              ? (
                <ul className="ad-list iv-list">
                  {checks.filter((c) => c.count !== null).map((c) => (
                    <li key={c.id}>
                      <span className="iv-name"><Link to={c.to}>{t(`page.accountingDashboard.check.${c.id}`)}</Link>
                        {c.detail ? <small className="ad-muted">{t('page.accountingDashboard.control.amount', { amount: money(c.detail) })}</small> : null}</span>
                      <span className={`ac-chip ac-chip-${c.level}`}>{c.ok ? <i className="bi bi-check-lg" /> : int(c.count)}</span>
                    </li>
                  ))}
                </ul>
              )
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.accountingDashboard.periods.title')}</h5>
            {sectionState(periods) === 'ready'
              ? (
                <>
                  {periods.rows.length === 0
                    ? <div className="ad-muted mb-2">{t('page.accountingDashboard.periods.none')}</div>
                    : <div className="ac-periods">{periods.rows.map((p) => <span key={`${p.code}-${p.name}`} className={`ac-chip ac-chip-${p.open ? 'ok' : 'warning'}`}><i className={`bi ${p.open ? 'bi-unlock' : 'bi-lock'} me-1`} />{p.name}</span>)}</div>}
                  <ul className="ad-list mt-3">
                    <li><span>{t('page.accountingDashboard.periods.control')}</span><strong>{t(periods.closeControl ? 'page.accountingDashboard.periods.on' : 'page.accountingDashboard.periods.off')}</strong></li>
                    <li><span>{t('page.accountingDashboard.periods.global')}</span><strong>{periods.globalCloseDate ? fmtDate(periods.globalCloseDate) : '—'}</strong></li>
                    <li><span>{t('page.accountingDashboard.periods.lastClosing')}</span><strong>{periods.lastClosing ? fmtDate(periods.lastClosing) : '—'}</strong></li>
                  </ul>
                </>
              )
              : err}
            {sectionState(entries) === 'ready' && (
              <>
                <h6 className="mt-4 mb-2">{t('page.accountingDashboard.entries.title', { count: int(entries.month) })}</h6>
                <div className="ad-muted mb-1">{entries.change === null ? '' : t('page.accountingDashboard.entries.vsPrevious', { percent: `${entries.change > 0 ? '+' : ''}${entries.change}`, count: int(entries.previous) })}</div>
                <ul className="ad-list">{entries.byDocument.slice(0, 5).map((d) => <li key={d.code}><span title={d.name}>{d.code}</span><strong>{int(d.count)}</strong></li>)}</ul>
              </>
            )}
          </CardBody></Card>
        </Colxx>
      </Row>
    </div>
  );
};

export default AccountingDashboard;
