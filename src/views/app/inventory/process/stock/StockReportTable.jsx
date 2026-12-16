import { Table } from 'reactstrap';
import { IntlMessages } from '@Helpers/Utils';
import { formatReportCell } from './stockReportRules';

const NUMERIC = ['qty', 'money'];
const cellStyle = (kind) => (NUMERIC.includes(kind) ? { textAlign: 'right', whiteSpace: 'nowrap' } : undefined);

// Tabla del reporte de existencias en pantalla: las mismas columnas, filas y totales que salen en el PDF y el Excel (los arma el back).
const StockReportTable = ({ report }) => {
  const { columns = [], rows = [], totals = {} } = report;
  const hasTotals = columns.some((column) => column.sum);
  const noData = IntlMessages('table.noDataAvailable');
  const totalLabel = IntlMessages('page.stock.report.total');

  return (
    <div style={{ maxHeight: '45vh', overflow: 'auto' }} className="mt-3">
      <Table size="sm" bordered hover className="mb-0">
        <thead style={{ position: 'sticky', top: 0, background: 'var(--bs-body-bg, #fff)', zIndex: 1 }}>
          <tr>{columns.map((column) => <th key={column.key} style={cellStyle(column.kind)}>{column.header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={Math.max(columns.length, 1)} className="text-center">{noData}</td></tr>}
          {rows.map((row, index) => (
            <tr key={`${row.productCode}-${index}`}>
              {columns.map((column) => <td key={column.key} style={cellStyle(column.kind)}>{formatReportCell(column.kind, row[column.key])}</td>)}
            </tr>
          ))}
        </tbody>
        {hasTotals && rows.length > 0 && (
          <tfoot style={{ position: 'sticky', bottom: 0, background: 'var(--bs-body-bg, #fff)' }}>
            <tr className="fw-bold">
              {columns.map((column, index) => (
                <td key={column.key} style={cellStyle(column.kind)}>
                  {column.sum ? formatReportCell(column.kind, totals[column.key]) : (index === 0 ? totalLabel : '')}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </Table>
    </div>
  );
};

export default StockReportTable;
