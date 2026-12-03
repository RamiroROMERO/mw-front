import { Badge, Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { actionColor, actionKey, formatDateTime, formatValue } from './changeHistoryRules';

// Línea de tiempo: un bloque por movimiento (más nuevo primero) con el antes y el después de cada campo. Los campos ocultos por el back salen como "[oculto]".
const HistoryTimeline = ({ rows, searched, totalRecords, truncated, canLoadMore, fnLoadMore, labels, actionLabel }) => {
  if (!searched) return null;
  if (!rows.length) return <p className="text-muted text-center my-4">{labels.empty}</p>;
  return (
    <>
      <p className="text-muted mb-2">{labels.summary(rows.length, totalRecords)}</p>
      {rows.map((row) => (
        <Row key={row.id}>
          <Colxx xxs="12" className="mb-3">
            <Card>
              <CardBody>
                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  <Badge color={actionColor(row.action)} pill>{actionLabel(actionKey(row.action)) || row.action}</Badge>
                  <strong>{formatDateTime(row.date)}</strong>
                  <span className="text-muted">{row.userName || labels.noUser}</span>
                </div>
                {row.changes.length === 0 ? (
                  <span className="text-muted">{labels.noChanges}</span>
                ) : (
                  <table className="table table-sm mb-0">
                    <thead>
                      <tr><th style={{ width: '24%' }}>{labels.field}</th><th style={{ width: '38%' }}>{labels.before}</th><th>{labels.after}</th></tr>
                    </thead>
                    <tbody>
                      {row.changes.map((change) => (
                        <tr key={change.field}>
                          <td>{change.field}</td>
                          <td className={change.redacted ? 'text-muted fst-italic' : ''}>{formatValue(change.old)}</td>
                          <td className={change.redacted ? 'text-muted fst-italic' : ''}>{formatValue(change.new)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </CardBody>
            </Card>
          </Colxx>
        </Row>
      ))}
      {truncated && <p className="text-warning">{labels.truncated}</p>}
      {canLoadMore && (
        <div className="text-center mb-4">
          <Button color="secondary" outline onClick={fnLoadMore}>{labels.loadMore}</Button>
        </div>
      )}
    </>
  );
};

export default HistoryTimeline;
