import '@Views/home/admin/adminDashboard.css';
import './hrDashboard.css';
import { Link } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { formatNumber } from '@Helpers/Utils';
import { sectionState } from '@Views/home/admin/adminDashboardRules';
import { useHrDashboard } from './useHrDashboard';
import { buildMovementBars, buildShares, deltaInfo, turnoverLevel, buildAlerts, SHORTCUTS } from './hrDashboardRules';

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

// Barras horizontales de la plantilla (proyecto, puesto, contrato).
const Shares = ({ rows, active, t }) => (
  rows.length === 0
    ? <div className="ad-muted">{t('page.hrDashboard.noData')}</div>
    : (
      <ul className="sd-rank">
        {buildShares(rows, active).map((row, i) => (
          <li key={`${row.id || row.name}-${i}`} title={`${row.name}: ${row.count} (${row.share} %)`}>
            <div className="sd-rank-head"><span className="text-truncate">{row.name}</span><strong>{int(row.count)}</strong></div>
            <div className="sd-rank-bar"><span style={{ width: `${row.width}%` }} /></div>
            <div className="sd-rank-foot ad-muted"><span>{t('page.hrDashboard.ofStaff', { percent: row.share })}</span></div>
          </li>
        ))}
      </ul>
    )
);

// Lista de personas con una fecha o "hasta cuándo".
const PeopleList = ({ rows, valueOf, emptyText }) => (
  rows.length === 0
    ? <div className="ad-muted">{emptyText}</div>
    : (
      <ul className="ad-list iv-list">
        {rows.map((r, i) => <li key={`${r.id}-${i}`}><span className="text-truncate">{r.name}</span><span className="hr-when">{valueOf(r)}</span></li>)}
      </ul>
    )
);

const HrDashboard = () => {
  const { formatMessage, locale } = useIntl();
  const t = (id, values) => formatMessage({ id }, values);
  const { data, loading, failed, reload } = useHrDashboard();
  const err = <div className="ad-muted"><i className="bi bi-exclamation-triangle me-1" />{t('page.adminDashboard.sectionError')}</div>;

  if (!data) {
    return (
      <Card>
        <CardBody className="text-center py-5">
          {failed
            ? (<><i className="bi bi-exclamation-triangle fs-1 d-block mb-2" /><div className="mb-3">{t('page.hrDashboard.loadError')}</div><Button color="primary" onClick={reload}>{t('page.adminDashboard.refresh')}</Button></>)
            : <div className="ad-muted">{t('page.adminDashboard.loading')}</div>}
        </CardBody>
      </Card>
    );
  }

  const { headcount, movements, exitReasons, seniority, absent, upcomingVacations, distribution, people, payroll } = data;
  const hcReady = sectionState(headcount) === 'ready';
  const alerts = buildAlerts(data);
  const bars = Array.isArray(movements) ? buildMovementBars(movements) : [];
  const generated = new Date(data.generatedAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  const fmt = (text) => `${text.slice(8, 10)}/${text.slice(5, 7)}`;
  const monthName = (month) => new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2000, Number(month.slice(5, 7)) - 1, 1));
  const hiresDelta = hcReady ? deltaInfo(headcount.hires.month, headcount.hires.previous) : null;
  const exitsDelta = hcReady ? deltaInfo(headcount.exits.month, headcount.exits.previous, { inverse: true }) : null;
  const level = hcReady ? turnoverLevel(headcount.turnover) : 'neutral';
  const payrollReady = sectionState(payroll) === 'ready';
  const absentReady = sectionState(absent) === 'ready';
  const absenceGroups = absentReady ? [
    { id: 'vacations', icon: 'bi-sun', data: absent.vacations },
    { id: 'incapacities', icon: 'bi-bandaid', data: absent.incapacities },
    { id: 'permissions', icon: 'bi-door-open', data: absent.permissions },
    { id: 'absences', icon: 'bi-person-x', data: absent.absences }
  ] : [];

  return (
    <div className={`ad-root ${loading ? 'sd-loading' : ''}`}>
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-3">
        <div>
          <h2 className="mb-0">{t('page.hrDashboard.title')}</h2>
          <div className="ad-muted">{t('page.adminDashboard.subtitle', { date: data.date, time: generated })}</div>
        </div>
        <Button color="light" size="sm" onClick={reload} disabled={loading}>
          <i className={`bi bi-arrow-clockwise me-1 ${loading ? 'ad-spin' : ''}`} />{t('page.adminDashboard.refresh')}
        </Button>
      </div>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-people" tone="blue" label={t('page.hrDashboard.kpi.active')} value={hcReady ? int(headcount.active) : '—'}>
            {hcReady ? <span className="ad-muted">{absentReady ? t('page.hrDashboard.kpi.absentToday', { count: absent.total }) : ''}</span> : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-person-plus" tone="green" label={t('page.hrDashboard.kpi.hires')} value={hcReady ? int(headcount.hires.month) : '—'}>
            {hcReady ? <span className={`ad-change ad-change-${hiresDelta.tone}`}><i className={`bi ${hiresDelta.icon}`} /> {t('page.hrDashboard.kpi.previousMonth', { count: headcount.hires.previous })}</span> : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-person-dash" tone="orange" label={t('page.hrDashboard.kpi.exits')} value={hcReady ? int(headcount.exits.month) : '—'}>
            {hcReady ? <span className={`ad-change ad-change-${exitsDelta.tone}`}><i className={`bi ${exitsDelta.icon}`} /> {t('page.hrDashboard.kpi.previousMonth', { count: headcount.exits.previous })}</span> : err}
          </Kpi>
        </Colxx>
        <Colxx xxs="12" sm="6" xl="3">
          <Kpi icon="bi-arrow-repeat" tone={level === 'high' ? 'red' : level === 'medium' ? 'orange' : 'teal'} label={t('page.hrDashboard.kpi.turnover')} value={hcReady && headcount.turnover !== null ? `${headcount.turnover} %` : '—'}>
            {hcReady ? <span className="ad-muted">{t('page.hrDashboard.kpi.turnoverHint', { exits: int(headcount.exitsLast12), average: int(headcount.averageHeadcount) })}</span> : err}
          </Kpi>
        </Colxx>
      </Row>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" lg="8">
          <Card className="h-100"><CardBody>
            <div className="d-flex flex-wrap justify-content-between align-items-baseline mb-2">
              <h5 className="mb-0">{t('page.hrDashboard.movements.title')}</h5>
              <div className="sd-legend ad-muted"><span className="sd-dot sd-dot-cash" />{t('page.hrDashboard.movements.hires')}<span className="sd-dot sd-dot-credit" />{t('page.hrDashboard.movements.exits')}</div>
            </div>
            {bars.length > 0
              ? (
                <div className="ad-chart hr-movements" role="img" aria-label={t('page.hrDashboard.movements.title')}>
                  {bars.map((b) => (
                    <div className="ad-chart-col" key={b.month} title={`${monthName(b.month)}: +${b.hires} / -${b.exits} (${b.net >= 0 ? '+' : ''}${b.net})`}>
                      <div className={`ad-chart-value ad-pnet ${b.net < 0 ? 'text-danger' : ''}`}>{b.net > 0 ? `+${b.net}` : b.net}</div>
                      <div className="ad-chart-track ad-pair">
                        <div className="ad-pbar ad-pbar-a" style={{ height: `${b.hiresHeight}%` }} />
                        <div className="ad-pbar ad-pbar-b" style={{ height: `${b.exitsHeight}%` }} />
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
                        <span>{t(`page.hrDashboard.alert.${alert.id}`, { count: int(alert.count) })}</span>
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
              <h5 className="mb-0">{t('page.hrDashboard.absent.title')}</h5>
              {absentReady && <strong>{t('page.hrDashboard.absent.total', { count: absent.total })}</strong>}
            </div>
            {absentReady
              ? (
                <>
                  {absent.total === 0 && <div className="ad-allgood mb-2"><i className="bi bi-check-circle me-2" />{t('page.hrDashboard.absent.none')}</div>}
                  {absenceGroups.filter((g) => g.data.count > 0).map((g) => (
                    <div key={g.id} className="mb-3">
                      <div className="ad-kpi-label mb-1"><i className={`bi ${g.icon} me-1`} />{t(`page.hrDashboard.absent.${g.id}`)} ({g.data.count})</div>
                      <PeopleList rows={g.data.rows} emptyText="" valueOf={(r) => t('page.hrDashboard.absent.until', { date: fmt(r.until) })} />
                      {g.data.count > g.data.rows.length && <div className="ad-muted">{t('page.hrDashboard.more', { count: g.data.count - g.data.rows.length })}</div>}
                    </div>
                  ))}
                </>
              )
              : err}
            {sectionState(upcomingVacations) === 'ready' && upcomingVacations.count > 0 && (
              <div className="mt-2">
                <div className="ad-kpi-label mb-1"><i className="bi bi-calendar-event me-1" />{t('page.hrDashboard.vacations.upcoming', { count: upcomingVacations.count })}</div>
                <PeopleList rows={upcomingVacations.rows} emptyText="" valueOf={(r) => `${fmt(r.start)} - ${fmt(r.end)}`} />
              </div>
            )}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <Card className="h-100"><CardBody>
            <h5 className="mb-2">{t('page.hrDashboard.birthdays.title')}</h5>
            {sectionState(people) === 'ready'
              ? <PeopleList rows={people.birthdays} emptyText={t('page.hrDashboard.birthdays.none')} valueOf={(r) => (r.inDays === 0 ? t('page.hrDashboard.birthdays.today') : fmt(r.date))} />
              : err}
            {sectionState(people) === 'ready' && people.contracts.length > 0 && (
              <div className="mt-3">
                <div className="ad-kpi-label mb-1"><i className="bi bi-file-earmark-text me-1" />{t('page.hrDashboard.contracts.title')}</div>
                <PeopleList rows={people.contracts} emptyText="" valueOf={(r) => (r.expired ? t('page.hrDashboard.contracts.expired') : t('page.hrDashboard.contracts.inDays', { count: r.inDays }))} />
              </div>
            )}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.adminDashboard.shortcuts.title')}</h5>
            <div className="ad-shortcuts">
              {SHORTCUTS.map((item) => (
                <Link key={item.id} to={item.to} className="ad-shortcut"><i className={`bi ${item.icon}`} /><span>{t(`page.hrDashboard.shortcut.${item.id}`)}</span></Link>
              ))}
            </div>
          </CardBody></Card>
        </Colxx>
      </Row>

      <Row className="g-3 mb-3">
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <div className="d-flex justify-content-between align-items-baseline mb-2">
              <h5 className="mb-0">{t('page.hrDashboard.projects.title')}</h5>
              {sectionState(distribution) === 'ready' && <span className="ad-muted">{t('page.hrDashboard.projects.total', { count: distribution.projects.total })}</span>}
            </div>
            {sectionState(distribution) === 'ready'
              ? (<><Shares rows={distribution.projects.rows} active={hcReady ? headcount.active : 0} t={t} />
                {distribution.projects.multiProject > 0 && <div className="ad-muted mt-2">{t('page.hrDashboard.projects.multi', { count: distribution.projects.multiProject })}</div>}</>)
              : err}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" md="6" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.hrDashboard.reasons.title')}</h5>
            {sectionState(exitReasons) === 'ready'
              ? (exitReasons.length === 0
                ? <div className="ad-muted">{t('page.hrDashboard.noData')}</div>
                : (
                  <ul className="sd-rank">
                    {exitReasons.map((r) => (
                      <li key={r.reason}>
                        <div className="sd-rank-head"><span className="text-truncate">{r.reason}</span><strong>{int(r.count)}</strong></div>
                        <div className="sd-rank-bar"><span style={{ width: `${Math.max(2, Math.round((r.count / Math.max(...exitReasons.map((x) => x.count))) * 100))}%` }} /></div>
                        <div className="sd-rank-foot ad-muted"><span>{t('page.hrDashboard.reasons.share', { percent: r.share })}</span></div>
                      </li>
                    ))}
                  </ul>
                ))
              : err}
            {hcReady && headcount.notRehirable > 0 && <div className="ad-muted mt-2">{t('page.hrDashboard.reasons.notRehirable', { count: int(headcount.notRehirable) })}</div>}
          </CardBody></Card>
        </Colxx>
        <Colxx xxs="12" xl="4">
          <Card className="h-100"><CardBody>
            <h5 className="mb-3">{t('page.hrDashboard.profile.title')}</h5>
            {sectionState(seniority) === 'ready'
              ? (
                <>
                  <div className="ad-kpi-value">{t('page.hrDashboard.profile.average', { years: seniority.averageYears })}</div>
                  <div className="ad-muted mb-2">{t('page.hrDashboard.profile.averageLabel')}</div>
                  <Shares rows={seniority.buckets.map((b) => ({ name: t(`page.hrDashboard.profile.bucket.${b.id}`), count: b.count }))} active={hcReady ? headcount.active : 0} t={t} />
                </>
              )
              : err}
            {sectionState(distribution) === 'ready' && (
              <>
                <div className="ad-kpi-label mt-3 mb-1">{t('page.hrDashboard.profile.contracts')}</div>
                <ul className="ad-list">{distribution.contracts.map((c) => <li key={c.name}><span>{c.name}</span><strong>{int(c.count)}</strong></li>)}</ul>
                <div className="ad-kpi-label mt-3 mb-1">{t('page.hrDashboard.profile.positions')}</div>
                <ul className="ad-list">{distribution.positions.slice(0, 4).map((c) => <li key={c.name}><span className="text-truncate">{c.name}</span><strong>{int(c.count)}</strong></li>)}</ul>
              </>
            )}
          </CardBody></Card>
        </Colxx>
      </Row>

      {payroll !== null && (
        <Row className="g-3">
          <Colxx xxs="12">
            <Card><CardBody>
              <div className="d-flex flex-wrap justify-content-between align-items-baseline mb-3">
                <h5 className="mb-0">{t('page.hrDashboard.payroll.title')}</h5>
                <Link to={SHORTCUTS.find((s) => s.id === 'payroll').to}>{t('page.hrDashboard.payroll.open')}</Link>
              </div>
              {payrollReady
                ? (
                  <Row className="g-3">
                    <Colxx xxs="12" md="4">
                      <div className="ad-kpi-label">{t('page.hrDashboard.payroll.month')}</div>
                      <div className="ad-kpi-value">{money(payroll.month.net)}</div>
                      <div className="ad-muted">{t('page.hrDashboard.payroll.employees', { count: int(payroll.month.employees), average: money(payroll.month.average) })}</div>
                      {payroll.lastPeriod && <div className="ad-muted mt-2">{t('page.hrDashboard.payroll.last', { start: fmt(payroll.lastPeriod.start), end: fmt(payroll.lastPeriod.end), net: money(payroll.lastPeriod.net), count: int(payroll.lastPeriod.employees) })}</div>}
                      <div className="ad-muted mt-2">{t('page.hrDashboard.payroll.mass', { total: money(payroll.salaryMass.total), average: money(payroll.salaryMass.average) })}</div>
                    </Colxx>
                    <Colxx xxs="12" md="8">
                      <div className="ad-chart hr-payroll">
                        {(() => {
                          const max = Math.max(...payroll.series.map((s) => s.net), 0);
                          return payroll.series.map((s, i) => (
                            <div className="ad-chart-col" key={s.month} title={`${monthName(s.month)}: ${money(s.net)} · ${s.employees}`}>
                              <div className="ad-chart-value">{compact(s.net)}</div>
                              <div className="ad-chart-track"><div className={`ad-chart-bar ${i === payroll.series.length - 1 ? 'is-current' : ''}`} style={{ height: `${max > 0 ? Math.max(2, Math.round((s.net / max) * 100)) : 2}%` }} /></div>
                              <div className="ad-chart-label">{monthName(s.month)}</div>
                            </div>
                          ));
                        })()}
                      </div>
                    </Colxx>
                  </Row>
                )
                : err}
            </CardBody></Card>
          </Colxx>
        </Row>
      )}
    </div>
  );
};

export default HrDashboard;
