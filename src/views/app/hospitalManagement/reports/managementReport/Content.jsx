import { Card, CardBody, Row, Table } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import Modal from '@Components/modal';
import HeaderReport from './HeaderReport';
import { useManagementReport } from './useManagementReport';

const numeric = ['number', 'integer', 'percent'];

const ManagementReport = ({ setLoading }) => {
  const { columns, rows, totals, warnings, cellText, propsToHeader, propsToModalViewPdf, t } = useManagementReport({ setLoading });
  const hasTotals = rows.length > 0 && Object.keys(totals || {}).length > 0 && columns.some((col) => col.type !== undefined && totals[col.key] !== undefined);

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
      {warnings.length > 0 && (
        <Row>
          <Colxx xxs="12" className="mb-3">
            <div className="alert alert-warning mb-0">
              {warnings.map((text) => <div key={text}><i className="bi bi-exclamation-triangle" /> {text}</div>)}
            </div>
          </Colxx>
        </Row>
      )}
      <Row>
        <Colxx xxs="12" className="mb-3">
          <Card>
            <CardBody className="p-0">
              <div className="table-responsive">
                <Table striped hover className="mb-0">
                  <thead>
                    <tr>
                      {columns.map((col) => (
                        <th key={col.key} className={numeric.includes(col.type) ? 'text-end' : ''}>{col.text}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 && (
                      <tr><td colSpan={columns.length} className="text-center text-muted">{t('page.managementReport.table.empty')}</td></tr>
                    )}
                    {rows.map((row, index) => (
                      <tr key={index}>
                        {columns.map((col) => (
                          <td key={col.key} className={numeric.includes(col.type) ? 'text-end' : ''}>{cellText(row, col)}</td>
                        ))}
                      </tr>
                    ))}
                    {hasTotals && (
                      <tr className="fw-bold">
                        {columns.map((col, index) => (
                          <td key={col.key} className={numeric.includes(col.type) ? 'text-end' : ''}>
                            {index === 0 ? t('table.column.total') : cellText(totals, col)}
                          </td>
                        ))}
                      </tr>
                    )}
                  </tbody>
                </Table>
              </div>
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalViewPdf} />
    </>
  );
};

export default ManagementReport;
