import '@Views/home/admin/adminDashboard.css';
import './hospitalDashboard.css';
import { Link } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { adminRoot } from '@Constants/defaultValues';
import { formatNumber } from '@Helpers/Utils';
import { sectionState } from '@Views/home/admin/adminDashboardRules';
import { useHospitalDashboard } from './useHospitalDashboard';
import { buildActivityBars, buildBillingBars, occupancyTone, deltaTone, buildShareBars, buildAlerts, buildChecks, SHORTCUTS } from './hospitalDashboardRules';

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

const HospitalDashboard = () => {
  const { formatMessage, locale } = useIntl();
  const t = (id, values) => formatMessage({ id }, values);
  const { data, loading, failed, reload } = useHospitalDashboard();
  const err = <div className="ad-muted"><i className="bi bi-exclamation-triangle me-1" />{t('page.adminDashboard.sectionError')}</div>;

  if (!data) {
    return (
      <Card>
        <CardBody className="text-center py-5">
          {failed
            ? (<><i className="bi bi-exclamation-triangle fs-1 d-block mb-2" /><div className="mb-3">{t('page.hospitalDashboard.loadError')}</div><Button color="primary" onClick={reload}>{t('page.adminDashboard.refresh')}</Button></>)
            : <div className="ad-muted">{t('page.adminDashboard.loading')}</div>}
        </CardBody>
      </Card>
    );
  }

  const { census, activity, hospitalized, agenda, pending, areas, control, billing } = data;
  const ready = (section) => sectionState(section) === 'ready';
  const billingReady = billing && ready(billing);
  const alerts = buildAlerts(data);
  const checks = buildChecks(control);
  const generated = new Date(data.generatedAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  const monthName = (month) => new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2000, Number(month.slice(5, 7)) - 1, 1));
  const bars = ready(activity) ? buildActivityBars(activity) : [];
  const billBars = billingReady ? buildBillingBars(billing.series) : [];
  const change = (value) => (value === null || value === undefined ? null : <span className={`ad-change ad-change-${deltaTone(value)}`}>{value > 0 ? '+' : ''}{value}% <span className="ad-muted">{t('page.hospitalDashboard.vsPreviousMonth')}</span></span>);

  return (
    <div className={`ad-root ${loading ? 'sd-loading' : ''}`}>
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-3">
        <div>
          <h2 className="mb-0">{t('page.hospitalDashboard.title')}</h2>
          <div className="ad-muted">{t('page.adminDashboard.subtitle', { date: data.date, time: generated })}</div>
        </div>
        <Button color="light" size="sm" onClick={reload} disabled={loading}>
          <i className={`bi bi-arrow-clockwise me-1 ${loading ? 'ad-spin' : ''}`} />{t('page.adminDashboard.refresh')}
        </Button>
      </div>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" sm="6" xl="4">
          <Kpi icon="bi-people" tone="blue" label={t('page.hospitalDashboard.kpi.patients')} value={ready(census) ? int(census.patients.total) : '—'}>
            {ready(census) ? <span className="ad-muted">{t('page.hospitalDashboard.kpi.patientsNew', { count: int(census.patients.newMonth) })}</span> : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="4">
          <Kpi icon="bi-clipboard2-pulse" tone="teal" label={t('page.hospitalDashboard.kpi.attentions')} value={ready(census) ? int(census.month) : '—'}>
            {ready(census) ? change(census.change) : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="4">
          <Kpi icon="bi-hospital" tone={ready(hospitalized) ? ({ danger: 'red', warning: 'orange', ok: 'green', neutral: 'blue' })[occupancyTone(hospitalized.rooms)] : 'blue'} label={t('page.hospitalDashboard.kpi.hospitalized')} value={ready(hospitalized) ? int(hospitalized.count) : '—'}>
            {ready(hospitalized) ? <span className="ad-muted">{t('page.hospitalDashboard.kpi.hospitalizedHint', { occupied: hospitalized.rooms.occupied, total: hospitalized.rooms.total, days: hospitalized.averageStay })}</span> : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="4">
          <Kpi icon="bi-calendar-check" tone="purple" label={t('page.hospitalDashboard.kpi.appointments')} value={ready(agenda) ? int(agenda.todayCount) : '—'}>
            {ready(agenda) ? <span className="ad-muted">{t('page.hospitalDashboard.kpi.appointmentsHint', { doctors: agenda.doctors.count, next: int(agenda.next7Days) })}</span> : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="4">
          <Kpi icon="bi-receipt-cutoff" tone="orange" label={t('page.hospitalDashboard.kpi.pending')} value={ready(pending) ? int(pending.count) : '—'}>
            {ready(pending) ? <span className="ad-muted">{t('page.hospitalDashboard.kpi.pendingHint', { amount: money(pending.total) })}</span> : err}
          </Kpi>
        </Colxx>
        {billing !== null && (
          <Colxx xxs="12" sm="6" xl="4">
            <Kpi icon="bi-cash-coin" tone="green" label={t('page.hospitalDashboard.kpi.billed')} value={billingReady ? money(billing.month.total) : '—'}>
              {billingReady ? <>{change(billing.change)}<div className="ad-muted">{t('page.hospitalDashboard.kpi.billedHint', { count: int(billing.month.count), average: money(billing.month.average) })}</div></> : err}
            </Kpi>
          </Colxx>
        )}
      </Row>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" lg="8">
          <Card className="h-100"><CardBody>
            <div className="d-flex flex-wrap justify-content-between align-items-baseline mb-2">
              <h5 className="mb-0">{t('page.hospitalDashboard.activity.title')}</h5>
              <div className="sd-legend ad-muted"><span className="sd-dot hs-legend-events" />{t('page.hospitalDashboard.activity.events')}<span className="sd-dot hs-legend-hosp" />{t('page.hospitalDashboard.activity.hospitalizations')}</div>
            </div>
            {bars.length > 0
              ? (
                <div className="ad-chart hs-chart" role="img" aria-label={t('page.hospitalDashboard.activity.title')}>
                  {bars.map((b) => (
                    <div className="ad-chart-col" key={b.month} title={`${monthName(b.month)}: ${int(b.events)} / ${int(b.hospitalizations)}`}>
                      <div className="ad-chart-value">{int(b.total)}</div>
                      <div className="ad-chart-track">
                        <div className="hs-stack">
                          <div className="hs-seg-events" style={{ height: `${b.eventsHeight}%` }} />
                          <div className="hs-seg-hosp" style={{ height: `${b.hospitalizationsHeight}%` }} />
                        </div>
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
                        <span>{t(`page.hospitalDashboard.alert.${alert.id}`, { count: int(alert.count) })}</span>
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
            <h5 className="mb-1">{t('page.hospitalDashboard.rooms.title')}</h5>
            {ready(hospitalized)
              ? (
                <>
                  <div className="d-flex align-items-baseline justify-content-between">
                    <span className="hs-occupancy">{hospitalized.rooms.occupancy}%</span>
                    <span className="ad-muted">{t('page.hospitalDashboard.rooms.summary', { occupied: hospitalized.rooms.occupied, free: hospitalized.rooms.free })}</span>
                  </div>
                  {hospitalized.rooms.rows.length > 0 && (
                    <div className="hs-rooms">
                      {hospitalized.rooms.rows.map((r) => (
                        <div key={r.id} className={`hs-room ${r.occupied ? 'hs-room-busy' : 'hs-room-free'}`} title={r.name}>
                          <strong className="text-truncate">{r.name}</strong>
                          <span>{r.occupied ? t('page.hospitalDashboard.rooms.occupants', { count: r.occupants }) : t('page.hospitalDashboard.rooms.free')}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <h6 className="mt-2 mb-2">{t('page.hospitalDashboard.hospitalized.title')}</h6>
                  {hospitalized.list.length === 0
                    ? <div className="ad-muted">{t('page.hospitalDashboard.hospitalized.none')}</div>
                    : (
                      <ul className="ad-list iv-list">
                        {hospitalized.list.map((l) => (
                          <li key={l.id}>
                            <span className="iv-name"><Link to={`${adminRoot}/hospitalManagement/process/hospitalizations`}>{l.patient || `#${l.id}`}</Link><small className="ad-muted">{l.room || t('page.hospitalDashboard.hospitalized.noRoom')}</small></span>
                            <span className={`hs-chip hs-chip-${l.long ? 'warning' : 'ok'}`}>{t('page.hospitalDashboard.hospitalized.days', { count: int(l.days) })}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                </>
              )
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.hospitalDashboard.agenda.title')}</h5>
            {ready(agenda)
              ? (
                <>
                  {agenda.today.length === 0
                    ? <div className="ad-muted mb-3">{t('page.hospitalDashboard.agenda.none')}</div>
                    : (
                      <ul className="ad-list iv-list mb-3">
                        {agenda.today.map((a) => (
                          <li key={a.id}>
                            <span className="iv-name"><strong>{a.time} · {a.patient}</strong><small className="ad-muted">{a.doctor || '—'}</small></span>
                          </li>
                        ))}
                      </ul>
                    )}
                  <h6 className="mb-2">{t('page.hospitalDashboard.agenda.doctors', { count: agenda.doctors.count })}</h6>
                  {agenda.doctors.count === 0
                    ? <div className="ad-muted">{t('page.hospitalDashboard.agenda.noDoctors')}</div>
                    : <div className="d-flex flex-wrap gap-1">{agenda.doctors.names.map((n) => <span key={n} className="hs-chip hs-chip-ok"><i className="bi bi-person-check me-1" />{n}</span>)}</div>}
                  <div className="ad-muted mt-3">{t('page.hospitalDashboard.agenda.next', { count: int(agenda.next7Days) })}</div>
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
                <Link key={item.id} to={item.to} className="ad-shortcut"><i className={`bi ${item.icon}`} /><span>{t(`page.hospitalDashboard.shortcut.${item.id}`)}</span></Link>
              ))}
            </div>
          </CardBody></Card>
        </Colxx>
      </Row>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.hospitalDashboard.pending.title')}</h5>
            {ready(pending)
              ? (
                <>
                  <div className="ad-kpi-value mb-1">{money(pending.total)}</div>
                  <div className="ad-muted mb-3">{t('page.hospitalDashboard.pending.summary', { count: int(pending.count) })}</div>
                  <ul className="ad-list">
                    {[['upTo7', pending.aging.upTo7, 'ok'], ['upTo30', pending.aging.upTo30, 'warning'], ['over30', pending.aging.over30, 'danger']].map(([key, bucket, level]) => (
                      <li key={key}><span>{t(`page.hospitalDashboard.pending.${key}`)}</span><span><strong>{money(bucket.total)}</strong> <span className={`hs-chip hs-chip-${bucket.count > 0 ? level : 'ok'}`}>{int(bucket.count)}</span></span></li>
                    ))}
                  </ul>
                </>
              )
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.hospitalDashboard.areas.title')}</h5>
            {ready(areas)
              ? (areas.length === 0
                ? <div className="ad-muted">{t('page.hospitalDashboard.noData')}</div>
                : (
                  <ul className="sd-rank">
                    {buildShareBars(areas, 'count').map((r) => (
                      <li key={r.name}>
                        <div className="sd-rank-head"><span className="text-truncate">{r.name}</span><strong>{int(r.count)}</strong></div>
                        <div className="sd-rank-bar"><span style={{ width: `${r.width}%` }} /></div>
                        <div className="sd-rank-foot ad-muted"><span>{t('page.hospitalDashboard.share', { percent: r.share })}</span></div>
                      </li>
                    ))}
                  </ul>
                ))
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.hospitalDashboard.control.title')}</h5>
            {checks.length > 0
              ? (
                <ul className="ad-list iv-list">
                  {checks.map((c) => (
                    <li key={c.id}>
                      <span className="iv-name"><Link to={c.to}>{t(`page.hospitalDashboard.check.${c.id}`)}</Link></span>
                      <span className={`hs-chip hs-chip-${c.level}`}>{c.ok ? <i className="bi bi-check-lg" /> : int(c.count)}</span>
                    </li>
                  ))}
                </ul>
              )
              : err}
          </CardBody></Card>
        </Colxx>
      </Row>

      {billing !== null && (
        <Row className="g-3">
          <Colxx xxs="12" lg="8">
            <Card className="h-100"><CardBody>
              <div className="d-flex flex-wrap justify-content-between align-items-baseline mb-2">
                <h5 className="mb-0">{t('page.hospitalDashboard.billing.title')}</h5>
                {billingReady && <span className="ad-muted">{t('page.hospitalDashboard.billing.ytd', { amount: money(billing.yearToDate.total), count: int(billing.yearToDate.count) })}</span>}
              </div>
              {billBars.length > 0
                ? (
                  <div className="ad-chart hs-chart" role="img" aria-label={t('page.hospitalDashboard.billing.title')}>
                    {billBars.map((b, i) => (
                      <div className="ad-chart-col" key={b.month} title={`${monthName(b.month)}: ${money(b.total)} · ${int(b.count)}`}>
                        <div className="ad-chart-value">{compact(b.total)}</div>
                        <div className="ad-chart-track"><div className={`hs-bill-bar ${i === billBars.length - 1 ? 'is-current' : ''}`} style={{ height: `${b.height}%` }} /></div>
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
              <h5 className="mb-3">{t('page.hospitalDashboard.insurers.title')}</h5>
              {billingReady
                ? (
                  <>
                    {billing.insurers.length === 0
                      ? <div className="ad-muted">{t('page.hospitalDashboard.noData')}</div>
                      : (
                        <ul className="sd-rank">
                          {buildShareBars(billing.insurers, 'total').map((r) => (
                            <li key={r.id}>
                              <div className="sd-rank-head"><span className="text-truncate">{r.name}</span><strong>{money(r.total)}</strong></div>
                              <div className="sd-rank-bar"><span style={{ width: `${r.width}%` }} /></div>
                              <div className="sd-rank-foot ad-muted"><span>{t('page.hospitalDashboard.share', { percent: r.share })}</span><span>{t('page.hospitalDashboard.insurers.invoices', { count: int(r.count) })}</span></div>
                            </li>
                          ))}
                        </ul>
                      )}
                    <h6 className="mt-3 mb-2">{t('page.hospitalDashboard.fees.title')}</h6>
                    <ul className="ad-list">
                      <li><span>{t('page.hospitalDashboard.fees.doctors')}</span><strong>{money(billing.fees.doctors)}</strong></li>
                      <li><span>{t('page.hospitalDashboard.fees.hospital')}</span><strong>{money(billing.fees.hospital)}</strong></li>
                    </ul>
                  </>
                )
                : err}
            </CardBody></Card>
          </Colxx>
        </Row>
      )}
    </div>
  );
};

export default HospitalDashboard;
