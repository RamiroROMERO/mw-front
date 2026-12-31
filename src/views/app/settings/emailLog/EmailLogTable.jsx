import { Fragment } from 'react';
import { Badge, Button, Card, CardBody, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { showDate } from '@Helpers/companyDate';
import { DOCUMENT_TYPES, RESULTS, localDayAndTime } from './emailLogRules';

const COLUMNS = ['date', 'user', 'document', 'code', 'to', 'subject', 'result'];

// Un renglón por envío (lo más nuevo primero). Al tocar el asunto se ve el texto que se mandó y la IP desde donde se envió.
const EmailLogTable = ({ rows, loaded, totalRecords, openId, fnToggle, canLoadMore, fnLoadMore }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  if (!loaded) return null;
  if (!rows.length) return <p className="text-muted text-center my-4">{t('page.emailLog.empty')}</p>;
  return (
    <Card>
      <CardBody>
        <p className="text-muted mb-2">{rows.length} / {totalRecords}</p>
        <Table responsive hover size="sm">
          <thead>
            <tr>{COLUMNS.map((column) => <th key={column}>{t(`page.emailLog.table.${column}`)}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const { day, time } = localDayAndTime(row.date);
              return (
                <Fragment key={row.id}>
                  <tr>
                    <td>{showDate(day)} {time}</td>
                    <td>{row.userName || '—'}</td>
                    <td>{DOCUMENT_TYPES[row.documentType] ? t(DOCUMENT_TYPES[row.documentType]) : row.documentType}</td>
                    <td>{row.documentId}</td>
                    <td>{row.to}</td>
                    <td>
                      <Button color="link" size="sm" className="p-0 text-left" onClick={() => fnToggle(row.id)}>
                        {row.subject || t('page.emailLog.noSubject')}
                      </Button>
                    </td>
                    <td>
                      <Badge color={row.result === 'SENT' ? 'success' : 'danger'} pill>
                        {RESULTS[row.result] ? t(RESULTS[row.result]) : row.result}
                      </Badge>
                    </td>
                  </tr>
                  {openId === row.id && (
                    <tr>
                      <td colSpan={COLUMNS.length}>
                        <div style={{ whiteSpace: 'pre-wrap' }}>{row.body || t('page.emailLog.noBody')}</div>
                        <small className="text-muted">IP: {row.ip}</small>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </Table>
        {canLoadMore && (
          <div className="text-center">
            <Button color="primary" outline onClick={fnLoadMore}>{t('page.emailLog.loadMore')}</Button>
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export default EmailLogTable;
