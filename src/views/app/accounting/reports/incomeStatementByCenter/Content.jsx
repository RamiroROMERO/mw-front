import { Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import Modal from '@Components/modal';
import HeaderReport from './HeaderReport';
import { useIncomeStatementByCenter } from './useIncomeStatementByCenter';
import { cellText, columnLabel, hasColumns } from './incomeStatementByCenterRules';

// Tabla plana (como el Estado de Resultado): el orden de las filas importa. Una columna por centro de la dimensión, "Sin centro" y el total.
const IncomeStatementByCenter = ({ setLoading }) => {
  const { report, propsToHeader, propsToModalViewPdf, formatNumber, t } = useIncomeStatementByCenter({ setLoading });
  const nonResult = report.notices.nonResultAccounts;

  return (
    <>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <Card>
            <CardBody>
              <HeaderReport {...propsToHeader} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              {report.dimension && !hasColumns(report) && <div className="alert alert-info mb-0">{t('page.incomeStatementByCenter.msg.noData')}</div>}
              {hasColumns(report) && (
                <div className="table-responsive">
                  <table className="table table-bordered table-sm">
                    <thead>
                      <tr>
                        <th>{t('page.incomeStatementReport.table.description')}</th>
                        {report.columns.map((c) => <th key={c.id} className="text-end">{columnLabel(c)}</th>)}
                        <th className="text-end">{t('page.incomeStatementByCenter.table.total')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.rows.map((r, i) => (
                        <tr key={i} className={r.bold ? 'fw-bold' : ''}>
                          <td style={r.isDetail ? { paddingLeft: '2rem' } : undefined}>{r.description}</td>
                          {r.values.map((v, j) => <td key={report.columns[j].id} className="text-end">{cellText(v, formatNumber)}</td>)}
                          <td className="text-end">{cellText(r.total, formatNumber)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalViewPdf} />
      {nonResult.count > 0 && (
        <Row>
          <Colxx xxs="12" className="mt-3">
            <div className="alert alert-warning mb-2">
              {t('page.incomeStatementReport.notice.nonResultAccounts')} {nonResult.count} ({nonResult.lines} {t('page.incomeStatementReport.notice.lines')}) | {t('page.incomeStatementReport.notice.debit')} {formatNumber(nonResult.debit)} | {t('page.incomeStatementReport.notice.credit')} {formatNumber(nonResult.credit)}
            </div>
          </Colxx>
        </Row>
      )}
    </>
  );
};
export default IncomeStatementByCenter;
