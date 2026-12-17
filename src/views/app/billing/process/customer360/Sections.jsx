import { useIntl } from 'react-intl';
import { Card, CardBody, CardTitle, Row } from 'reactstrap';
import { showDate } from '@Helpers/companyDate';
import { Colxx } from '@Components/common/CustomBootstrap';
import { quoteStatusColor, quoteStatusId, stageColor, stageId } from '../pipeline/pipelineRules';
import { agingBars, alertView, contactsOf, salesBars, timelineTypeId } from './customer360Rules';

// Secciones de solo lectura de la Vista 360 de cliente. Un solo `useIntl` por componente (los textos no se piden dentro de condiciones).
const money = (value, format) => format(Number(value) || 0);

export const AlertsBar = ({ alerts, format }) => {
  const intl = useIntl();
  if (!alerts.length) return null;
  return (
    <Row>
      <Colxx xxs="12" className="mb-3">
        {alerts.map((alert) => {
          const view = alertView(alert);
          const values = { ...view.values, total: money(view.values.total, format), balance: money(view.values.balance, format), limit: money(view.values.limit, format) };
          return <div key={view.code} className={`alert alert-${view.level} mb-2`}>{intl.formatMessage({ id: view.id }, values)}</div>;
        })}
      </Colxx>
    </Row>
  );
};

const Field = ({ label, value }) => (value ? <div className="mb-1"><span className="text-muted">{label}: </span>{value}</div> : null);

export const ProfileCard = ({ profile }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const contacts = contactsOf(profile);
  return (
    <Card className="h-100">
      <CardBody>
        <CardTitle className="mb-3">{profile.name}{profile.isRemoved ? ` (${t('page.customer360.removed')})` : ''}</CardTitle>
        <Field label={t('page.customer360.profile.dni')} value={profile.dni} />
        <Field label={t('page.customer360.profile.type')} value={profile.typeName} />
        <Field label={t('page.customer360.profile.seller')} value={profile.sellerName} />
        <Field label={t('page.customer360.profile.phone')} value={[profile.phone, profile.phone2].filter(Boolean).join(' / ')} />
        <Field label={t('page.customer360.profile.email')} value={profile.email} />
        <Field label={t('page.customer360.profile.address')} value={[profile.address, profile.municipality, profile.department].filter(Boolean).join(', ')} />
        <Field label={t('page.customer360.profile.since')} value={showDate(profile.entryDate)} />
        {contacts.map((c) => (
          <div key={c.key} className="mt-3 pt-2 border-top">
            <div className="fw-bold mb-1">{t(`page.customer360.contact.${c.key}`)}</div>
            <Field label={t('page.customer360.contact.name')} value={[c.name, c.role].filter(Boolean).join(' - ')} />
            <Field label={t('page.customer360.profile.phone')} value={[c.phone, c.mobile].filter(Boolean).join(' / ')} />
            <Field label={t('page.customer360.profile.email')} value={c.email} />
          </div>
        ))}
      </CardBody>
    </Card>
  );
};

export const CreditCard = ({ credit, format }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const percent = Math.min(Number(credit.usedPercent) || 0, 100);
  return (
    <Card className="h-100">
      <CardBody>
        <CardTitle className="mb-3">{t('page.customer360.credit.title')}</CardTitle>
        {!credit.requested && <div className="text-muted mb-3">{t('page.customer360.credit.none')}</div>}
        <div className="mb-1"><span className="text-muted">{t('page.customer360.credit.balance')}: </span><b>{money(credit.balance, format)}</b></div>
        {credit.requested && (
          <>
            <div className="mb-1"><span className="text-muted">{t('page.customer360.credit.limit')}: </span>{money(credit.limit, format)}</div>
            <div className="mb-1"><span className="text-muted">{t('page.customer360.credit.available')}: </span><b>{money(credit.available, format)}</b></div>
            <div className="mb-1"><span className="text-muted">{t('page.customer360.credit.days')}: </span>{credit.days}</div>
            {credit.usedPercent !== null && (
              <div className="progress mt-2" title={`${credit.usedPercent} %`}>
                <div className={`progress-bar ${credit.overLimit ? 'bg-danger' : 'bg-primary'}`} style={{ width: `${percent}%` }}>{credit.usedPercent} %</div>
              </div>
            )}
          </>
        )}
      </CardBody>
    </Card>
  );
};

export const BalanceCard = ({ balance, format }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const bars = agingBars(balance.aging);
  return (
    <Card className="mb-3">
      <CardBody>
        <CardTitle className="mb-3">{t('page.customer360.balance.title')}: <b>{money(balance.total, format)}</b> <small className="text-muted">({balance.documents} {t('page.customer360.balance.documents')})</small></CardTitle>
        <div className="d-flex flex-wrap gap-2 mb-3">
          {bars.map((bar) => (
            <div key={bar.key} className="flex-fill text-center border rounded p-2" style={{ minWidth: '120px' }}>
              <div className="small text-muted">{t(`page.customer360.aging.${bar.key}`)}</div>
              <div className={bar.key === 'current' ? '' : 'fw-bold'}>{money(balance.aging[bar.key], format)}</div>
              <div className="progress mt-1" style={{ height: '6px' }}><div className={`progress-bar ${bar.key === 'current' ? 'bg-success' : 'bg-danger'}`} style={{ width: `${bar.percent}%` }} /></div>
            </div>
          ))}
        </div>
        {balance.overdue.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-sm table-bordered mb-0">
              <thead>
                <tr>
                  <th>{t('page.customer360.balance.document')}</th><th>{t('page.customer360.balance.date')}</th><th>{t('page.customer360.balance.due')}</th>
                  <th className="text-end">{t('page.customer360.balance.pending')}</th><th className="text-end">{t('page.customer360.balance.days')}</th>
                </tr>
              </thead>
              <tbody>
                {balance.overdue.map((d) => (
                  <tr key={d.id}>
                    <td>{d.documentCode}</td><td>{showDate(d.date)}</td><td>{showDate(d.dueDate)}</td>
                    <td className="text-end">{money(d.balance, format)}</td><td className="text-end">{d.status.days}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="text-muted">{t('page.customer360.balance.noOverdue')}</div>}
        {balance.overdueCount > balance.overdue.length && <div className="small text-muted mt-2">{intl.formatMessage({ id: 'page.customer360.balance.more' }, { n: balance.overdueCount - balance.overdue.length })}</div>}
      </CardBody>
    </Card>
  );
};

export const SalesCard = ({ sales, format }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const bars = salesBars(sales.series);
  const ytd = sales.yearToDate;
  const percent = ytd.changePercent;
  return (
    <Card className="mb-3">
      <CardBody>
        <CardTitle className="mb-3">{t('page.customer360.sales.title')}</CardTitle>
        <Row className="mb-3">
          <Colxx xxs="6" md="3"><div className="text-muted small">{t('page.customer360.sales.last12')}</div><b>{money(sales.last12Months.total, format)}</b> <small className="text-muted">({sales.last12Months.invoices})</small></Colxx>
          <Colxx xxs="6" md="3">
            <div className="text-muted small">{t('page.customer360.sales.ytd')}</div><b>{money(ytd.current, format)}</b>
            <div className={`small ${ytd.change < 0 ? 'text-danger' : 'text-success'}`}>{money(ytd.previous, format)} {t('page.customer360.sales.lastYear')}{percent !== null ? ` (${percent > 0 ? '+' : ''}${percent} %)` : ''}</div>
          </Colxx>
          <Colxx xxs="6" md="3"><div className="text-muted small">{t('page.customer360.sales.ticket')}</div><b>{money(sales.history.averageTicket, format)}</b> <small className="text-muted">({sales.history.invoices} {t('page.customer360.sales.invoices')})</small></Colxx>
          <Colxx xxs="6" md="3">
            <div className="text-muted small">{t('page.customer360.sales.last')}</div>
            <b>{sales.history.lastPurchase || t('page.customer360.sales.never')}</b>
            {sales.history.daysSinceLastPurchase !== null && <small className="text-muted"> ({sales.history.daysSinceLastPurchase} {t('page.customer360.sales.daysAgo')})</small>}
          </Colxx>
        </Row>
        <div className="d-flex align-items-end" style={{ height: '140px', gap: '4px' }}>
          {bars.map((bar) => (
            <div key={bar.month} className="flex-fill text-center" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }} title={`${bar.month}: ${money(bar.total, format)} (${bar.invoices})`}>
              <div className="bg-primary" style={{ height: `${bar.percent}%`, minHeight: bar.percent ? '3px' : 0, borderRadius: '3px 3px 0 0' }} />
              <div className="small text-muted mt-1" style={{ fontSize: '0.7rem' }}>{bar.label}</div>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  );
};

export const QuotesCard = ({ quotes, format }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  return (
    <Card className="h-100">
      <CardBody>
        <CardTitle className="mb-3">{t('page.customer360.quotes.title')}</CardTitle>
        <div className="mb-2"><b>{quotes.summary.count}</b> {t('page.customer360.quotes.count')} · <b>{money(quotes.summary.total, format)}</b></div>
        {quotes.recent.length === 0 ? <div className="text-muted">{t('page.customer360.quotes.none')}</div> : (
          <table className="table table-sm mb-0">
            <tbody>
              {quotes.recent.map((q) => <tr key={q.id}><td>#{q.id}</td><td>{showDate(q.date)}</td><td className="text-end">{money(q.total, format)}</td></tr>)}
            </tbody>
          </table>
        )}
      </CardBody>
    </Card>
  );
};

export const TimelineCard = ({ recent, format }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  return (
    <Card className="h-100">
      <CardBody>
        <CardTitle className="mb-3">{t('page.customer360.timeline.title')}</CardTitle>
        {recent.length === 0 ? <div className="text-muted">{t('page.customer360.timeline.none')}</div> : (
          <div className="table-responsive" style={{ maxHeight: '420px', overflowY: 'auto' }}>
            <table className="table table-sm mb-0">
              <tbody>
                {recent.map((r) => (
                  <tr key={`${r.type}-${r.id}`}>
                    <td className="text-nowrap">{showDate(r.date)}</td>
                    <td>{t(timelineTypeId(r.type))}</td>
                    <td>{r.number}</td>
                    <td className={`text-end ${r.value < 0 ? 'text-danger' : ''}`}>{money(r.value, format)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardBody>
    </Card>
  );
};

// Oportunidades abiertas del cliente y estado de sus últimas cotizaciones (facturada, en oportunidad o sin ligar), de `GET pipeline/customers/:id` (SPEC ERP-CRM-17).
export const PipelineCard = ({ pipeline, format }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  return (
    <Card className="mb-3">
      <CardBody>
        <CardTitle className="mb-3">{t('page.customer360.pipeline.title')}</CardTitle>
        <Row>
          <Colxx xxs="12" lg="6" className="mb-3 mb-lg-0">
            {pipeline.opportunities.length === 0 ? <div className="text-muted">{t('page.customer360.pipeline.none')}</div> : (
              <table className="table table-sm mb-0"><tbody>
                {pipeline.opportunities.map((o) => (
                  <tr key={o.id}><td>{o.title}</td><td><span className={`badge bg-${stageColor(o.stage)}`}>{t(stageId(o.stage))}</span></td><td className="text-end">{money(o.expectedValue, format)}</td><td className="text-muted small">{o.probability} %</td></tr>
                ))}
              </tbody></table>
            )}
          </Colxx>
          <Colxx xxs="12" lg="6">
            <div className="fw-bold mb-1">{t('page.customer360.pipeline.quotes')}</div>
            <table className="table table-sm mb-0"><tbody>
              {pipeline.quotes.slice(0, 8).map((q) => (
                <tr key={q.id}><td>#{q.id}</td><td>{showDate(q.date)}</td><td className="text-end">{money(q.total, format)}</td><td><span className={`badge bg-${quoteStatusColor(q.status)}`}>{t(quoteStatusId(q.status))}</span></td></tr>
              ))}
            </tbody></table>
          </Colxx>
        </Row>
      </CardBody>
    </Card>
  );
};
