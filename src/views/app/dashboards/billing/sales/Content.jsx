import '@Views/home/admin/adminDashboard.css';
import './salesDashboard.css';
import { Link } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import { formatNumber } from '@Helpers/Utils';
import { adminRoot } from '@Constants/defaultValues';
import { useSalesDashboard } from './useSalesDashboard';
import { PRESETS, deltaInfo, buildTrendChart, axisLabels, bucketKind, dayLabel, monthIndex, buildWeekdayBars, rankingWidths, salesInsight } from './salesDashboardRules';

const money = (value) => formatNumber(value, 'L ');
const compact = (value) => {
  const n = Number(value) || 0;
  if (Math.abs(n) >= 1000000) return `${formatNumber(n / 1000000, '', 1)}M`;
  if (Math.abs(n) >= 1000) return `${formatNumber(n / 1000, '', 0)}k`;
  return formatNumber(n, '', 0);
};
const isError = (section) => !section || section.error;

const Kpi = ({ icon, tone, label, value, delta, previousText, children }) => (
  <Card className="ad-kpi h-100">
    <CardBody>
      <div className="d-flex align-items-center mb-2">
        <span className={`ad-kpi-icon ad-tone-${tone}`}><i className={`bi ${icon}`} /></span>
        <span className="ad-kpi-label ms-2">{label}</span>
      </div>
      <div className="ad-kpi-value">{value}</div>
      <div className="ad-kpi-foot">
        {delta && delta.text && <span className={`ad-change ad-change-${delta.tone}`}><i className={`bi ${delta.icon}`} /> {delta.text}</span>}
        {previousText && <span className="ad-muted"> {previousText}</span>}
        {children}
      </div>
    </CardBody>
  </Card>
);

// Ranking con barras horizontales: nombre, participación y total; con utilidad si la fila trae margen.
const Ranking = ({ rows, t, showMargin = false, qtyLabel = false }) => (
  rows.length === 0
    ? <div className="ad-muted">{t('page.salesDashboard.noData')}</div>
    : (
      <ul className="sd-rank">
        {rankingWidths(rows).map((row, i) => (
          <li key={`${row.code}-${row.name}-${i}`} title={`${row.name}: ${money(row.total)} (${row.share} %)`}>
            <div className="sd-rank-head">
              <span className="text-truncate">{row.name || row.code}</span>
              <strong>{money(row.total)}</strong>
            </div>
            <div className="sd-rank-bar"><span style={{ width: `${row.width}%` }} /></div>
            <div className="sd-rank-foot ad-muted">
              <span>{t('page.salesDashboard.share', { percent: row.share })}</span>
              {qtyLabel && row.qty !== undefined && <span>{t('page.salesDashboard.units', { qty: formatNumber(row.qty, '', Number.isInteger(row.qty) ? 0 : 2) })}</span>}
              {row.invoices !== undefined && <span>{t('page.salesDashboard.invoices', { count: row.invoices })}</span>}
              {showMargin && row.margin !== null && <span>{t('page.salesDashboard.margin', { percent: row.margin })}</span>}
            </div>
          </li>
        ))}
      </ul>
    )
);

const SalesDashboard = () => {
  const { formatMessage, locale } = useIntl();
  const t = (id, values) => formatMessage({ id }, values);
  const { preset, custom, errors, data, loading, failed, choosePreset, onCustomChange, applyCustom, reload } = useSalesDashboard();

  const fmtDate = (text) => `${text.slice(8, 10)}/${text.slice(5, 7)}/${text.slice(0, 4)}`;
  const monthName = (bucket) => new Intl.DateTimeFormat(locale, { month: 'short', year: '2-digit' }).format(new Date(Number(bucket.slice(0, 4)), monthIndex(bucket), 1));
  const weekdayName = (day) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2026, 10, 2 + day)); // 2/11/2026 fue lunes
  const label = (bucket) => (bucketKind(bucket) === 'month' ? monthName(bucket) : dayLabel(bucket));

  const toolbar = (
    <Card className="mb-3">
      <CardBody>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <div className="sd-presets" role="group" aria-label={t('page.salesDashboard.period')}>
            {PRESETS.map((p) => (
              <button key={p} type="button" className={`sd-preset ${preset === p ? 'is-active' : ''}`} onClick={() => choosePreset(p)}>{t(`page.salesDashboard.preset.${p}`)}</button>
            ))}
          </div>
          <Button color="light" size="sm" className="ms-auto" onClick={reload} disabled={loading}>
            <i className={`bi bi-arrow-clockwise me-1 ${loading ? 'ad-spin' : ''}`} />{t('page.adminDashboard.refresh')}
          </Button>
        </div>
        {preset === 'custom' && (
          <Row className="mt-3 align-items-end g-2">
            <Colxx xxs="12" sm="4" md="3"><DateCalendar name="startDate" label="select.dateStart" value={custom.startDate} onChange={onCustomChange} feedbackText={errors.startDate} /></Colxx>
            <Colxx xxs="12" sm="4" md="3"><DateCalendar name="endDate" label="select.dateEnd" value={custom.endDate} onChange={onCustomChange} feedbackText={errors.endDate} /></Colxx>
            <Colxx xxs="12" sm="4" md="3"><Button color="primary" onClick={applyCustom} disabled={loading}><i className="bi bi-search me-1" />{t('button.search')}</Button></Colxx>
          </Row>
        )}
      </CardBody>
    </Card>
  );

  if (!data) {
    return (
      <div className="ad-root">
        {toolbar}
        <Card>
          <CardBody className="text-center py-5">
            {failed
              ? (<><i className="bi bi-exclamation-triangle fs-1 d-block mb-2" /><div className="mb-3">{t('page.salesDashboard.loadError')}</div><Button color="primary" onClick={reload}>{t('page.adminDashboard.refresh')}</Button></>)
              : <div className="ad-muted">{t('page.adminDashboard.loading')}</div>}
          </CardBody>
        </Card>
      </div>
    );
  }

  const { kpis, comparison, previous, trend, weekdays, products, clients, sellers, classifications, departments, receivables } = data;
  const kpisOk = !isError(kpis);
  const cmp = comparison;
  const insight = salesInsight(cmp);
  const chart = !isError(trend) ? buildTrendChart(trend) : null;
  const labels = !isError(trend) ? axisLabels(trend) : [];
  const bars = !isError(weekdays) ? buildWeekdayBars(weekdays) : [];
  const prevText = t('page.salesDashboard.vsPrevious', { start: fmtDate(data.period.previous.start), end: fmtDate(data.period.previous.end) });
  const err = <div className="ad-muted"><i className="bi bi-exclamation-triangle me-1" />{t('page.adminDashboard.sectionError')}</div>;

  return (
    <div className={`ad-root ${loading ? 'sd-loading' : ''}`}>
      {toolbar}
      <div className="ad-muted mb-3">{t('page.salesDashboard.periodLabel', { start: fmtDate(data.period.start), end: fmtDate(data.period.end), days: data.period.days })}</div>

      {insight && (
        <div className={`sd-insight sd-insight-${insight.direction}`}>
          <i className={`bi ${insight.direction === 'up' ? 'bi-graph-up-arrow' : insight.direction === 'down' ? 'bi-graph-down-arrow' : 'bi-dash-lg'}`} />
          <span>{t(`page.salesDashboard.insight.${insight.direction}`, { percent: Math.abs(cmp.sales.change) })} {insight.driver ? t(`page.salesDashboard.insight.driver.${insight.driver}`) : ''}</span>
        </div>
      )}

      <Row className="g-3 mb-3">
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-graph-up" tone="blue" label={t('page.salesDashboard.kpi.sales')} value={kpisOk ? money(kpis.sales) : '—'} delta={cmp && deltaInfo(cmp.sales.change)} previousText={cmp && cmp.sales.change !== null ? prevText : ''}>
            {!kpisOk && err}
            {kpisOk && <div className="ad-muted">{t('page.salesDashboard.kpi.net', { amount: money(kpis.netSales) })}</div>}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-receipt" tone="teal" label={t('page.salesDashboard.kpi.invoices')} value={kpisOk ? formatNumber(kpis.invoices, '', 0) : '—'} delta={cmp && deltaInfo(cmp.invoices.change)}>
            {!kpisOk && err}
            {kpisOk && <div className="ad-muted">{t('page.salesDashboard.kpi.voided', { count: kpis.voided })}</div>}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-cart3" tone="green" label={t('page.salesDashboard.kpi.ticket')} value={kpisOk ? money(kpis.averageTicket) : '—'} delta={cmp && deltaInfo(cmp.averageTicket.change)}>
            {!kpisOk && err}
            {kpisOk && <div className="ad-muted">{t('page.salesDashboard.kpi.units', { qty: formatNumber(kpis.units, '', 0) })}</div>}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-piggy-bank" tone="orange" label={t('page.salesDashboard.kpi.profit')} value={kpisOk ? money(kpis.profit) : '—'} delta={cmp && deltaInfo(cmp.profit.change)}>
            {!kpisOk && err}
            {kpisOk && <div className="ad-muted">{kpis.margin === null ? '' : t('page.salesDashboard.kpi.margin', { percent: kpis.margin })}</div>}
          </Kpi>
        </Colxx>
      </Row>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" lg="8">
          <Card className="h-100"><CardBody>
            <div className="d-flex flex-wrap justify-content-between align-items-baseline mb-2">
              <h5 className="mb-0">{t('page.salesDashboard.trend.title')}</h5>
              <div className="sd-legend ad-muted"><span className="sd-dot" />{t('page.salesDashboard.trend.current')}<span className="sd-dot sd-dot-prev" />{t('page.salesDashboard.trend.previous')}</div>
            </div>
            {chart && chart.points.length > 0
              ? (
                <svg viewBox={`0 0 ${chart.width} ${chart.height}`} className="sd-trend" role="img" aria-label={t('page.salesDashboard.trend.title')} preserveAspectRatio="none">
                  <line x1="0" x2={chart.width} y1={chart.baseline} y2={chart.baseline} className="sd-axis" />
                  <path d={chart.area} className="sd-area" />
                  <path d={chart.previous} className="sd-line sd-line-prev" />
                  <path d={chart.current} className="sd-line" />
                  {chart.points.map((p) => (
                    <circle key={p.bucket} cx={p.x} cy={p.y} r={chart.points.length > 40 ? 2 : 3.5} className="sd-point">
                      <title>{`${label(p.bucket)}: ${money(p.total)}${p.previousBucket ? ` · ${label(p.previousBucket)}: ${money(p.previousTotal)}` : ''}`}</title>
                    </circle>
                  ))}
                </svg>
              )
              : (isError(trend) ? err : <div className="ad-muted">{t('page.salesDashboard.noData')}</div>)}
            {chart && (
              <div className="sd-axis-labels">
                {labels.map((l) => <span key={l.bucket} style={{ left: `${chart.points.length <= 1 ? 50 : (l.index / (chart.points.length - 1)) * 100}%` }}>{label(l.bucket)}</span>)}
                <span className="sd-peak">{t('page.salesDashboard.trend.peak', { amount: compact(chart.max) })}</span>
              </div>
            )}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" lg="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.salesDashboard.weekday.title')}</h5>
            {bars.length > 0
              ? (
                <div className="ad-chart sd-weekday">
                  {bars.map((b) => (
                    <div className="ad-chart-col" key={b.day} title={`${weekdayName(b.day)}: ${money(b.total)} · ${t('page.salesDashboard.invoices', { count: b.invoices })}`}>
                      <div className="ad-chart-value">{compact(b.total)}</div>
                      <div className="ad-chart-track"><div className={`ad-chart-bar ${b.best ? 'is-current' : ''}`} style={{ height: `${b.height}%` }} /></div>
                      <div className="ad-chart-label">{weekdayName(b.day)}</div>
                    </div>
                  ))}
                </div>
              )
              : err}
          </CardBody></Card>
        </Colxx>
      </Row>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.salesDashboard.products.title')}</h5>
            {isError(products) ? err : <Ranking rows={products} t={t} showMargin qtyLabel />}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.salesDashboard.clients.title')}</h5>
            {isError(clients) ? err : <Ranking rows={clients} t={t} />}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="12" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.salesDashboard.sellers.title')}</h5>
            {isError(sellers) ? err : <Ranking rows={sellers} t={t} showMargin />}
          </CardBody></Card>
        </Colxx>
      </Row>

      <Row className="g-3">
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.salesDashboard.payment.title')}</h5>
            {kpisOk
              ? (
                <>
                  <div className="sd-split" title={`${t('page.salesDashboard.payment.cash')}: ${money(kpis.cashSales)} · ${t('page.salesDashboard.payment.credit')}: ${money(kpis.creditSales)}`}>
                    <span className="sd-split-cash" style={{ width: `${100 - kpis.creditShare}%` }} />
                    <span className="sd-split-credit" style={{ width: `${kpis.creditShare}%` }} />
                  </div>
                  <ul className="ad-list mt-2">
                    <li><span><span className="sd-dot sd-dot-cash" />{t('page.salesDashboard.payment.cash')}</span><strong>{money(kpis.cashSales)}</strong></li>
                    <li><span><span className="sd-dot sd-dot-credit" />{t('page.salesDashboard.payment.credit')}</span><strong>{money(kpis.creditSales)} ({kpis.creditShare} %)</strong></li>
                    <li><span>{t('page.salesDashboard.payment.creditNotes')}</span><strong className={kpis.creditNotes > 0 ? 'text-danger' : ''}>{money(kpis.creditNotes)}</strong></li>
                  </ul>
                  {previous && !previous.error && <div className="ad-muted mt-2">{t('page.salesDashboard.payment.previousShare', { percent: previous.creditShare })}</div>}
                </>
              )
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.salesDashboard.classifications.title')}</h5>
            {isError(classifications) ? err : <Ranking rows={classifications} t={t} showMargin />}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.salesDashboard.departments.title')}</h5>
            {isError(departments) ? err : <Ranking rows={departments} t={t} />}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12">
          <Card><CardBody>
            <div className="d-flex flex-wrap justify-content-between align-items-baseline mb-2">
              <h5 className="mb-0">{t('page.salesDashboard.receivables.title')}</h5>
              <Link to={`${adminRoot}/accounting/process/accountsReceivable`}>{t('page.salesDashboard.receivables.open')}</Link>
            </div>
            {isError(receivables)
              ? err
              : (
                <Row className="g-3">
                  <Colxx xxs="12" md="4">
                    <div className="ad-kpi-value">{money(receivables.total)}</div>
                    <div className="ad-muted">{t('page.salesDashboard.receivables.total', { count: receivables.count })}</div>
                    <div className="ad-bar mt-2"><span style={{ width: `${receivables.total > 0 ? Math.min(100, Math.round((receivables.overdue / receivables.total) * 100)) : 0}%` }} /></div>
                    <div className="ad-muted">{t('page.salesDashboard.receivables.overdue', { amount: money(receivables.overdue), percent: receivables.total > 0 ? Math.round((receivables.overdue / receivables.total) * 100) : 0 })}</div>
                  </Colxx>
                  <Colxx xxs="12" md="8">
                    <div className="ad-kpi-label mb-1">{t('page.salesDashboard.receivables.top')}</div>
                    <Ranking rows={receivables.top} t={t} />
                  </Colxx>
                </Row>
              )}
          </CardBody></Card>
        </Colxx>
      </Row>
    </div>
  );
};

export default SalesDashboard;
