import { useEffect, useRef, useState } from 'react';
import { Badge, Card, CardBody, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { request, buildUrl } from '@Helpers/core';
import { formatNumber } from '@Helpers/Utils';
import { showDate } from '@Helpers/companyDate';
import { MonthPicker } from '../../process/deferrals/Content';
import { BASE_PATH, lastClosedMonth, normalizeReport, stateColor, validatePeriod } from '../../process/deferrals/deferralRules';

const money = (value) => formatNumber(Number(value || 0), '', 2);

// Reporte de saldos de diferidos y provisiones al cierre de un mes (SPEC v2-201-sr).
const Content = ({ setLoading }) => {
  const t = useIntl();
  const tx = (id) => t.formatMessage({ id });
  const [period, setPeriod] = useState(lastClosedMonth());
  const [error, setError] = useState('');
  const [data, setData] = useState({ deferred: [], provisions: [] });
  const latest = useRef(0);

  const load = (value) => {
    const problem = validatePeriod(value);
    setError(problem);
    if (problem) { setData({ deferred: [], provisions: [] }); return; }
    const current = latest.current + 1;
    latest.current = current;
    setLoading(true);
    request.GET(buildUrl(`${BASE_PATH}/report`, { period: value }), (resp) => { if (current === latest.current) { setData(normalizeReport(resp)); setLoading(false); } }, () => setLoading(false));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(period); }, []);
  const change = (value) => { setPeriod(value); load(value); };

  const sum = (rows, key) => rows.reduce((acc, row) => acc + Math.round(Number(row[key] || 0) * 100), 0) / 100;

  return (
    <Row>
      <Colxx xxs="12">
        <Card><CardBody>
          <Row><Colxx xxs="12" md="3"><MonthPicker label="page.deferrals.field.period" value={period} onChange={change} error={error} /></Colxx></Row>
          <h6>{tx('page.deferrals.tab.deferred')}</h6>
          <Table size="sm" responsive>
            <thead><tr><th>{tx('page.deferrals.col.name')}</th><th>{tx('page.deferrals.col.start')}</th><th className="text-end">{tx('page.deferrals.col.months')}</th><th>{tx('page.deferrals.col.state')}</th><th className="text-end">{tx('page.deferrals.col.total')}</th><th className="text-end">{tx('page.deferrals.col.amortized')}</th><th className="text-end">{tx('page.deferrals.col.balance')}</th></tr></thead>
            <tbody>
              {data.deferred.length === 0 && <tr><td colSpan={7} className="text-center text-muted">{tx('page.deferrals.empty')}</td></tr>}
              {data.deferred.map((row) => (
                <tr key={row.id}><td>{row.name}</td><td>{showDate(row.startDate)}</td><td className="text-end">{row.months}</td><td><Badge color={stateColor(row.state)}>{row.state}</Badge></td><td className="text-end">{money(row.total)}</td><td className="text-end">{money(row.amortized)}</td><td className="text-end fw-bold">{money(row.balance)}</td></tr>
              ))}
              {data.deferred.length > 0 && <tr className="fw-bold"><td colSpan={4}>{tx('page.deferrals.col.totals')}</td><td className="text-end">{money(sum(data.deferred, 'total'))}</td><td className="text-end">{money(sum(data.deferred, 'amortized'))}</td><td className="text-end">{money(sum(data.deferred, 'balance'))}</td></tr>}
            </tbody>
          </Table>
          <h6 className="mt-3">{tx('page.deferrals.tab.provisions')}</h6>
          <Table size="sm" responsive>
            <thead><tr><th>{tx('page.deferrals.col.name')}</th><th className="text-end">{tx('page.deferrals.col.monthly')}</th><th>{tx('page.deferrals.col.state')}</th><th className="text-end">{tx('page.deferrals.col.accrued')}</th><th className="text-end">{tx('page.deferrals.col.reversed')}</th><th className="text-end">{tx('page.deferrals.col.balance')}</th></tr></thead>
            <tbody>
              {data.provisions.length === 0 && <tr><td colSpan={6} className="text-center text-muted">{tx('page.deferrals.empty')}</td></tr>}
              {data.provisions.map((row) => (
                <tr key={row.id}><td>{row.name}</td><td className="text-end">{money(row.monthlyAmount)}</td><td><Badge color={stateColor(row.state)}>{row.state}</Badge></td><td className="text-end">{money(row.accrued)}</td><td className="text-end">{money(row.reversed)}</td><td className="text-end fw-bold">{money(row.balance)}</td></tr>
              ))}
              {data.provisions.length > 0 && <tr className="fw-bold"><td colSpan={3}>{tx('page.deferrals.col.totals')}</td><td className="text-end">{money(sum(data.provisions, 'accrued'))}</td><td className="text-end">{money(sum(data.provisions, 'reversed'))}</td><td className="text-end">{money(sum(data.provisions, 'balance'))}</td></tr>}
            </tbody>
          </Table>
        </CardBody></Card>
      </Colxx>
    </Row>
  );
};

export default Content;
